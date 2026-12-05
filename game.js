const recipes = [
  { name: 'House double espresso', short: 'Double espresso', type: 'espresso', price: 12, steps: ['Coffee beans', 'Extract'] },
  { name: 'Vanilla oat latte', short: 'Oat latte', type: 'latte', price: 17, steps: ['Coffee beans', 'Extract', 'Oat milk', 'Vanilla syrup'] },
  { name: 'Dark chocolate mocha', short: 'Mocha', type: 'mocha', price: 18, steps: ['Coffee beans', 'Extract', 'Dark cocoa', 'Whole milk'] },
  { name: 'Peach black iced tea', short: 'Peach iced tea', type: 'tea', price: 15, steps: ['Black tea', 'Steep', 'Peach syrup', 'Ice', 'Lemon'] }
];
const ingredients = [
  { name: 'Coffee beans', x: '0%', y: '0%' },
  { name: 'Black tea', x: '50%', y: '0%' },
  { name: 'Oat milk', x: '100%', y: '0%' },
  { name: 'Whole milk', x: '0%', y: '50%' },
  { name: 'Dark cocoa', x: '50%', y: '50%' },
  { name: 'Vanilla syrup', x: '100%', y: '50%' },
  { name: 'Peach syrup', x: '0%', y: '100%' },
  { name: 'Ice', x: '50%', y: '100%' },
  { name: 'Lemon', x: '100%', y: '100%' }
];
const names = ['Maya', 'Alex', 'Jordan', 'Sam', 'Riley', 'Jamie', 'Taylor', 'Casey'];
const $ = selector => document.querySelector(selector);
const SHIFT_LENGTH = 100;
const STATION_DURATION = 3.3;
const SWEET_SPOT = [1.62, 2.51];
const game = { running: false, time: SHIFT_LENGTH, score: 0, hearts: 3, combo: 0, served: 0, missed: 0, orders: [], selected: null, prep: [], technique: null, station: null, nextId: 1, elapsed: 0, nextArrival: 13, lastFrame: 0, muted: true, frame: 0 };
let best = 0;
try { best = Number(localStorage.getItem('midnight-cafe-best') || 0); } catch {}

function tone(frequency = 520, duration = .09) {
  if (game.muted) return;
  try {
    const audio = new (window.AudioContext || window.webkitAudioContext)();
    const oscillator = audio.createOscillator();
    const volume = audio.createGain();
    oscillator.type = 'sine';
    oscillator.frequency.value = frequency;
    volume.gain.setValueAtTime(.055, audio.currentTime);
    volume.gain.exponentialRampToValueAtTime(.001, audio.currentTime + duration);
    oscillator.connect(volume).connect(audio.destination);
    oscillator.start();
    oscillator.stop(audio.currentTime + duration);
    oscillator.onended = () => audio.close();
  } catch {}
}

function feedback(message, error = false) {
  $('#feedback').textContent = message;
  $('#feedback').classList.toggle('error', error);
}

function selectedOrder() { return game.orders.find(order => order.id === game.selected) || game.orders[0]; }
function selectedRecipe() { const order = selectedOrder(); return order ? recipes[order.recipe] : null; }

function renderStats() {
  $('#time').textContent = `${Math.ceil(game.time)}s`;
  $('#score').textContent = game.score;
  $('#hearts').textContent = Array.from({ length: 3 }, (_, i) => i < game.hearts ? '♥' : '♡').join(' ');
  $('#queueCount').textContent = `${game.orders.length} waiting`;
}

function renderOrders() {
  if (!game.orders.length) {
    $('#orders').innerHTML = `<p class="empty-orders">${game.running ? 'A customer will be here soon…' : 'The café opens when you start your shift.'}</p>`;
    renderRecipe(); renderCup(); return;
  }
  $('#orders').innerHTML = game.orders.map(order => {
    const recipe = recipes[order.recipe];
    const percent = Math.max(0, order.patience / order.maxPatience * 100);
    return `<button class="order ${game.selected === order.id ? 'selected' : ''}" data-order="${order.id}" aria-label="Select ${recipe.name} for ${order.name}">
      <span class="order-initial">${order.name[0]}</span><span><span class="order-name">${order.name}'s order</span><span class="order-drink">${recipe.name}</span><span class="patience"><span class="${percent < 30 ? 'low' : ''}" style="width:${percent}%"></span></span></span><span class="order-time">${Math.ceil(order.patience)}s</span></button>`;
  }).join('');
  document.querySelectorAll('[data-order]').forEach(button => button.addEventListener('click', () => {
    const id = Number(button.dataset.order);
    if (id === game.selected) return;
    game.selected = id;
    game.prep = [];
    game.technique = null;
    game.station = null;
    renderOrders();
    feedback(`Starting a fresh ${selectedRecipe().name}.`);
  }));
  renderRecipe(); renderCup();
}

function updateOrderTimers() {
  for (const order of game.orders) {
    const card = document.querySelector(`[data-order="${order.id}"]`);
    if (!card) continue;
    const percent = Math.max(0, order.patience / order.maxPatience * 100);
    const bar = card.querySelector('.patience span');
    bar.style.width = `${percent}%`;
    bar.classList.toggle('low', percent < 30);
    card.querySelector('.order-time').textContent = `${Math.ceil(order.patience)}s`;
  }
}

function renderRecipe() {
  const recipe = selectedRecipe();
  if (!recipe) { $('#currentRecipe').innerHTML = '<p>Select a customer to see their recipe.</p>'; renderStation(); return; }
  $('#currentRecipe').innerHTML = `<strong>${recipe.name}</strong><div class="step-list">${recipe.steps.map((step, i) => `<span class="step ${i < game.prep.length ? (game.prep[i] === step ? 'done' : 'wrong') : i === game.prep.length ? 'next' : ''}"><span class="step-number">${i + 1}</span>${step}</span>`).join('')}</div>`;
  renderStation();
}

function renderCup() {
  const recipe = selectedRecipe();
  const vessel = $('#vessel');
  const steps = game.prep;
  const baseReady = steps.includes('Extract') || steps.includes('Steep');
  const milked = steps.includes('Oat milk') || steps.includes('Whole milk');
  vessel.className = `vessel ${recipe?.type || 'empty'} ${baseReady ? 'has-liquid' : ''} ${milked ? 'milked' : ''} ${steps.includes('Ice') ? 'iced' : ''}`;
  $('#vesselLabel').innerHTML = recipe ? recipe.short.toUpperCase().replace(' ', '<br>') : 'MIDNIGHT<br>CAFÉ';
  $('#drinkName').textContent = recipe ? recipe.name : 'A clean cup, ready to go.';
  let stage = 'Choose an order to see the drink you are making.';
  if (recipe) stage = !steps.length ? 'Empty cup. Start with the first ingredient below.' : steps.length === recipe.steps.length ? 'Ready to serve. Check the order, then hand it over.' : `Next: ${recipe.steps[steps.length]}.`;
  if (game.station) stage = `${game.station.kind === 'Extract' ? 'Extracting the espresso' : 'Steeping the black tea'}… stop the marker in the green zone.`;
  $('#drinkStage').textContent = stage;
  $('#prepChips').innerHTML = steps.map(step => `<span class="prep-chip">${step}</span>`).join('');
  $('#clearBtn').disabled = !game.running || (!steps.length && !game.station);
  $('#serveBtn').disabled = !game.running || !recipe || !steps.length || Boolean(game.station);
}

function renderStation() {
  const recipe = selectedRecipe();
  const next = recipe?.steps[game.prep.length];
  const kind = recipe?.type === 'tea' ? 'Steep' : 'Extract';
  $('#stationTitle').textContent = kind === 'Steep' ? 'Tea steeping station' : 'Espresso extraction station';
  $('#stationHint').textContent = game.station ? 'Stop when the marker enters green.' : !recipe ? 'Choose an order to begin.' : next === kind ? 'Ready: press start, then stop in green.' : next === undefined ? 'Recipe ready. Serve the drink.' : `Next station step: ${kind.toLowerCase()} after the first ingredient.`;
  $('#stationBtn').textContent = game.station ? `Stop ${kind.toLowerCase()}` : `Start ${kind === 'Steep' ? 'steeping' : 'extraction'}`;
  $('#stationBtn').disabled = !game.running || (!game.station && next !== kind);
  if (!game.station) $('#meterMarker').style.left = '0%';
}

function addIngredient(name) {
  if (!game.running || !selectedRecipe()) return;
  if (game.station) { feedback('Stop the station before adding another ingredient.', true); return; }
  if (game.prep.length >= 7) { feedback('The cup is full. Clear it and try again.', true); return; }
  game.prep.push(name);
  const expected = selectedRecipe().steps[game.prep.length - 1];
  feedback(name === expected ? `${name} added.` : `${name} added. Check the recipe before serving.`, name !== expected);
  tone(420 + game.prep.length * 55, .05);
  renderRecipe(); renderCup();
}

function finishStation() {
  if (!game.station) return;
  const { kind, elapsed } = game.station;
  game.technique = elapsed >= SWEET_SPOT[0] && elapsed <= SWEET_SPOT[1] ? 'perfect' : 'rough';
  game.prep.push(kind);
  game.station = null;
  feedback(game.technique === 'perfect' ? `Perfect ${kind === 'Steep' ? 'steep' : 'extraction'}! Technique bonus unlocked.` : `${kind === 'Steep' ? 'Tea steeped' : 'Shot pulled'}. Aim for the green zone next time.`);
  tone(game.technique === 'perfect' ? 700 : 330, .11);
  renderRecipe(); renderCup();
}

function stationAction() {
  if (!game.running) return;
  if (game.station) { finishStation(); return; }
  const recipe = selectedRecipe();
  const next = recipe?.steps[game.prep.length];
  if (next !== 'Extract' && next !== 'Steep') return;
  game.station = { kind: next, elapsed: 0 };
  feedback(`Timing ${next === 'Steep' ? 'the tea' : 'the espresso'}… stop in green.`);
  renderStation(); renderCup();
}

function clearCup() {
  game.prep = [];
  game.station = null;
  game.technique = null;
  feedback('Fresh cup. Follow the recipe from the beginning.');
  renderRecipe(); renderCup();
}

function serve() {
  const order = selectedOrder();
  if (!game.running || !order || !game.prep.length || game.station) return;
  const recipe = recipes[order.recipe];
  if (game.prep.join('|') !== recipe.steps.join('|')) {
    game.score = Math.max(0, game.score - 4);
    game.combo = 0;
    clearCup();
    feedback(`That wasn't ${recipe.name}. Check the highlighted steps. −4 points.`, true);
    $('#vessel').classList.add('shake');
    setTimeout(() => $('#vessel').classList.remove('shake'), 300);
    tone(170, .14);
    renderStats();
    return;
  }
  const tip = Math.ceil(order.patience / order.maxPatience * 6);
  const combo = Math.min(game.combo, 5) * 2;
  const technique = game.technique === 'perfect' ? 6 : 0;
  const gained = recipe.price + tip + combo + technique;
  game.score += gained; game.combo++; game.served++;
  game.orders = game.orders.filter(item => item.id !== order.id);
  game.selected = game.orders[0]?.id || null;
  game.prep = []; game.station = null; game.technique = null;
  renderOrders(); renderStats();
  feedback(`Served ${recipe.name}! +${gained} points${technique ? ' including technique bonus' : ''}. ${game.combo} in a row.`);
  tone(690, .12);
  if (!game.orders.length && game.time > 5) spawnOrder();
}

function spawnOrder() {
  if (!game.running || game.orders.length >= 3) return;
  const id = game.nextId++;
  const patience = Math.max(33, 51 - Math.floor(game.elapsed / 28) * 4);
  game.orders.push({ id, recipe: Math.floor(Math.random() * recipes.length), name: names[Math.floor(Math.random() * names.length)], patience, maxPatience: patience });
  if (game.selected === null) game.selected = id;
  renderOrders(); renderStats();
  tone(480, .06);
}

function tick(now) {
  if (!game.running) return;
  const delta = Math.min(Math.max((now - game.lastFrame) / 1000, 0), .12);
  game.lastFrame = now;
  game.elapsed += delta;
  game.time = Math.max(0, SHIFT_LENGTH - game.elapsed);
  game.nextArrival -= delta;
  if (game.nextArrival <= 0) { spawnOrder(); game.nextArrival = 12 + Math.random() * 4; }
  if (game.station) {
    game.station.elapsed += delta;
    $('#meterMarker').style.left = `${Math.min(98, game.station.elapsed / STATION_DURATION * 100)}%`;
    if (game.station.elapsed >= STATION_DURATION) finishStation();
  }
  for (const order of game.orders) order.patience -= delta;
  const expired = game.orders.filter(order => order.patience <= 0);
  if (expired.length) {
    game.orders = game.orders.filter(order => order.patience > 0);
    game.hearts = Math.max(0, game.hearts - expired.length);
    game.missed += expired.length;
    game.combo = 0;
    if (!game.orders.some(order => order.id === game.selected)) { game.selected = game.orders[0]?.id || null; game.prep = []; game.station = null; game.technique = null; }
    feedback('A customer left. Watch the patience bars.', true);
    tone(170, .14);
    renderOrders();
  }
  updateOrderTimers(); renderStats();
  if (game.time <= 0 || game.hearts <= 0) { finishShift(); return; }
  game.frame = requestAnimationFrame(tick);
}

function startShift() {
  cancelAnimationFrame(game.frame);
  Object.assign(game, { running: true, time: SHIFT_LENGTH, score: 0, hearts: 3, combo: 0, served: 0, missed: 0, orders: [], selected: null, prep: [], technique: null, station: null, nextId: 1, elapsed: 0, nextArrival: 13, lastFrame: performance.now() });
  $('#overlay').classList.add('hidden');
  feedback('The doors are open. Pick an order, then follow its recipe.');
  renderIngredients(); renderOrders(); renderStats(); spawnOrder();
  game.frame = requestAnimationFrame(tick);
}

function finishShift() {
  game.running = false;
  cancelAnimationFrame(game.frame);
  if (game.score > best) { best = game.score; try { localStorage.setItem('midnight-cafe-best', String(best)); } catch {} }
  $('#overlayEyebrow').textContent = game.hearts ? 'SHIFT COMPLETE' : 'CAFÉ CLOSED EARLY';
  $('#overlayTitle').innerHTML = game.hearts ? 'Nice work,<br>barista.' : 'What a night.';
  $('#overlayText').textContent = `You served ${game.served} drink${game.served === 1 ? '' : 's'} and scored ${game.score} points. ${game.missed ? `${game.missed} customer${game.missed === 1 ? '' : 's'} left before their drink was ready.` : 'Every customer stayed for their drink.'}`;
  $('#overlayHow').innerHTML = '<strong>Next shift</strong><br>Try to beat your score with faster service, an unbroken combo, and well-timed extraction or steeping.';
  $('#startBtn').textContent = 'Play another shift';
  $('#overlayBest').textContent = `Best score: ${best}`;
  $('#overlay').classList.remove('hidden');
  renderIngredients(); renderRecipe(); renderCup();
}

function renderIngredients() {
  $('#ingredients').innerHTML = ingredients.map((item, i) => `<button class="ingredient" data-ingredient="${item.name}" ${game.running ? '' : 'disabled'}><span class="ingredient-photo" style="--x:${item.x};--y:${item.y}" aria-hidden="true"></span><span class="ingredient-name">${item.name}</span><span class="ingredient-key">${i + 1}</span></button>`).join('');
  document.querySelectorAll('[data-ingredient]').forEach(button => button.addEventListener('click', () => addIngredient(button.dataset.ingredient)));
}

$('#recipeList').innerHTML = recipes.map(recipe => `<div class="recipe-row"><strong>${recipe.name}</strong>${recipe.steps.join(' → ')}<br>At ${recipe.type === 'tea' ? 'Steep' : 'Extract'}, start the station and stop its marker in green.</div>`).join('');
$('#soundBtn').addEventListener('click', () => { game.muted = !game.muted; $('#soundBtn').textContent = game.muted ? 'Sound off' : 'Sound on'; $('#soundBtn').setAttribute('aria-label', game.muted ? 'Turn sound on' : 'Turn sound off'); tone(); });
$('#startBtn').addEventListener('click', startShift);
$('#stationBtn').addEventListener('click', stationAction);
$('#clearBtn').addEventListener('click', clearCup);
$('#serveBtn').addEventListener('click', serve);
document.addEventListener('keydown', event => {
  if (!game.running || event.target.matches('input,textarea,summary')) return;
  const index = Number(event.key) - 1;
  if (index >= 0 && index < ingredients.length) { event.preventDefault(); addIngredient(ingredients[index].name); }
  else if (event.code === 'Space') { event.preventDefault(); stationAction(); }
  else if (event.key === 'Enter') { event.preventDefault(); serve(); }
  else if (event.key === 'Backspace') { event.preventDefault(); clearCup(); }
});
$('#overlayBest').textContent = `Best score: ${best}`;
renderIngredients(); renderOrders(); renderStats();

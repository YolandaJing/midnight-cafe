const recipes = [
  { name: 'House double espresso', short: 'Double espresso', type: 'espresso', prices: [3.50, 4.50, 5.50], details: 'Freshly ground coffee beans, pulled as a double shot.', steps: ['Coffee beans', 'Extract'] },
  { name: 'Vanilla oat latte', short: 'Oat latte', type: 'latte', prices: [5.25, 6.25, 7.25], details: 'Double espresso with steamed oat milk and vanilla syrup.', steps: ['Coffee beans', 'Extract', 'Oat milk', 'Vanilla syrup'] },
  { name: 'Dark chocolate mocha', short: 'Mocha', type: 'mocha', prices: [5.75, 6.75, 7.75], details: 'Double espresso, dark cocoa, and steamed whole milk.', steps: ['Coffee beans', 'Extract', 'Dark cocoa', 'Whole milk'] },
  { name: 'Classic café latte', short: 'Café latte', type: 'latte', prices: [4.75, 5.75, 6.75], details: 'A double espresso finished with whole milk.', steps: ['Coffee beans', 'Extract', 'Whole milk'] },
  { name: 'Chocolate oat latte', short: 'Choc oat latte', type: 'mocha', prices: [5.75, 6.75, 7.75], details: 'Espresso and dark cocoa softened with oat milk.', steps: ['Coffee beans', 'Extract', 'Dark cocoa', 'Oat milk'] },
  { name: 'Iced double espresso', short: 'Iced espresso', type: 'iced-coffee', prices: [3.75, 4.75, 5.75], details: 'A freshly extracted double espresso poured over ice.', steps: ['Coffee beans', 'Extract', 'Ice'] },
  { name: 'Iced vanilla latte', short: 'Iced vanilla', type: 'iced-coffee', prices: [5.50, 6.50, 7.50], details: 'Espresso, vanilla syrup, whole milk, and ice.', steps: ['Coffee beans', 'Extract', 'Vanilla syrup', 'Whole milk', 'Ice'] },
  { name: 'Iced mocha', short: 'Iced mocha', type: 'iced-coffee', prices: [6.00, 7.00, 8.00], details: 'Chilled espresso with dark cocoa, whole milk, and ice.', steps: ['Coffee beans', 'Extract', 'Dark cocoa', 'Whole milk', 'Ice'] },
  { name: 'Iced vanilla oat latte', short: 'Iced oat latte', type: 'iced-coffee', prices: [5.75, 6.75, 7.75], details: 'Espresso, vanilla syrup, oat milk, and ice.', steps: ['Coffee beans', 'Extract', 'Vanilla syrup', 'Oat milk', 'Ice'] },
  { name: 'Peach black iced tea', short: 'Peach iced tea', type: 'tea', prices: [4.50, 5.50, 6.50], details: 'Steeped black tea with peach syrup, ice, and fresh lemon.', steps: ['Black tea', 'Steep', 'Peach syrup', 'Ice', 'Lemon'] }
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
const sizes = ['Small', 'Regular', 'Large'];
const money = amount => '$' + amount.toFixed(2);
const $ = selector => document.querySelector(selector);
let selectedDuration = 120;
let selectedTheme = 'midnight';
const STATION_DURATION = 3.3;
const SWEET_SPOT = [1.62, 2.51];
const game = { running: false, paused: false, duration: selectedDuration, time: selectedDuration, earned: 0, hearts: 3, served: 0, missed: 0, discarded: 0, orders: [], selected: null, cupSize: null, cupService: null, label: null, prep: [], failed: null, station: null, nextId: 1, elapsed: 0, nextArrival: 17, lastFrame: 0, muted: true, frame: 0 };
let best = 0;
try { best = Number(localStorage.getItem('midnight-cafe-best-earnings') || 0); } catch {}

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
function selectedRecipe() { const order = selectedOrder(); return order?.askedDrink ? recipes[order.recipe] : null; }
function resetCup() { game.prep = []; game.cupSize = null; game.cupService = null; game.label = null; game.failed = null; game.station = null; }
function isActive() { return game.running && !game.paused; }

function renderStats() {
  $('#time').textContent = `${Math.ceil(game.time)}s`;
  $('#score').textContent = money(game.earned);
  $('#hearts').textContent = Array.from({ length: 3 }, (_, i) => i < game.hearts ? '♥' : '♡').join(' ');
  $('#queueCount').textContent = `${game.orders.length} waiting`;
}

function renderOrders() {
  if (!game.orders.length) {
    $('#orders').innerHTML = `<p class="empty-orders">${game.running ? 'A customer will be here soon…' : 'The café opens when you start your shift.'}</p>`;
    renderConversation(); renderTicket(); renderRecipe(); renderCup(); return;
  }
  $('#orders').innerHTML = game.orders.map(order => {
    const percent = Math.max(0, order.patience / order.maxPatience * 100);
    const orderText = !order.askedDrink ? 'Waiting to order' : !order.askedSize ? recipes[order.recipe].name + ' · ask size' : !order.askedService ? `${order.size} ${recipes[order.recipe].name} · ask here/to go` : `${order.size} ${recipes[order.recipe].name} · ${order.service === 'Takeaway' ? 'to go' : 'for here'}`;
    return `<button class="order ${game.selected === order.id ? 'selected' : ''}" data-order="${order.id}" aria-label="Talk to ${order.name}">
      <span class="order-initial">${order.name[0]}</span><span><span class="order-name">${order.name}</span><span class="order-drink">${orderText}</span><span class="patience"><span class="${percent < 30 ? 'low' : ''}" style="width:${percent}%"></span></span></span><span class="order-time">${Math.ceil(order.patience)}s</span></button>`;
  }).join('');
  document.querySelectorAll('[data-order]').forEach(button => button.addEventListener('click', () => {
    if (!isActive()) return;
    const id = Number(button.dataset.order);
    if (id === game.selected) return;
    if (game.cupSize || game.prep.length || game.station || game.failed) { feedback('Throw away the current cup before switching customers.', true); return; }
    game.selected = id;
    resetCup();
    renderOrders();
    feedback(`Talk to ${selectedOrder().name} to learn their order.`);
  }));
  renderConversation(); renderTicket(); renderRecipe(); renderCup();
}

function renderConversation() {
  const order = selectedOrder();
  if (!order || !game.running) {
    $('#conversation').innerHTML = '<p>Open the café to greet your first customer.</p>';
    $('#cupChoice').innerHTML = '';
    return;
  }
  if (!order.askedDrink) {
    $('#conversation').innerHTML = `<p><strong>${order.name}:</strong> Hi there!</p><button id="askBtn" class="talk-btn">Ask: “What would you like?”</button>`;
  } else if (!order.askedSize) {
    $('#conversation').innerHTML = `<p><strong>${order.name}:</strong> I'd like a ${recipes[order.recipe].name}.</p><button id="askBtn" class="talk-btn">Ask: “What size would you like?”</button>`;
  } else if (!order.askedService) {
    $('#conversation').innerHTML = `<p><strong>${order.name}:</strong> A ${order.size.toLowerCase()} ${recipes[order.recipe].name}, please.</p><button id="askBtn" class="talk-btn">Ask: “For here or takeaway?”</button>`;
  } else {
    $('#conversation').innerHTML = `<p><strong>${order.name}:</strong> A ${order.size.toLowerCase()} ${recipes[order.recipe].name} ${order.service === 'Takeaway' ? 'to go' : 'for here'}, please.</p><span class="order-price">Menu price: ${money(recipes[order.recipe].prices[sizes.indexOf(order.size)])}</span>`;
  }
  $('#askBtn')?.addEventListener('click', () => {
    if (!isActive()) return;
    if (!order.askedDrink) order.askedDrink = true;
    else if (!order.askedSize) order.askedSize = true;
    else order.askedService = true;
    renderOrders();
    feedback(order.askedService ? `${order.name} wants it ${order.service === 'Takeaway' ? 'to go' : 'for here'}. Print the tag, then choose a ${order.size.toLowerCase()} cup.` : order.askedSize ? `${order.name} wants a ${order.size.toLowerCase()} cup. Ask if it is for here or takeaway.` : `${order.name} named their drink. Ask for the size next.`);
  });
  $('#cupChoice').innerHTML = order.askedService ? `<strong>Choose a ${order.service === 'Takeaway' ? 'takeaway' : 'café'} cup for ${order.name}</strong><div class="size-buttons">${sizes.map(size => `<button class="size-btn ${game.cupSize === size ? 'chosen' : ''}" data-size="${size}">${size}</button>`).join('')}</div><small>${game.cupSize ? (game.cupSize === order.size ? `Correct ${order.service === 'Takeaway' ? 'takeaway' : 'in-store'} cup selected.` : 'Check the requested size before serving.') : game.label ? 'Match the cup to the printed tag, then drag it onto the cup.' : 'Print the order tag above, then choose a matching cup.'}</small>` : '';
  document.querySelectorAll('[data-size]').forEach(button => button.addEventListener('click', () => {
    if (!isActive()) return;
    if (game.prep.length || game.station || game.failed || game.label?.attached) { feedback('Throw away this labeled cup before choosing another size.', true); return; }
    game.cupSize = button.dataset.size;
    game.cupService = order.service;
    renderConversation(); renderTicket(); renderRecipe(); renderCup();
    feedback(game.cupSize === order.size ? `${game.cupSize} ${order.service === 'Takeaway' ? 'takeaway' : 'café'} cup ready. ${game.label ? 'Drag its printed tag onto the cup.' : 'Print and stick the order tag.'}` : `${game.cupSize} cup selected. Check what ${order.name} requested.`, game.cupSize !== order.size);
  }));
}

function renderTicket() {
  const order = selectedOrder();
  const ready = isActive() && Boolean(order?.askedService);
  $('#printBtn').disabled = !ready || Boolean(game.label);
  $('#labelStation').dataset.state = !order?.askedService ? 'waiting' : !game.label ? 'ready' : game.label.attached ? 'attached' : 'printed';
  $('#printerDisplay').textContent = !order?.askedService ? 'WAITING FOR ORDER' : !game.label ? `${order.name.toUpperCase()} / ${order.size.toUpperCase()} / ${order.service === 'Takeaway' ? 'TO GO' : 'HERE'}` : game.label.attached ? 'TAG ON CUP' : 'TAG PRINTED';
  $('#labelHint').textContent = !order || !order.askedService ? 'Ask for the drink, size, and here or takeaway first.' : !game.label ? 'Print the tag, then choose a cup below.' : game.label.attached ? 'Tag attached to the cup. Make the drink.' : !game.cupSize ? 'Choose the requested cup below, then drag the tag onto it.' : 'Drag the printed tag onto the cup, or click the tag to stick it on.';
  $('#ticketTray').innerHTML = game.label ? game.label.attached ? '<span class="label-done">✓ Tag on cup</span>' : `<button id="printedTicket" class="printed-ticket" ${isActive() ? '' : 'disabled'} aria-label="Drag or click to stick ${game.label.name}'s order tag onto the cup"><span class="ticket-kicker">${selectedTheme === 'morning' ? 'MORNING' : 'MIDNIGHT'} CAFÉ · ORDER TAG</span><strong>${game.label.name}</strong><span>${game.label.size} · ${game.label.drink}</span><span>${game.label.service === 'Takeaway' ? 'TAKEAWAY' : 'FOR HERE'}</span><small>DRAG TO CUP ↗</small></button>` : '';
  const ticket = $('#printedTicket');
  if (!ticket) return;
  let drag = null;
  let suppressClick = false;
  const zone = $('#dropZone');
  const overCup = (x, y) => zone.contains(document.elementFromPoint(x, y));
  const cleanup = () => {
    drag?.ghost?.remove();
    drag = null;
    ticket.classList.remove('dragging');
    zone.classList.remove('drag-ready', 'drag-over');
  };
  ticket.addEventListener('pointerdown', event => {
    if (!isActive() || (event.pointerType === 'mouse' && event.button !== 0)) return;
    event.preventDefault();
    ticket.setPointerCapture(event.pointerId);
    drag = { x: event.clientX, y: event.clientY, moved: false, ghost: null };
  });
  ticket.addEventListener('pointermove', event => {
    if (!drag || !isActive()) return;
    if (!drag.moved && Math.hypot(event.clientX - drag.x, event.clientY - drag.y) < 6) return;
    if (!drag.moved) {
      drag.moved = true;
      drag.ghost = ticket.cloneNode(true);
      drag.ghost.removeAttribute('id');
      drag.ghost.classList.add('ticket-ghost');
      drag.ghost.style.width = `${ticket.getBoundingClientRect().width}px`;
      document.body.append(drag.ghost);
      ticket.classList.add('dragging');
      zone.classList.add('drag-ready');
    }
    drag.ghost.style.left = `${event.clientX + 14}px`;
    drag.ghost.style.top = `${event.clientY + 14}px`;
    zone.classList.toggle('drag-over', overCup(event.clientX, event.clientY));
  });
  ticket.addEventListener('pointerup', event => {
    if (!drag) return;
    const shouldAttach = drag.moved && overCup(event.clientX, event.clientY);
    suppressClick = drag.moved;
    setTimeout(() => { suppressClick = false; }, 0);
    cleanup();
    if (shouldAttach) attachLabel();
  });
  ticket.addEventListener('pointercancel', cleanup);
  ticket.addEventListener('click', () => {
    if (suppressClick) { suppressClick = false; return; }
    attachLabel();
  });
}

function printLabel() {
  const order = selectedOrder();
  if (!isActive() || !order?.askedService || game.label) return;
  game.label = { orderId: order.id, name: order.name, size: order.size, service: order.service, drink: recipes[order.recipe].name, attached: false };
  feedback(`Printed ${order.name}'s ${order.size.toLowerCase()} ${game.label.drink} ${order.service === 'Takeaway' ? 'takeaway' : 'for-here'} tag. Choose the matching cup and stick it on.`);
  tone(610, .08);
  renderConversation(); renderTicket(); renderCup();
}

function attachLabel() {
  const order = selectedOrder();
  if (!isActive() || !game.label || game.label.attached || game.label.orderId !== order?.id) return;
  if (!game.cupSize) { feedback('Choose a cup before attaching the tag.', true); return; }
  if (game.cupSize !== order.size) { feedback(`This tag says ${order.size}. Choose the correct cup size first.`, true); return; }
  if (game.cupService !== order.service || game.label.service !== order.service) { feedback('Choose the correct cup format for this order.', true); return; }
  game.label.attached = true;
  feedback(`${order.name}'s order tag is on the cup. Now make the drink.`);
  tone(760, .08);
  renderTicket(); renderRecipe(); renderCup();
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
  if (!recipe) { $('#currentRecipe').innerHTML = '<p>Ask the customer what they would like.</p>'; renderStation(); return; }
  $('#currentRecipe').innerHTML = `<strong>${recipe.name}</strong><div class="step-list">${recipe.steps.map((step, i) => `<span class="step ${i < game.prep.length ? (game.prep[i] === step ? 'done' : 'wrong') : i === game.prep.length ? 'next' : ''}"><span class="step-number">${i + 1}</span>${step}</span>`).join('')}</div>`;
  renderStation();
}

function renderCup() {
  const recipe = selectedRecipe();
  const vessel = $('#vessel');
  const steps = game.prep;
  const baseReady = steps.includes('Extract') || steps.includes('Steep');
  const milked = steps.includes('Oat milk') || steps.includes('Whole milk');
  vessel.className = `vessel ${recipe?.type || 'empty'} ${game.cupSize?.toLowerCase() || 'regular'} ${game.cupService === 'Takeaway' ? 'takeaway' : ''} ${baseReady ? 'has-liquid' : ''} ${milked ? 'milked' : ''} ${steps.includes('Ice') ? 'iced' : ''} ${game.failed ? 'failed' : ''} ${game.label?.attached ? 'labeled' : ''}`;
  $('#vesselLabel').innerHTML = game.failed ? 'FAILED<br>DRINK' : recipe ? recipe.short.toUpperCase().replace(' ', '<br>') : `${selectedTheme === 'morning' ? 'MORNING' : 'MIDNIGHT'}<br>CAFÉ`;
  $('#cupSticker').innerHTML = game.label?.attached ? `<span class="sticker-name">${game.label.name}</span><span class="sticker-size">${game.label.size.toUpperCase()} · ${game.label.service === 'Takeaway' ? 'TO GO' : 'HERE'}</span><span class="sticker-drink">${game.label.drink}</span>` : '';
  $('#drinkName').textContent = game.failed ? 'This drink is ruined.' : recipe ? `${game.cupSize ? game.cupSize + ' ' : ''}${recipe.name}` : 'A clean cup, ready to go.';
  let stage = 'Ask the customer what they want.';
  if (recipe) stage = !selectedOrder().askedSize ? 'Ask the customer what size they want.' : !selectedOrder().askedService ? 'Ask if the drink is for here or takeaway.' : !game.label ? 'Print the order tag, then choose a cup.' : !game.cupSize ? 'Choose a cup to match the printed tag.' : !game.label.attached ? 'Stick the printed order tag on the cup.' : !steps.length ? 'Labeled cup. Start with the first ingredient below.' : steps.length === recipe.steps.length ? 'Ready to serve. Check the order, then hand it over.' : `Next: ${recipe.steps[steps.length] || 'check the recipe'}.`;
  if (game.station) stage = `${game.station.kind === 'Extract' ? 'Extracting the espresso' : 'Steeping the black tea'}… stop the marker in the green zone.`;
  if (game.failed) stage = `Failed ${game.failed === 'Steep' ? 'steeping' : 'extraction'}. Throw away this cup and choose a fresh one.`;
  $('#drinkStage').textContent = stage;
  $('#prepChips').innerHTML = steps.map(step => `<span class="prep-chip">${step}</span>`).join('');
  $('#cupContents').innerHTML = steps.filter(step => ingredients.some(item => item.name === step)).map(step => {
    const item = ingredients.find(ingredient => ingredient.name === step);
    return `<span class="cup-item" style="--x:${item.x};--y:${item.y}" title="${step}"></span>`;
  }).join('');
  $('#clearBtn').disabled = !isActive() || (!game.cupSize && !game.label && !steps.length && !game.station && !game.failed);
  $('#serveBtn').disabled = !isActive() || !recipe || !steps.length || !game.label?.attached || Boolean(game.station) || Boolean(game.failed);
}

function renderStation() {
  const recipe = selectedRecipe();
  const next = recipe?.steps[game.prep.length];
  const kind = recipe?.type === 'tea' ? 'Steep' : 'Extract';
  $('#stationTitle').textContent = kind === 'Steep' ? 'Tea steeping station' : 'Espresso extraction station';
  $('#stationHint').textContent = game.failed ? `Failed ${game.failed === 'Steep' ? 'steeping' : 'extraction'}. Throw away the cup.` : game.station ? 'Stop when the marker enters green.' : !recipe ? 'Ask the customer for their drink.' : !game.cupSize ? 'Choose the cup size first.' : !game.label?.attached ? 'Print and attach the order tag first.' : next === kind ? 'Ready: press start, then stop in green.' : next === undefined ? 'Recipe ready. Serve the drink.' : `Next station step: ${kind.toLowerCase()} after the first ingredient.`;
  $('#stationBtn').textContent = game.station ? `Stop ${kind.toLowerCase()}` : `Start ${kind === 'Steep' ? 'steeping' : 'extraction'}`;
  $('#stationBtn').disabled = !isActive() || Boolean(game.failed) || (!game.station && (next !== kind || !game.cupSize || !game.label?.attached));
  if (!game.station) $('#meterMarker').style.left = '0%';
}

function addIngredient(name) {
  if (!isActive() || !selectedRecipe()) return;
  if (game.failed) { feedback('That drink is ruined. Throw away the cup first.', true); return; }
  if (!selectedOrder().askedService || !game.cupSize) { feedback('Ask for the size and here or takeaway, then choose a cup first.', true); return; }
  if (!game.label?.attached) { feedback('Print the order tag and stick it on the cup first.', true); return; }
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
  game.station = null;
  if (elapsed < SWEET_SPOT[0] || elapsed > SWEET_SPOT[1]) {
    game.failed = kind;
    feedback(`Failed ${kind === 'Steep' ? 'steeping' : 'extraction'}! Throw away this cup and start again.`, true);
    tone(170, .16);
  } else {
    game.prep.push(kind);
    feedback(`Perfect ${kind === 'Steep' ? 'steep' : 'extraction'}! Continue the recipe.`);
    tone(700, .11);
  }
  renderRecipe(); renderCup();
}

function stationAction() {
  if (!isActive()) return;
  if (game.station) { finishStation(); return; }
  const recipe = selectedRecipe();
  const next = recipe?.steps[game.prep.length];
  if (game.failed || !game.cupSize || !game.label?.attached || (next !== 'Extract' && next !== 'Steep')) return;
  game.station = { kind: next, elapsed: 0 };
  feedback(`Timing ${next === 'Steep' ? 'the tea' : 'the espresso'}… stop in green.`);
  renderStation(); renderCup();
}

function clearCup() {
  if (!isActive() || (!game.cupSize && !game.label && !game.prep.length && !game.failed)) return;
  const hadCup = Boolean(game.cupSize);
  if (hadCup) game.discarded++;
  resetCup();
  feedback(hadCup ? 'Cup thrown away. Print a new tag and choose a fresh cup.' : 'Printed tag discarded. Print a new one for this order.');
  renderConversation(); renderTicket(); renderRecipe(); renderCup();
}

function serve() {
  const order = selectedOrder();
  if (!isActive() || !order || !game.prep.length || game.station || game.failed) return;
  if (!game.label?.attached || game.label.orderId !== order.id) { feedback('Stick the printed order tag on the cup before serving.', true); return; }
  const recipe = recipes[order.recipe];
  if (game.prep.join('|') !== recipe.steps.join('|') || game.cupSize !== order.size || game.cupService !== order.service) {
    feedback(`That isn't the requested ${order.size.toLowerCase()} ${recipe.name} ${order.service === 'Takeaway' ? 'to go' : 'for here'}. Throw away the cup and try again.`, true);
    $('#vessel').classList.add('shake');
    setTimeout(() => $('#vessel').classList.remove('shake'), 300);
    tone(170, .14);
    return;
  }
  const price = recipe.prices[sizes.indexOf(order.size)];
  game.earned = Math.round((game.earned + price) * 100) / 100;
  game.served++;
  game.orders = game.orders.filter(item => item.id !== order.id);
  game.selected = game.orders[0]?.id || null;
  resetCup();
  renderOrders(); renderStats();
  feedback(`Served the ${order.size.toLowerCase()} ${recipe.name} ${order.service === 'Takeaway' ? 'to go' : 'for here'}. Earned ${money(price)}.`);
  tone(690, .12);
  if (!game.orders.length && game.time > 5) spawnOrder();
}

function spawnOrder() {
  if (!game.running || game.orders.length >= 3) return;
  const id = game.nextId++;
  const patience = Math.max(50, 72 - Math.floor(game.elapsed / 35) * 5);
  game.orders.push({ id, recipe: Math.floor(Math.random() * recipes.length), size: sizes[Math.floor(Math.random() * sizes.length)], service: Math.random() < .5 ? 'Takeaway' : 'Here', askedDrink: false, askedSize: false, askedService: false, name: names[Math.floor(Math.random() * names.length)], patience, maxPatience: patience });
  if (game.selected === null) game.selected = id;
  renderOrders(); renderStats();
  tone(480, .06);
}

function tick(now) {
  if (!isActive()) return;
  const delta = Math.min(Math.max((now - game.lastFrame) / 1000, 0), .12);
  game.lastFrame = now;
  game.elapsed += delta;
  game.time = Math.max(0, game.duration - game.elapsed);
  game.nextArrival -= delta;
  if (game.nextArrival <= 0) { spawnOrder(); game.nextArrival = 17 + Math.random() * 5; }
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
    if (!game.orders.some(order => order.id === game.selected)) { game.selected = game.orders[0]?.id || null; resetCup(); }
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
  Object.assign(game, { running: true, paused: false, duration: selectedDuration, time: selectedDuration, earned: 0, hearts: 3, served: 0, missed: 0, discarded: 0, orders: [], selected: null, cupSize: null, cupService: null, label: null, prep: [], failed: null, station: null, nextId: 1, elapsed: 0, nextArrival: 17, lastFrame: performance.now() });
  $('#overlay').classList.add('hidden');
  renderPauseControls();
  feedback('The doors are open. Ask for the drink, size, and here or takeaway, then print its tag.');
  renderIngredients(); renderOrders(); renderStats(); spawnOrder();
  game.frame = requestAnimationFrame(tick);
}

function applyTheme() {
  const morning = selectedTheme === 'morning';
  document.body.dataset.theme = selectedTheme;
  document.title = `${morning ? 'Morning' : 'Midnight'} Café — the ${morning ? 'morning' : 'night'} shift`;
  document.querySelector('meta[name="theme-color"]').content = morning ? '#f4e8d2' : '#2a211e';
  $('#brandText').innerHTML = `${morning ? 'MORNING' : 'MIDNIGHT'} <em>CAFÉ</em>`;
  $('#timeLabel').textContent = morning ? 'NEW YORK · GOOD MORNING' : 'NEW YORK · OPEN LATE';
  $('#shiftCaption').textContent = morning ? 'THE MORNING SHIFT' : 'THE NIGHT SHIFT';
  $('.scene-photo').setAttribute('aria-label', morning ? 'A sunlit café counter overlooking a clear New York morning' : 'A warm café counter overlooking a rainy New York street at night');
  $('#printerLogo').innerHTML = `${morning ? 'MORNING' : 'MIDNIGHT'}<br>CAFÉ`;
  if (!game.elapsed) {
    $('#overlayEyebrow').textContent = morning ? 'THE MORNING SHIFT' : 'THE NIGHT SHIFT';
    $('#overlayTitle').innerHTML = `Welcome to<br>${morning ? 'Morning' : 'Midnight'} Café`;
    $('#overlayText').textContent = morning ? 'A sunny morning in New York. A few customers wander in. Your job is to make their drinks well and keep the line moving.' : 'A rainy night in New York. A few customers wander in. Your job is to make their drinks well and keep the line moving.';
  }
  renderTicket(); renderCup();
}

function renderPauseControls() {
  $('#pauseOverlay').classList.toggle('hidden', !game.paused);
  $('#pauseBtn').disabled = !game.running;
  $('#pauseBtn').textContent = game.paused ? 'Resume' : 'Pause';
  $('#restartBtn').disabled = !game.running;
  renderIngredients(); renderTicket(); renderRecipe(); renderCup();
}

function togglePause() {
  if (!game.running) return;
  game.paused = !game.paused;
  if (game.paused) cancelAnimationFrame(game.frame);
  else {
    game.lastFrame = performance.now();
    game.frame = requestAnimationFrame(tick);
  }
  renderPauseControls();
  feedback(game.paused ? 'Shift paused. The clock and customers are frozen.' : 'Shift resumed.');
}

function finishShift() {
  game.running = false;
  game.paused = false;
  cancelAnimationFrame(game.frame);
  renderPauseControls();
  if (game.earned > best) { best = game.earned; try { localStorage.setItem('midnight-cafe-best-earnings', String(best)); } catch {} }
  $('#overlayEyebrow').textContent = game.hearts ? 'SHIFT COMPLETE' : 'CAFÉ CLOSED EARLY';
  $('#overlayTitle').innerHTML = game.hearts ? 'Nice work,<br>barista.' : 'What a night.';
  $('#overlayText').textContent = `In this ${game.duration}-second shift, you served ${game.served} drink${game.served === 1 ? '' : 's'} and earned ${money(game.earned)}. ${game.discarded} cup${game.discarded === 1 ? '' : 's'} discarded. ${game.missed ? `${game.missed} customer${game.missed === 1 ? '' : 's'} left before being served.` : 'Every customer stayed for their drink.'}`;
  $('#overlayHow').innerHTML = '<strong>Next shift</strong><br>Ask for the drink, size, and here or takeaway. Print its order tag, choose the cup, then attach the tag before making the drink.';
  $('#startBtn').textContent = 'Play another shift';
  $('#overlayBest').textContent = `Best earnings: ${money(best)}`;
  $('#overlay').classList.remove('hidden');
  renderIngredients(); renderRecipe(); renderCup();
}

function renderIngredients() {
  $('#ingredients').innerHTML = ingredients.map((item, i) => `<button class="ingredient" data-ingredient="${item.name}" draggable="${isActive()}" aria-label="Drag ${item.name} into the cup or press ${i + 1}" ${isActive() ? '' : 'disabled'}><span class="ingredient-photo" style="--x:${item.x};--y:${item.y}" aria-hidden="true"></span><span class="ingredient-name">${item.name}</span><span class="ingredient-key">${i + 1}</span></button>`).join('');
  document.querySelectorAll('[data-ingredient]').forEach(button => {
    button.addEventListener('dragstart', event => {
      if (!isActive()) { event.preventDefault(); return; }
      event.dataTransfer.setData('text/plain', button.dataset.ingredient);
      event.dataTransfer.effectAllowed = 'copy';
      button.classList.add('dragging');
      $('#dropZone').classList.add('drag-ready');
    });
    button.addEventListener('dragend', () => {
      button.classList.remove('dragging');
      $('#dropZone').classList.remove('drag-ready', 'drag-over');
    });
  });
}

$('#dropZone').addEventListener('dragover', event => {
  if (!isActive()) return;
  event.preventDefault();
  event.dataTransfer.dropEffect = Array.from(event.dataTransfer.types).includes('application/x-midnight-ticket') ? 'move' : 'copy';
  $('#dropZone').classList.add('drag-over');
});
$('#dropZone').addEventListener('dragleave', event => {
  if (!event.currentTarget.contains(event.relatedTarget)) $('#dropZone').classList.remove('drag-over');
});
$('#dropZone').addEventListener('drop', event => {
  event.preventDefault();
  $('#dropZone').classList.remove('drag-over', 'drag-ready');
  if (!isActive()) return;
  const ticketId = event.dataTransfer.getData('application/x-midnight-ticket');
  if (ticketId && ticketId === String(game.label?.orderId)) { attachLabel(); return; }
  const name = event.dataTransfer.getData('text/plain');
  if (name === `ticket:${game.label?.orderId}`) attachLabel();
  else if (ingredients.some(item => item.name === name)) addIngredient(name);
});

const recipeCard = recipe => `<div class="recipe-row"><strong>${recipe.name}</strong><p>${recipe.details}</p><div class="recipe-prices">Small ${money(recipe.prices[0])} · Regular ${money(recipe.prices[1])} · Large ${money(recipe.prices[2])}</div><ol>${recipe.steps.map(step => `<li>${step === 'Extract' ? 'Extract espresso: start, then stop the marker in green. An early or late stop ruins the cup.' : step === 'Steep' ? 'Steep black tea: start, then stop the marker in green. An early or late stop ruins the cup.' : 'Add ' + step.toLowerCase() + '.'}</li>`).join('')}</ol></div>`;
const coffeeRecipes = recipes.filter(recipe => recipe.type !== 'tea');
document.querySelector('.recipe-book summary span').textContent = `${recipes.length} drinks`;
$('#recipeList').innerHTML = `<h3 class="recipe-category">Coffee · ${coffeeRecipes.length} drinks</h3>${coffeeRecipes.map(recipeCard).join('')}<h3 class="recipe-category">Tea</h3>${recipes.filter(recipe => recipe.type === 'tea').map(recipeCard).join('')}`;
$('#soundBtn').addEventListener('click', () => { game.muted = !game.muted; $('#soundBtn').textContent = game.muted ? 'Sound off' : 'Sound on'; $('#soundBtn').setAttribute('aria-label', game.muted ? 'Turn sound on' : 'Turn sound off'); tone(); });
$('#printBtn').addEventListener('click', printLabel);
$('#startBtn').addEventListener('click', startShift);
document.querySelectorAll('[data-theme-option]').forEach(button => button.addEventListener('click', () => {
  selectedTheme = button.dataset.themeOption;
  document.querySelectorAll('[data-theme-option]').forEach(option => {
    const selected = option === button;
    option.classList.toggle('selected', selected);
    option.setAttribute('aria-pressed', String(selected));
  });
  applyTheme();
}));
document.querySelectorAll('[data-duration]').forEach(button => button.addEventListener('click', () => {
  selectedDuration = Number(button.dataset.duration);
  document.querySelectorAll('[data-duration]').forEach(option => {
    const selected = option === button;
    option.classList.toggle('selected', selected);
    option.setAttribute('aria-pressed', String(selected));
  });
  if (!game.running) $('#time').textContent = `${selectedDuration}s`;
}));
$('#pauseBtn').addEventListener('click', togglePause);
$('#resumeBtn').addEventListener('click', togglePause);
$('#restartBtn').addEventListener('click', startShift);
$('#restartPausedBtn').addEventListener('click', startShift);
$('#stationBtn').addEventListener('click', stationAction);
$('#clearBtn').addEventListener('click', clearCup);
$('#serveBtn').addEventListener('click', serve);
document.addEventListener('keydown', event => {
  if (event.target.matches('input,textarea,summary')) return;
  if (game.running && event.key.toLowerCase() === 'p') { event.preventDefault(); togglePause(); return; }
  if (!isActive()) return;
  if (event.key.toLowerCase() === 'l') { event.preventDefault(); game.label ? attachLabel() : printLabel(); return; }
  const index = Number(event.key) - 1;
  if (index >= 0 && index < ingredients.length) { event.preventDefault(); addIngredient(ingredients[index].name); }
  else if (event.code === 'Space') { event.preventDefault(); stationAction(); }
  else if (event.key === 'Enter') { event.preventDefault(); serve(); }
  else if (event.key === 'Backspace') { event.preventDefault(); clearCup(); }
});
$('#overlayBest').textContent = `Best earnings: ${money(best)}`;
renderIngredients(); renderOrders(); renderStats();

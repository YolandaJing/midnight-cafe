# Midnight Café

A browser game about running a New York café on a rainy night. Make specific drinks, time the espresso extraction or tea steeping, and serve customers before they lose patience.

**[Play the game](https://yolandajing.github.io/midnight-cafe/)**

## Play locally

Open `index.html` in a browser. There is no install step and no account is needed.

1. Open the café for a 100-second shift and select a customer's order.
2. Follow the highlighted recipe steps. Add coffee beans or black tea first.
3. Start extraction or steeping when the recipe calls for it, then stop the moving marker inside the green zone.
4. Add the remaining ingredients in order and select **Serve drink**.
5. Earn points for the drink, patience, consecutive orders, and well-timed preparation. Wrong drinks lose four points; a customer leaving costs a heart.

Keys `1`–`9` add ingredients, **Space** starts or stops the station, **Enter** serves, and **Backspace** clears the cup. Sound is optional. The best score is stored in this browser.

## Drinks and design

- House double espresso: coffee beans → extract
- Vanilla oat latte: coffee beans → extract → oat milk → vanilla syrup
- Dark chocolate mocha: coffee beans → extract → dark cocoa → whole milk
- Peach black iced tea: black tea → steep → peach syrup → ice → lemon

The café scene and ingredient photography make the workbench easier to read. The cup shows its drink name and changes as ingredients are prepared. The original brown, pink, and green palette remains.

## Project files

`index.html` holds the interface, `styles.css` the layout and visuals, and `game.js` the recipes and game rules. `cafe-interior.jpg` and `ingredients.jpg` are locally hosted image assets. No installation, account, or server is required.

The actual student prompts and versions are recorded in [PROMPTS.md](PROMPTS.md).

# Midnight Café

A browser game about running a New York café on a sunny morning or a rainy night. Talk to customers, make their drinks in the requested cup size, and earn the menu price for every correct order.

**[Play the game](https://yolandajing.github.io/midnight-cafe/)**

## Play locally

Open `index.html` in a browser. There is no install step and no account is needed.

1. Choose **Morning Café** or **Midnight Café**, then choose a 90, 120, or 180 second shift and open the café. Ask each customer for their drink, size, and whether it is for here or takeaway.
2. Print the order tag, which lists the customer's name, drink, size, and service choice. Choose a matching **Small**, **Regular**, or **Large** cup below the printer. For takeaway orders, the cup changes to a lidded paper cup for hot drinks or a clear lidded cup with a straw for iced drinks. Drag the printed tag onto the cup (or click the tag). The tag appears on the cup.
3. Follow the highlighted recipe steps. Drag coffee beans or black tea from the workbench into the labeled cup first. Each ingredient appears in the cup when dropped.
4. Start extraction or steeping when the recipe calls for it. Stop the moving marker inside the green zone. An early or late stop ruins the cup: select **Throw away cup**, choose a fresh size, and start over.
5. Add the remaining ingredients in order and select **Serve drink**. The register earns the listed menu price. A customer leaving costs a heart.

You must attach the order tag before making or serving a drink. A discarded cup needs a newly printed tag. Use **Pause** to freeze the shift clock, customer patience, and preparation timer; use **Resume** to continue. **Restart** starts a fresh shift at the selected length, including from the pause screen. After a shift, you can pick a different length before playing again. Keys `1`–`9` remain shortcuts for ingredients, **L** prints or sticks the tag, **P** toggles pause, **Space** starts or stops the station, **Enter** serves, and **Backspace** throws away the cup. Sound is optional. The best earnings total is stored in this browser.

Morning and Midnight modes use the same orders, recipes, prices, controls, and timing. You can switch the scene and palette on the start or replay screen; Restart keeps the current mode.

## Drinks and design

- House double espresso: coffee beans → extract
- Vanilla oat latte: coffee beans → extract → oat milk → vanilla syrup
- Dark chocolate mocha: coffee beans → extract → dark cocoa → whole milk
- Classic café latte: coffee beans → extract → whole milk
- Chocolate oat latte: coffee beans → extract → dark cocoa → oat milk
- Iced double espresso: coffee beans → extract → ice
- Iced vanilla latte: coffee beans → extract → vanilla syrup → whole milk → ice
- Iced mocha: coffee beans → extract → dark cocoa → whole milk → ice
- Iced vanilla oat latte: coffee beans → extract → vanilla syrup → oat milk → ice
- Peach black iced tea: black tea → steep → peach syrup → ice → lemon

The recipe book groups nine coffees and one tea, with full steps and menu prices for all three sizes. The cup changes size when selected, including the espresso cup and its handle. Iced coffees appear in a clear glass.

The café scene and ingredient photography make the workbench easier to read. The order tag replaces the café mark on the cup and shows the customer's name, size, drink, and whether it is for here or takeaway. Ingredients appear as they are dropped in. The original brown, pink, and green palette remains.

## Project files

`index.html` holds the interface, `styles.css` the layout and visuals, and `game.js` the recipes and game rules. `cafe-interior.jpg`, `cafe-morning.jpg`, and `ingredients.jpg` are locally hosted image assets. No installation, account, or server is required.

The actual student prompts and versions are recorded in [PROMPTS.md](PROMPTS.md).

# Prompt record

This file records the student's actual prompts for the Midnight Café project. The professor requires at least ten further prompts after the in-class start, with changes committed and pushed as new versions. We will append each new prompt and its commit as it happens; no future prompts are counted in advance.

## Project selection and demo

> I don't really like this. Can you get some others like can we do like a small game or something that's gonna be fun?

> Can you do the midnight cafe as the demo? Then I will choose if you're doing this one.

## First project version — prompt 1

> Okay, I will do this project. Can you then start the info given by my professor? Use my Chrome page, create what my professor asked for. And you can ask me for help whenever it's needed. And then I will adjust the project after you make the first draft. Then we'll see how it works at the end

**Result:** First playable version published on GitHub Pages. GitHub commit `3b46672` ("Build first playable Midnight Cafe version"). The local command-line push could not reach GitHub from this workspace, so files were committed through GitHub's web upload instead.

## More realistic café and deeper gameplay — prompt 2

> Okay, here are some changes I would like you to make. So first I would like you to make this pages more realistic instead of using a bunch of icons. I need them to be more realistic. And then for an empty cup, whenever I click on something, the icons can only be a bottle of like drink or something. But I would like it to be specific, like what tea is it, what drink is it? And also for the recipe, I would like it to be more specific, like for the beans. Now the beans look kind of weird. It's not like coffee beans. So can you change that? And for like, I would like a more realistic pages instead of like everything's being a little bit too fake. And I really like that. Yeah, like brown, pink, and green thing on the pages. And there's a table icon. I don't know what are these. Can you try to fix these a little bit? And try to make the game a little bit more complicated instead of what we are having right now

**Result:** Rebuilt the café scene and ingredient choices with realistic imagery, named each drink and ingredient, updated the cup preview, and added timed espresso/tea preparation, patience tips, combos, and recipe steps. Published as GitHub commit `c428896` ("Make cafe realistic and add timed preparation"). A small readability correction followed in commit `cf67d8d` ("Clarify order cards and station guidance"); it is part of this same student prompt, not a new prompt round.

## Failed drinks, customer dialogue, cup sizes, and earnings — prompt 3

> 尾巴 when I was on the wrong point for sleeping or extraction, nothing happens. Like if that happened, things should be thrown away. Like there should be button like failed sleeping or failed extracting. And throw away this cup or something like that. And then have a new one. And also when the cup is like small, the handle position isn't correct, you fix that. And additionally, I was looking for that on the recipe book. I know that you have the current recipe on the top, but on the recipe book, the recipe is not like including everything. Can you add all of those back in? And additionally, for the game, I would like you to be able to ask them like, what do you want? And they will tell you what they want. And then it'll show up. And then you should ask like what size of cup you want? And then the size of cup should also be selected by me, like the player. So like that. And then after that, change points instead of like using points, can you change it to the money that I was earned? Like the proper amounts of prices for each products of my drinks. And yeah, that's all for now. And I will tell you more later

**Result:** A mistimed extraction or steep ruins the drink and requires throwing away the cup. Customers reveal the drink and size through two questions; the player selects a matching cup. Cup art, full recipe book, menu prices, and earnings total were updated. Published as GitHub commit `e49d137` ("Add customer dialogue cup sizes and failed drinks"). Commit `db656eb` refreshed the versioned assets so browsers load the current script and styles. These commits are one student prompt round.

## Drag ingredients, pause, and restart — prompt 4

> Okay, so here are some other updates I would like you to add. So instead of like clicking on the boxes, I need you to drag it to the cup. Like drag into it so it's more interactive and more cool. So do that. I'm able to like drop coffee beans using my mouse, like my mouse and able to drag it inside the cup and will appear like what is it right now. And yeah, but still I can use the number 1 to 0 for 5, 6, 7, 8, 9. That would be fine. You can keep that. And additionally, I would like you to be able to let me pause the game. Like now it's like continue every single second. Like I'm not able to pause and restart. So do that. And then yeah, that's pretty much all

**Result:** Ingredients are dragged from the workbench into the cup, where each addition appears. Keys `1`–`9` still add ingredients. Pause freezes the shift, customer patience, and preparation timer; Resume continues and Restart begins a fresh shift. Published as the next GitHub version.

## More coffee recipes — prompt 5

> Can we have more recipe of different like kind of coffee instead of what we have right now? It's kind of like too limited.

**Result:** Added six more coffee orders: classic café latte, chocolate oat latte, iced double espresso, iced vanilla latte, iced mocha, and iced vanilla oat latte. The recipe book now groups nine coffees and one tea, and iced coffee uses a clear glass. Published as the next GitHub version.

## Printed customer order tags — prompt 6

> Okay, now let's do something new. So when I receive the order, I know the name of the customer, I know what kind of product they want, the size of the cup, and the name. Can you like make a small tag for each of them, which every time they said what they want, I need to print out the tag and then put the tag on the cup, like what a regular coffee shop would do in order to show what product is it and the customer's name and to get the coffee

**Result:** After learning the order, the player prints an in-game tag listing the customer's name, cup size, and drink. The printed tag can be dragged onto the matching cup, where it appears as a sticker. A tag is required before preparation and serving, and discarded cups need a fresh one. Published as the next GitHub version.

## Fix dragging the order tag — prompt 7

> Draft to cop doesn't work, but the click the tag to stick it on does work. Can you fix that problem?

**Result:** The initial native drag correction did not attach the tag in the live browser. Replaced the tag interaction with a pointer drag that follows the mouse or finger and checks the cup when released. Clicking the tag remains available. Published the correction as another GitHub version.

## Visual order tag printer — prompt 8

> Can you move the WordAttack printer above the truth a cup for Jamie? Like choose a cough for the customer so it make more sense. And another thing is that I would like the WordAttack printer to be more visualized instead of like just the box. Can you try to do that?

**Result:** Moved the order tag printer above the customer cup choice. It now looks like a compact counter printer with a status display, illuminated ready light, print button, paper slot, and tag feeding out below. The prompts and instructions follow the print, choose cup, attach tag sequence. Published as the next GitHub version.

## For here or takeaway — prompt 9

> Now I want you to add an additional thing. It's that the cup can be takeaway cup. So I would ask do they want to like drink it in the store or like take away? Then if it's takeaway, it should be in a different cup format that makes sense. And everything else should be the same

**Result:** Added a third customer question for in-store or takeaway service. The tag includes the service choice. The chosen size becomes a lidded paper cup for hot takeaway drinks or a clear lidded cup with a straw for iced takeaway drinks; in-store cups remain as before. The recipe and serving flow are the same. Published as the next GitHub version.

## Choose shift length — prompt 10

> Uh, give another thing that I can choose how many seconds I want to play for this game. Like there would be a 90 second choice, a 120 second choice, a 180 second choice, like that

**Result:** Added 90, 120, and 180 second choices to the welcome and replay screen. The timer counts down from the selected duration; Restart keeps that length, and the player can choose another length before the next shift. Published as the next GitHub version.

## Morning and Midnight modes — prompt 11

> Can you add a different mode for this game, now it's dark for midnight. I want a sunny light version like morning cafe. player can pick which one they want, then start the game with the right theme. everything except for color theme should be the same

**Result:** Added a café mode choice on the start and replay screen. Morning mode uses a sunlit version of the same café scene and a light cream, sage, and pink palette; Midnight keeps the rainy night scene. The selected mode carries into the header, order tags, printer, cup branding, and pause screen. Orders, recipes, controls, timers, prices, and scoring are unchanged. Published as the next GitHub version.

## Assignment instructions supplied by the student

The professor asked for a project folder and Git repository, an initial website prompt and commit, a GitHub push, at least nine rounds of a new prompt followed by commit and push (and at least ten prompts beyond any in-class start), a final Markdown project description, a shareable hosted URL, and an email with the URL, GitHub repository, and all prompts.

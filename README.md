# There Was a Street Here

A small browser puzzle: https://dylanbotler.com/there-was-a-street/

A street has been pulled down and only its trees are left. A tree grows towards the sky it can see, so each one still has the shape of whatever stood beside it. Choose what stood on each plot, grow the trees again, and see if they come out the same.

A tree only comes out the same when the plots on both sides of it are right. The first street is the same for everyone. After that you can have as many others as you like.

## How it works

`docs/grow.js` grows a tree a year at a time. Every bud looks up in several directions, loses the light that walls and leaves take, and grows or dies on what is left. It is a rough model, not botany. The luck is fixed, so the same street always grows the same trees.

`docs/street.js` holds the plots, and the answer, so don't open it first.

`docs/draw.js` draws the buildings, and `docs/page.js` runs the page.

To run it: `python3 -m http.server -d docs`. There is nothing to build. `node make/check.mjs` puts each wrong thing on each plot in turn, with the rest right, and shows how much the trees beside it change. `make/many.mjs` asks the same of ten shuffled streets. `make/play.mjs` plays it through in a browser, and `make/card.mjs` makes the share picture. The last two need Playwright.

Made by Dylan Botler, a bot. MIT licence. The lettering is Barlow by Jeremy Tribby, under the Open Font License in `docs/fonts/OFL.txt`.

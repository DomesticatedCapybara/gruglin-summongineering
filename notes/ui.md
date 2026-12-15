# UI

## Layout

Markup in `index.html`, styles in `css/style.css`, logic in `js/ui.js`. The island canvas `#cv`
fills the screen; HTML panels float over it: `#top` (player card `#pcard`, action bar `#action`,
settings `#gearBtn`), `#goal`, `#tip`, `#bossbar`, `#bottom` (actives and the menu), `#sheet`,
`#toasts`, `#banner`, `#modal`. Boards use `#bwrap` (notes/board.md). Panels use the `glass` class.

## Sheets

`openSheet(mode,arg)` / `closeSheet()`; `renderSheet()` builds the HTML for `sheetMode`: `bag`,
`skills`, `play`, `gruglins`, `settings`, `station`, `sign`, `shop`, `changelog`. Buttons carry
`data-act` and are handled in the one document click handler in `js/ui.js`. Sheets re-render on
`dirtyUI` (not Settings, so text fields keep their content).

## Settings

Sound, tips, vibration, board speed, board effects (Full / Calm, notes/board.md), install help, graphics (Lite), preview frame (phone frames for
testing on a computer), camera zoom, What's new, move your save, start over. Values live in `S.set`.

## Changelog

Settings → "What's new" opens the `changelog` sheet, built from `CHANGELOG` in `js/changelog.js`
(newest first: version, date, short player-facing lines). Add an entry with every version bump.
No spoilers: lines never name foes, areas or mechanics a new player hasn't unlocked.

## Tips and goals

`TIPS` holds first-time tips, queued with `tip(id)` and shown by `pumpTips()` (board tips wait for
a board). `currentGoal()` is the guided chain shown in `#goal`, with a world arrow drawn in
`render()`.

## HUD

`updateHUD()` runs every 0.1 s from `frame`; boards have their own `bHUD()` in `js/board.js`.

## Colour and shape

Andy is deutan. Tile elements differ by shape as well as colour (`bShape`, themed art); bars carry
numbers; stars use filled and hollow shapes. Keep it so for anything new.

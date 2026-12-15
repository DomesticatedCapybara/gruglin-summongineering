# UI

## Layout

Markup in `index.html`, styles in `css/style.css`, logic in `js/ui.js` and `js/hub.js`. The village canvas `#cv`
fills the screen (see "Village hub"); HTML panels float over it: `#top` (player card `#pcard`, action bar `#action`,
settings `#gearBtn`), `#goal`, `#tip`, `#bossbar`, `#bottom` (`#botrow` with the actives and `#styles`, then the
skill tray `#tray`), the bottom bar `#menu` (Bag, Gruglins, Hunt, Map, Play), `#sheet`, `#toasts`, `#banner`, `#modal`. Boards use `#bwrap` (notes/board.md). Panels use the `glass` class.

## Sheets

`openSheet(mode,arg)` / `closeSheet()`; `renderSheet()` builds the HTML for `sheetMode`: `bag`,
`play`, `gruglins`, `settings`, `sign` (burrows, lore), `shop`, `changelog`, and the hub pages from `HUB_SHEETS`
in `js/hub.js`: `skill` (arg: a skill key), `hunt`, `map`. Pages (and Play) get the `page` class: full height
between the top bar and the bottom bar. Sheets always end above `#menu`, so the bar works like tabs (the open one
is marked `on`: a border and a ▲ notch, not just colour). `station` and `skills` are no longer opened (H4 removes them). Buttons carry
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
a board). The first tip is `hub` (the old `move` tip is retired). `currentGoal()` is the guided chain shown in
`#goal`: `{t, go, node|rec|foe|spirit, ui}`. `go` is where Go leads (`{sk}` a skill page, `{sheet}`, `{burrow}`);
the row named by node/rec/foe/spirit gets a dashed gold outline and a 🎯 Goal tag on its page; `ui` pulses a
button. No tip or goal may say walk or tap the tree (a test checks).

## HUD

`updateHUD()` runs every 0.1 s from `frame` (it also redraws the tray when a level or the current skill changes,
and marks the open bottom-bar button); boards have their own `bHUD()` in `js/board.js`. `#action` shows the task
with icon-only ✨ Focus and ■ Stop buttons.

## Village hub

PLAN_hub.md H1. `js/hub.js` draws Hollowburrow (mockup C): `hubRender()` replaces the island `render()` in
`frame`. Village coordinates are tiles from the Summoning Circle (`VP(i,j)`), placed by hand in `VHUTS` (the four
workshop huts), `VLOTS` (one lot per `BURROWS` entry: rubble, or a mended hut once restored), `VTREES`, `VPATHS`;
the forest ring `vTrees()` runs past every edge. Each frame fills `HIT` (screen circles with an action); a tap
(`hubTap`) runs the nearest: huts and the Circle open their skill page, trees/rocks/well/garden their gathering
page, the cart the shop, the Bounty Board Play, the Rootway sign the Map, rubble its burrow sheet, spirits the
Gruglins sheet. Drag pans, pinch or wheel zooms (`V`, clamped); icon pins when zoomed out, name plaques from
`V.Z` 1.15. Your Gruglin stands by the Circle with a task icon and a progress ring over its head; floaters rise
there, and Lucky Finds glint around it. Spirits in the party stand beside you, the rest at their `VJOB` spots.

**H1 keeps it simple; H2 animates.** The skill-page vignette (`vignette(sk)`) is a still picture, cached as a
data URL; spirits use the plain work pose with chips only for Chopsy and Clonk; the village stays run down (a
dusk tint, broken huts) apart from restored burrows. H3 rebuilds it.

**The simulation underneath.** The island world in `js/world.js` still runs the game (tasks, foes, regions) but
is never drawn. `goTo()` teleports, so nothing walks. `setRegion(reg)` swaps the hidden region without a banner;
`trainNode`, `trainRecipe`, `huntFoe`, `callSpirit` and `restoreBurrow` check first, then switch region and
start the task.

**Places and reveals.** `PLACES` (hub, deep). The Deepwood is found once the Rootway is cleared (`deepFound()`).
Until then, its nodes, foes, and every recipe made from its items (`DEEP_ITEMS`, `recHidden`, `nodeHidden`) are
left off every page, the tray's unlock notes and level-up banners. Pages: skill rows grouped by place with Train /
■ Stop and 🎲 Focus, padlocked rows as 🔒 + level; Hunt rows with ⚔️ Battle and 🔁 Auto (padlocked until a win),
⚠ TOUGH and 👑 BOSS as text tags; Map cards for Hollowburrow, the Rootway (clear it there) and the Deepwood.

## Colour and shape

Andy is deutan. Tile elements differ by shape as well as colour (`bShape`, themed art); bars carry
numbers; stars use filled and hollow shapes. Keep it so for anything new.

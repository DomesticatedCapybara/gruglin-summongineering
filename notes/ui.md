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

**The living village (H2, `js/vignette.js`).**
- **Vignettes.** A skill page opens on `<canvas class="vig" data-vig="sk:…">`, a Hunt row on `canvas.fvig`
  (`foe:…`). `vigTick()` runs once a frame after the HUD and redraws only the canvases of the open page that are
  scrolled into view, at 30 fps (12 with Lite), and nothing while no page is open, a board or delve is up, or the
  app is hidden. A new canvas draws at once, so a re-rendered page never flashes blank. The still layer (sky,
  backdrop, ground block) is cached per scene in `vigBG`; the node, station, Gruglin, spirit and effects are drawn
  each time from `time` (no particle state).
- **What a skill vignette shows:** `vigPick(sk)`: the node or recipe training, else the last one you trained there
  (`S.pick[skill]`, set by `trainNode`/`trainRecipe`), else the best one unlocked; never a hidden (Deepwood) node.
  Gathering: grove, quarry, pond (float, bite dip, the catch arcs to your feet) or meadow, with the node shaking
  on each swing and chips in its colour. Refining: the station on a workshop yard with a pile of the recipe's
  inputs and its own effect (smelter glow and smoke, sawdust, cookpot steam, tinker sparks; the output pops up
  near the end of each make). Summoning: the Circle with motes. Your Gruglin works only while that skill trains
  (else it waits: "Waiting: …"); the skill's spirit floats beside you once summoned. The caption has a progress
  ring and words.
- **Foe vignettes:** each foe paces and hops in its haunt (`HABITAT`: Gloom Hollow mud, brambles, rocks; Deepwood
  pines, dead tree, Elderroot, mist).
- **Spirits at work:** `vJob()` per spirit at its `VJOB` spot: Chopsy and Clonk chip (their tree and rock shake),
  Gloop fishes the well (line, float, a fish now and then), Mendle waters the garden, Pip throws junk off the
  junk pile, Brakka patrols with a lantern, Sparkwick hammers sparks at an anvil by the smelter, Fernwhisk fills a
  basket from the bushes. A job's haul (`jobPop`, from `update` in js/world.js) rises over that spirit.
- **Now training:** `nowChip()` draws a pill over your Gruglin (task icon in a progress ring, plus the name);
  tapping it opens that skill page (Hunt for a fight). The folded tray shows `#ntc` (`renderNow()`): the same ring
  as a CSS conic gradient, "Training: …" with the skill level, and ■ Stop; resting, it says so and opens the tray.
- **Calm** (`S.set.fx`): no node shake or foe hops, fewer chips and motes. **Lite:** 12 fps, no fireflies.
- **The village isn't drawn under a page:** `pageCovers()` (js/main.js) skips `hubRender` while a page sheet is as
  wide as the screen (phones); on wide screens the village still shows beside it.
- The village stays run down (a dusk tint, broken huts) apart from restored burrows. H3 rebuilds it.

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

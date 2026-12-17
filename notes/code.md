# Code layout

## Files and load order

`index.html` holds the markup and loads `css/style.css`, then these classic scripts in order:

| File | Owns |
| --- | --- |
| `js/core.js` | `VERSION`, `TEST`, `SAVEKEY`, helpers (`$`, `clamp`, `rnd`, `ri`, `esc`, `store`). |
| `js/data.js` | Content tables: `SKILLS`, `ITEMS`, `SLOTS`, `NODES`, `STATIONS`, `RECIPES`, `FOES`, `GRUBS`, `EMP`, `JOBS`, `RESTORE`, `REGIONS`, `STYLES`, the XP curve (`XPT`, `lvlOf`). |
| `js/world.js` | State `S` (`fresh()`), the hidden island simulation (`buildWorld`, `buildHub`, `buildDeep`, `OBJ`, `foes`), open tiles (`walk`, `nbrs`), the player `P` and tasks, stats (`maxHP`, `maxHit`, `pDef`), items and XP (`give`, `take`, `addXP`), island combat, actives, `update(dt)`, restore, summoning. |
| `js/render.js` | Canvas `#cv`: `resize`, tile colours (`TOP`), sprites (`drawGruglin`, `drawFoe`, `drawObj`), floaters, `tickFX`. The island renderer is gone (H4). |
| `js/ui.js` | Toasts, modals, sheets (`openSheet`, `renderSheet`), the click handler for every `data-act`, shop, bounties, the goal bar's Go, tips, `updateHUD`. |
| `js/hub.js` | The village hub (notes/ui.md "Village hub"): `PLACES`, `setRegion`, the train/hunt actions, the village drawing and input (`hubRender`, `hubTap`, `HIT`, `V`), the tray (`renderTray`), the pages (`HUB_SHEETS`: skill, Hunt, Map), `showHubNews`. |
| `js/guide.js` | The guide (PLAN_guide.md, notes/ui.md "Tips and goals"): the `GUIDE` step table, `guideStep`, the resolver `nextNeed` / `levelNeed` / `spiritGoal`, and `currentGoal` (guide first, then `chainGoal`). Loads after `js/hub.js`. |
| `js/vignette.js` | The living village (notes/ui.md "Village hub"): skill and foe vignettes (`vigTick`, `vigPick`, `drawVig`), spirits at work (`vJob`, `jobPop`), party spirits (`vParty`), the now-training chip and card (`nowChip`, `renderNow`). |
| `js/rebuild.js` | Rebuilding the village (notes/ui.md "Rebuilding"): `BUILDS` and their tiers, spirit homes (`HOME`, `homeOf`), the repair moment (`checkBuilds`), moving in (`moveInAt`), the building, upgrade and dust drawings, the drawn Map (`mapVig`, `mapGo`). |
| `js/board.js` | Every match-3 board (notes/board.md). |
| `js/delve.js` | Delves, the turn-based map (notes/delves.md): `D`, `delveGen`, `openDelve`, `delveAct`, `delveRender`, `delveAfterBoard`. Players reach it through the burrow door (D3); D4 adds the floor things, boons and spirit map powers. |
| `js/reward.js` | Rewards you can see (notes/ui.md "Rewards you can see"): `flyToBag` and the Bag badge (`bagBadgeSync`), `rollTo` / `rewardScan`, `rwXP`, the level-up moment (`levelMoment`, `levelPump`, `unlockList`), the cheer (`meHop`). Loads after `js/feel.js`. |
| `js/me.js` (with `css/me.css`) | The "Who are you?" card (notes/ui.md "Who are you? card"): `openMe`, `meCheck`, `meRoll`, `meAskPump`, the Settings -> You row (`meRowHTML`). Loads after `js/feel.js`. |
| `js/audio.js` | `unlockAudio`, `tone`, `sfx`, haptics (`buzz`) (notes/audio.md). |
| `js/music.js` | The chiptune sequencer and songs: `SONGS`, `musicEvents`, `musicSync`, `musicPlay`, `musicDuck`, `musicTap` (notes/audio.md). |
| `js/save.js` | `save`, `exportSave`, `migrate`, `loadSave`, `restoreTask`, `catchUp` (notes/saves.md). |
| `js/changelog.js` | `CHANGELOG`, the What's new list (notes/ui.md "Changelog"). |
| `js/main.js` | `frame` (the loop), `boot`, the `window.__G` test hooks, service worker registration. |

## Shared scope

The game was one IIFE. It is now classic scripts (no modules, no build) whose top-level `const`,
`let` and `function` declarations share the page's global lexical scope, so every file sees every
other file's names, as before.

- **Only `main.js` runs the game** (`boot()` at its end). Other files only declare things and add
  event listeners. A top-level statement must not call a function from a *later* file: function
  declarations hoist only within their own file.
- Top-level `let`/`const` names are not `window` properties. Tests reach state through `window.__G`.
- Don't name a top-level declaration after a locked `window` property (`top`, `location`,
  `document`, `window`): it is a SyntaxError that stops the whole file.

## Adding a file

Add its `<script>` tag in `index.html` at the right place in the order, add it to `FILES` in
`sw.js`, change `CACHE`, add it to the table above and to `tests/index.html` if the test page lists
files.

**Other pages on the site** (tests, `mockups/`) are never cached: `sw.js` saves only the game page
itself as `index.html`. Pages outside the game don't go in `FILES` and work online only.

# Testing

## Test page

`tests/index.html`, served with the game: open `http://localhost:8765/tests/` in the browser pane.
It loads the game in an iframe as `../index.html?test`, runs scripted checks through
`window.__G`, and prints `TEST OK` or each `FAILED` line. Pass means `TEST OK` and no `FAILED`.
It takes a few seconds. Run it after every change.

## Balance sim

`tests/sim.html` is a tool, not a test: open `http://localhost:8765/tests/sim.html` (options in its first line, such as
`?runs=40&combat=7,10,14`, `only=fights|runs`, `rows=boss`, `boss=4,4`, `aim=0.6`). In test mode (its own save key) it
plays real boards with the best-move bot (taking the best move 60% of the time, otherwise a random one, and spirits
when full) and whole delves with a map bot, then prints fight and run tables. Don't run it at the same time as the test
page: both use the test save key. The numbers it gave for D5 are in notes/delves.md "Balance (D5)".
`?only=hunt` plays Hunt battle boards against the guide's first Thornback (`foe=`, `lv=attack,strength,defense,vitality;…`
profiles, `tb=hp,atk` to try board numbers) with kits from bare to the full kit (Shiv, Buckler, food, Clonk and Gloop);
notes/board.md "First Thornback" has the numbers. A game tab on `?test` uses the same key, so close it first.

## Test mode

`?test` sets `TEST` in `js/core.js`: the save key becomes `grublin-save-test` (notes/saves.md), and
the service worker is not registered. The test page clears that key before it starts, so every run
begins from a fresh game. Test mode also skips screen transitions (`body.notrans`, notes/ui.md "Screen transitions"),
unless the URL has `?trans`; the G6 checks turn them back on. Nothing else in the game changes.

The game saves on `pagehide`: to load a prepared save, unload the iframe (`about:blank`) first,
then write the save, then load the game again.

## Hidden pane

When the browser pane is hidden, `requestAnimationFrame` pauses, so the game's own loop stops.
The tests never wait on frames: they step boards by hand with `__G.boardStep(1/60)` and set `B.L`
(the board layout `boardRender` normally sets) when it is missing, so flights launch.

## Checks

- An invalid swap costs no move; a valid swap does.
- A battle against `mudslug` and against `thornback` can be won (best-move bot, strong stats).
- A Focus board ends after 20 moves.
- Nothing stays in `B.pend` after flights land.
- Each special combo clears the right cells and says its word; line blasts pop cells in travel
  order; Bomb+Bomb fires its aftershock; Prism storms turn the whole colour first.
- Gruglin Rush appears only at 3 stars, locks input, spends every move left and adds haul.
- A battle knockout plays slow motion and a topple before the result box opens.
- The score shown in the board HUD matches `B.score`.
- Weaknesses: Spark ×4 and Water ×½ against Mudslug, Water ×2 and Stone ×½ against Thornback,
  half Moss healing against Bramblewolf.
- The intent dial shows `B.until` and winds up at 1; chips show the trick (Root Slam before Old
  Gnarl's 4th blow) and ▲/▼ shape icons.
- A foe hit slashes and flashes; a blocked one clangs. Calm: no edge flash, shorter flights,
  `body.calm`; the default follows `prefers-reduced-motion`.
- A full spirit shows TAP and a shape badge; its ability flies with a hit-stop.
- Two adjacent specials give the one-time combo tip.
- Delves: 1,000 seeds connect the start to the stairs; no monster starts next to you and every
  kind turns up; the same seed and moves give the same turns; each kind moves by its rule; walking
  stops when a monster comes into view; a bump (yours or theirs) opens the battle board and a win
  clears the monster; a far monster's card shows; the stairs lead to the next floor.
- Delves D2: Ambush (asleep, groggy, from behind), Even and Jumped set the dial (+2 / 0 / −1);
  ordinary monsters get a 6-move skirmish and the guard a full board; a skirmish that runs out
  keeps the monster's HP and dial and it jumps you next (stepping away is safe); HP and charge
  carry between fights, block resets, the HUD bar shows it; fainting ends the delve; an Ambush
  takes fewer hits in a skirmish than Even.
- Delves D3: delves stay hidden until unlocked (no door, tap spot, name, Map pin or page text, changelog
  included, with Thornback beaten but one spirit); the door opens with two spirits as a moment (held under a
  page, banner, the view swings, a jump with Calm), its page opens, the Map lists it; migrate v3/v4 to v5 never
  marks the door; the stairs bank the haul and ask deeper or home (input locked meanwhile), floors 1–3 then the
  boss floor; 300 generated boss floors have the boss beside a reachable hoard; the hoard is sealed until the
  boss (full board, the Elder) falls, and claiming it ends the delve with the hoard and first-clear bonus; fight
  loot waits in the haul; fainting keeps the bank and loses only the floor's haul; the lantern burns per turn
  (not on walls) and the dark stirs at 0; the run is saved every turn and resuming gives the same turns; step
  out and carry on from the door; reloading the game mid-floor resumes on the same turn; island tips wait while
  the delve map is up.
- Delves D4: every thing, trap, boon, spirit power and delve item has a symbol or shape icon; over 500 seeds × 4
  floors the start reaches the stairs or hoard with every obstacle shut and guards in the way, everything outside a
  nook is reachable, nook chests are reachable once opened, nothing sits on the start, stairs or a wall, and no trap
  or shrine is on the boss floor (it logs how many nooks, shortcuts and guarded chests it saw); things are the same
  for a seed; a chest's loot goes to the haul and a faint drops it; a chest guard is a skirmish; monsters never
  step on a chest; a spring heals once and waits at full HP; a shrine offers 3 boons with tile icons, "Not now"
  keeps it, the pick lasts to the next floor, and Bedrock / Tidewell change the board; root, alarm and pit traps;
  a trap beside you gets spotted and walking goes around it; bramble, pools and caches need their skill (no turn
  spent when too low); all eight spirit powers, once a floor, refreshed on the next floor; used things, boons and
  powers survive a save and resume, a v5 run migrates and resumes; Burrowglass gear and the delve changelog lines
  stay hidden until the door opens, and each piece adds 10 steps of light.
- Delves D5: every delve sound exists, has a buzz and is silent when muted; steps, bumps, chests, springs, root and
  alarm traps, the stairs, the low lantern and the dark each make their sound; a chest pops its symbol the first time it
  is seen (once); the boss's horn plays once when it first comes into view; Calm keeps the map still (no shake, step
  dust or lantern flicker) and Lite drops the dust; the first delve (no runs yet) is the hand-made tutorial floor (only
  Mudslugs, a chest, a spring, a level-1 bramble, no traps, reachable stairs) with coach notes in the card under the map
  that are saved and resumed, floor 2 after it is a normal floor and a second delve is not a tutorial; the D5 balance
  numbers (no Grubcrab before floor 3 over 300 seeds, never the stairs guard, 60% HP, the boss's HP and attack, the
  70-step lantern, skill walls 6/10/14); a v6 run migrates to v7 and resumes.
- Music (M1): nothing is armed or plays before the first tap (checked first; an untrusted tap doesn't count); the
  village theme parses (8 eighths a bar), lasts 60 to 90 s, uses all four voices, varies on odd loops, and the pump
  schedules only a little ahead, loops round and plays fewer notes with Lite; Music On/Off and the volume slider save,
  and an old save gets the defaults; with Music off a tap plays nothing, with it on the village theme plays, effects
  duck it, a hidden tab stops the scheduler and showing it starts it again. Volume is 0 during the check.
- Settings → What's new lists the current version first.
- `sw.js` `FILES` holds every script, stylesheet, icon and the manifest the page loads.
- `sw.js`'s own fetch handler, run against fake caches: opening another page on the site (a mockup,
  the tests) never replaces the game in the offline cache.
- An old (v1, pre-migrate) save object migrates, and loads in the game with its progress kept, on the hub, with
  the new-hub note.
- A v1.5 island save (in the Deepwood, chopping an Elderroot, a restored burrow) loads into the hub with its task,
  away gains and the Deepwood found; the restored burrow is in the village.
- Hub: the village is the main screen (13 tray chips, the five-button bar, tappable huts; the smelter hut opens
  Smelting); nothing hidden shows on a new save (no Deepwood nodes, foes or recipes, no delves) on any page;
  Train on a skill page starts the task with no walking and gives logs, Stop stops it, Train on a recipe smelts;
  🎲 Focus opens the Focus and workshop boards; Hunt's Battle opens a battle and Auto (once beaten) hunts and wins;
  the Map clears the Rootway, then the Deepwood shows on the Map and in Hunt and its nodes train in the hidden
  region; no tip or goal says to walk or tap the tree.
- Living village (H2): every skill page has a vignette that draws something and moves while training, on the
  node being trained, never a Deepwood node before it's found, and keeps the node you last picked; every Hunt row
  has a foe vignette that draws; nothing draws with no page open or under a board, and a scrolled-away foe
  vignette doesn't draw; a full-width page counts as covering the village; 1 to 8 summoned spirits all show (Brakka
  mid-patrol too) and a job's haul pops up; the chip over your Gruglin opens Woodcutting, the folded tray card
  shows the task, its ring and Stop, and Resting opens the tray.
- Rebuilding (H3): a new save has every building as rubble, no repair moment, no names on rubble (pins, plaques or
  the Map), no camp before the Rootway, and a spirit with no home drifts (its page says so); Woodcutting 5
  rebuilds the lean-to with a banner, dust and Chopsy moving in, 19 doesn't upgrade it and 20 does; the smelter, the Watch Burrow
  (Brakka moves in) and the camp follow their progress; the Map lists what was rebuilt, draws once and doesn't
  redraw, pins no unfound place, and a pin flashes its card; the three shop upgrades show only once bought; a
  zoomed-in view draws only the buildings on screen; Calm and Lite draw the dust; a v3 save migrates to v4 with its
  buildings standing and replays no moments.
- Polish (H4): the swept island code is gone (`astar`, `travel`, `render`, `buildGround`, island companions,
  particles, the old station, skills and foe sheets) and what the hub and delves need is still there; training still
  runs; a repair plays `repair` and an upgrade `upgrade`; tiers are 0 below 5, 1 from 5 to 19, 2 from 20, and a
  v1.8 upgrade at 15 never goes back down; the move-in path starts at the Circle, ends at home and bends away
  from the straight line, with no hops under Calm; Chopsy travels while moving in and arrives; party spirits draw
  while you work (Full and Calm); the Lean-to, Quarry Shack, Camp, Well, Garden and ore cart draw at every tier.
- After H4 (`hub+`): the nine skills have nine different scenes that all draw; broken, rebuilt and upgraded look
  different outdoors (grove) and indoors (forge); the Deepwood grove differs from the home grove; the live touches
  draw nothing with Lite. The Map zooms about the given point, stays inside the map at any zoom or pan, sets
  `touch-action` to pan-y at full size and none zoomed in, every pin on screen is tappable at x1 and x2.5, a double
  tap zooms in and at full zoom back out (Calm), the still map doesn't redraw each frame, and zooming in shows no
  Deepwood pin before it's found.
- G7 (screen sizes): the test iframe is resized to 375x812, 466x590, 466x678 and 280x653. At each size the body
  classes match (`short`, `wide`, `narrow`); the hub (tray open and folded), a skill page, the Bag, a battle and a delve
  have nothing wider than its box or past the screen's sides; the folded tray leaves the village 55% or more of the
  height; on short screens the open tray is at most 110 px of chips and a tip is one line above it, not over it; delve
  tiles are 44 px or more and your Gruglin is in view; `dEdge` marks an off-view monster at the edge and nothing in
  view. Each size logs its village share and delve tile size.
- G2 (rewards): a `give()` on the hub starts one flight, a gain inside 250 ms merges into it ("+3"), the badge counts
  only on landing and clears when the Bag opens; quiet gains, Calm and gains under a board start no flight but still
  count. Catch-up (30 min with a task) fires no flight and no level moment. A level-up queues one moment (two levels
  show the top one), A when it unlocks (rays, confetti, the unlock named) and B otherwise; a tap carries on; Calm has
  no rays or confetti; under a board it waits for `bClose`. No level 2-99 card of any skill names a hidden Deepwood
  node. `rollTo` builds an odometer (commas kept; Calm just sets), the level card XP rolls and its bar eases and shines,
  the tray chip glows. At 466x590 and 390x844 the settled level-up and the ribbon stay on screen and a flight ends on
  the Bag. `rwReset()` in the test page clears flights, moments and the badge between checks.
- Character C2 (the "Who are you?" card): Begin on a new game opens the card (no Keep as is, no way to skip) with a
  usable random name and sets `meAsk` 2; 300 rolls never give a spirit's name or a rank title; names are cleaned and
  cut to 14, and a taken, letter-less or empty name greys out That's me! without saying whose name it is; Girl
  defaults to Braids and Boy to Bushy brow; the chosen skin has a dot; That's me! saves `S.me`. Settings -> You shows
  the name and look and opens the card with Back (which changes nothing); a tap on your Gruglin in the village opens
  it without stopping the task. A v7 save with a task boots to While you were away first, then the card with Keep
  as is on today's look; Keep as is leaves the look as it was, and the next load shows no card.
- G5 light: light pools appear only on buildings whose tier reaches `BUILDS[].light.min` (none in the ruins, none
  on the Lean-to before its upgrade); the Circle and the lantern light their spots. Lite never redraws the light
  layer but still grades; Calm never redraws a still layer; full redraws every third frame. The hub's median frame
  time over 60 frames (every building up) is logged as `hubDraws` (fails only over 12 ms: the pane is noisy; the aim
  is about 4 ms). Skill vignettes take the grade and the soft shadow sprite.
- The guide's reveals (PLAN_guide.md phase 2): right after boot, a new game has no Hunt button or combat level, a tray
  of Woodcutting only and an intro with no fights; then the test save sets `S.guide.done` (like an old save), so
  every other check sees everything. Near the end, a fresh save walks every guide step and at each one compares the
  tray with the skills the step table has reached, and scans the goal, every tip that can show then, the Cookpot,
  Map, Hunt (its foes in order), the Play sheet, 40 new bounties and the changelog for a hidden skill, an unknown
  foe or (before the reveal) Gloom Hollow, fight, hunt, battle, foe or combat. It also checks the village (no plaque,
  pin or tap label for a hidden skill's station; every hidden tap says Not yet and opens nothing), every shown skill
  page and the Gruglins sheet, which must not name an item only hidden skills or unknown foes give, or (before the
  reveal) fighting gear. A new skill gets a NEW tag that
  opening it clears; Hunt joins the bar the same way. Guide off (after its confirm) and an old save show
  everything. The bar and tray fit with 4 and 5 buttons at 466x590 and 280x653.
- The guide's payoff (phase 4, "guide payoff:"): the reveal plays once after co1 (banner, squelch, swing toward the
  garden Mudslug, Clonk after the banner; waits while a page is open; Calm gets no swing) and never for an old save,
  Guide off or a save loaded with Hunt shown; the garden Mudslug and its goal pin; Grubroot Hash's numbers, icon and
  hiding until Cooking; the gather-for-a-run goal; the Gloop swap goal; eating on Hunt boards; and a sim check of 24
  first-Thornback boards each way (attack 3, vitality 2): bare ≤ 40%, full kit ≥ 60%, at least 35 points apart.
- No script errors, and the player's save key is never written.

## Adding a check

Add a `check('name', () => {...})` block in `tests/index.html`. Use `__G` hooks; add a hook to
`window.__G` in `js/main.js` if one is missing (mark it as a test hook). A bug fix comes with a
check that would have caught it.

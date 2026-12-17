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
is marked `on`: a border and a ▲ notch, not just colour). The old `station`, `skills` and `foe` sheets are gone (H4). Buttons carry
`data-act` and are handled in the one document click handler in `js/ui.js`. Sheets re-render on
`dirtyUI` (not Settings, so text fields keep their content).

## Settings

Sound effects, Music (On / Off and a volume slider, `#mvol`, with its percent in text: notes/audio.md), tips, vibration, board speed, board effects (Full / Calm, notes/board.md), install help, graphics (Lite), preview frame (phone frames for
testing on a computer), camera zoom, What's new, move your save, start over, and Guide (On / Off, one way: notes "Tips and goals"). Values live in `S.set` (the guide in `S.guide`).

## Changelog

Settings → "What's new" opens the `changelog` sheet, built from `CHANGELOG` in `js/changelog.js`
(newest first: version, date, short player-facing lines). Add an entry with every version bump.
No spoilers: lines never name foes, areas or mechanics a new player hasn't unlocked. A line can be
`{t, delve:1}`: it shows only once the delve door is open (`delveOpen()`), and an entry's `td` replaces its title
then (v1.11 on), so delve news reaches only players who have found the door.

## Tips and goals

`TIPS` holds first-time tips, queued with `tip(id)` and shown by `pumpTips()` (board tips wait for
a board). The first tip is `hub` (the old `move` tip is retired). `currentGoal()` (`js/guide.js`, PLAN_guide.md) is the goal shown in
`#goal`: `{t, go, node|rec|foe|spirit, ui}`. `go` is where Go leads (`{sk}` a skill page, `{sheet}`, `{burrow}`, `{ui}` a
button Go presses); the row named by node/rec/foe/spirit gets a dashed gold outline and a 🎯 Goal tag on its page; `ui`
pulses a button.

- **Order:** an aside first (Shinies to spend, Focus while working), then the guide step (`GUIDE`, `guideStep()`;
  `S.guide.step` only moves forward, and `S.guide.done` ends it), then `chainGoal()`: the old chain, for saves from
  before the guide (choice F1) and after it (Rootway, Old Gnarl, the next spirit).
- **The resolver:** every goal that needs items or a level goes through `nextNeed(item, qty)` / `levelNeed(skill, L)` /
  `spiritGoal(id)`. They walk back through recipes (a missing input for one batch: fetch the whole amount), nodes,
  foe drops and levels (the best unlocked node, or the best recipe you have inputs for, else the cheapest recipe's
  inputs) to the first thing you can do now. So Go never opens a page where the goal row's button is locked or
  disabled. Texts are short (aim ≤ 48 characters) with progress as ` · 6/10`.
- **Steps are data:** `done` is `{got}`, `{lv}`, `{own}`, `{seen}`, `{beaten}` or `{spirit}`, and `skip()` passes a
  step that can't apply. Tests grant each kind and walk a fresh save to the end; `line`/`who` wait for phase 3.
- **Reveals (phase 2, v1.24, `js/guide.js`).** While the guide runs, the player sees only what it has brought in:
  - `skillShown(k)`: a step's `sk` shows from that step on; the Combat group with the first win (h1); a skill with XP or in
    `S.guide.intro` always shows (safety net, so nothing used is ever taken away). The tray drops hidden chips and
    empty groups.
  - `huntShown()`: the Hunt button (`#huntBtn`, hidden with `#cmb`) and fight wording come after the pantry step (co1);
    a win or combat XP also counts. Before the first win the Hunt card shows only Max HP and Max hit (no combat skills).
  - `foeShown(k)` reads `FOES[k].show` (D4): Mudslug at the reveal, Thornback once Gloop is called, Grubcrab once a
    Thornback is beaten. `knownFoes()` (Play, bounties), Hunt, Map chips and `nextNeed` all filter by it.
  - Map: node chips of shown skills only; `hubSpots()` names the known spots in the Hollowburrow line and on the drawn
    map (Gloom Hollow with the reveal). Bounties and the Play sheet's board lists skip hidden skills; the shop hides
    Battle Brew until the reveal.
  - Texts with a quiet twin before the reveal (D3): `stationD` (Cookpot), `actD` / `empD` (Clonk's Rock Toss),
    `TIPS_Q` (gearboard, through `meTip`). The intro modal and the `gather` tip no longer mention fights or skills.
  - `guideHides(text)` names the first hidden word in a text (hidden skills except Summongineering, the game's name;
    unknown foes; before the reveal Gloom Hollow, fight, hunt, battle, foe, combat). The changelog drops lines it
    flags and skips entries left empty ("Updates" for a flagged title).
  - **NEW tags:** `guideSync()` (every tray render and HUD tick) records newly shown skills in `S.guide.intro`; one that
    arrives this session (or the first skill of a brand-new game) goes in `NEWSK`: its chip gets `.isnew`, a NEW text
    tag with a notched corner and a `popin`, and the folded tray handle says "· NEW". The Hunt button gets the same
    tag at the reveal. Opening the skill (or Hunt, which clears the combat chips too) removes it.
  - `guideOff()` (guide done, Settings -> Guide off, or a save from before the guide) shows everything as before.
    Settings -> Guide Off asks "Show every skill now?" and is one way (`guideTurnOff`).
  - **The village:** a station, tree, rock, well or garden of a hidden skill keeps its drawing but loses its pin,
    plaque and tap label (`hubLab`); its tap becomes `{notyet}` in `hubRender`'s `hit()`: the rubble thud and pebbles
    plus the toast "Not yet. Follow your goal." (no skill named). The Circle, cart, Bounty Board and Rootway stay.
  - **Hidden items** (`guideItemSet` / `guideItemHidden`): what only hidden skills' nodes give, unknown foes' drops,
    gear for a hidden gathering skill, fighting gear before the reveal, and anything made from those or at a hidden
    skill's station. `recHidden` (= `recHiddenBase`, the Deepwood and delve rule, plus `guideRecHidden`) drops recipes
    that make or use one, so skill pages, "Next unlock", bounties, the Play sheet and level-up notes skip them. The
    resolver's `recipeFor` uses `recHiddenBase`, and `levelNeed` falls back to it when the guide leaves no recipe.
  - **Spirit cards:** `spiritHinted(g)` (a hidden cost item, or a hidden word in its texts) shows the Summoning page's
    next spirit as a silhouette with "Not yet. Follow your goal." Called spirits show as before.
  - The reveal *moment* (banner, sound, view swing) is phase 4 (below).
- **Voices and pointers (phase 3, v1.25, the end of `js/guide.js`):**
  - **Voices** (choice C1): a step's `who`/`line` (text, or `n=>text` when it says your name; `n` is `''` with no name)
    shows as tip `v_<step>` through the one queue: `tip()` accepts it (`voiceStep`), `pumpTips` shows `voiceTip(id)`
    (speaker, line) with `#tip.voice`: the Circle's drawn icon or the spirit's portrait in `#tipI`, "says" after the name,
    the line in italics, and the Circle's `hhum` or the spirit's `hchime` in place of the tip sound. A voice waits for a
    level-up and for the banner, and like every tip for a card, a board or the delve map. Tips off quiets voices (the
    goal bar stays). The Circle speaks w1 to s2, Chopsy m1 to s4, Clonk fi1, co1 and s5, Gloop g1 and s6. Lines are at
    most 110 characters with a 14-letter name and name nothing hidden at their step (tested).
  - **Intro:** `guideVoicePump()` (from `updateHUD`, only after Begin and with the guide on) plays each step once
    (`S.guide.said`): a step with a skill gets the banner "New skill" with the skill and the `tip` sound, then its voice.
    It waits for a board, a delve, a card, a level-up or another banner (a rebuild's), so they never pile up.
  - **Goal pin:** `vGoalPin` (end of `hubRender`, screen space): a parchment pin with an ink edge and target rings that
    bobs (still in Calm), over the HIT spot the goal's Go leads to (`goalSpot`: the goal's node, else the station or
    building with that skill, else any spot of it; burrows; cart, Bounty Board or Rootway for those sheets). Rubble has
    no skill spot, so it points at the open-air station. It stays in the band from `pinTopY` (under `#goal`, set in
    `vLayout`) to the tray; off that band it sits at the edge and its point turns toward the spot. Its tap (`act.goal`)
    runs Go at once. Hidden while you work on the goal (`goalWorking`). `GPIN` holds where it was drawn (tests).
  - **What now:** resting with a goal, the action bar says "Resting · What now? ›" (`#action.what`: dotted underline and
    the chevron); a tap anywhere on it (the narrow ring too) runs Go (`goalGo()`, shared by the goal bar, the pin and the
    away box). The folded tray's Resting card still opens the tray.
  - **Stopped task:** a refining task that runs out (also offline) sets `STOPG` (its recipe; any new task clears it);
    while resting, the goal is the missing input through the resolver ("Chop Twiglogs for Twig Planks").
  - **Away summary:** ends with "Next: goal" plus "Collect and go ›" (`awayGo`), and a plain Collect.
  - **Faint recovery:** `faint()` (an idle fight) and `bLose()` (a battle board, not a delve) call `faintRecover(foe)`,
    which picks one step for `S.faint`: fewer than 3 food → "Cook 3 Roast Mudfish before you head back" (the best food
    you can cook; through the resolver when inputs are short); else a weapon, shield or body piece you can make that
    beats what you wear (never one whose path is a hunt); else Guard style (Go opens Hunt and pulses the Guard button);
    else "Warm up on Mudslugs first" (the highest beaten easier foe); else 3 more food. `faintGoal()` comes first in
    `currentGoal` for 3 minutes or until the step is done. The `faint` tip is unchanged.
- **The payoff (phase 4, v1.26, the end of `js/guide.js`):**
  - **The reveal moment:** when Hunt first shows for a guided player in this session (`guideSync` sets `S.guide.rv=1`;
    a save loaded with Hunt already shown, an old save or Guide off never gets it), `revealPump()` (from `updateHUD`)
    waits for the village (no page, board, delve, card, level-up, banner or repair moment due) and plays it once
    (`rv=2`): the view swings to the Moss Garden (`GSLUG`, placed between the banner and the voice note), the
    `squelch` sound and the banner "Something is nibbling the Moss Garden!" / "A Mudslug: slow, soft and very hungry.",
    then Clonk's voice `v_reveal` ("Hmm-hmm… a Mudslug, munching the moss in the garden. Slow and soft. Get ready, and
    we'll shoo it!"; `voiceStep` knows it). Calm: no swing, just the banner and the sound.
  - **The garden Mudslug:** from the moment until the first Mudslug win (`gardenSlug()`), a Mudslug nibbles by the Moss
    Garden in the village (`hubRender`, 1.3x, a little bob; still in Calm). Its tap (`act.slug`) squelches and opens
    Hunt, and a Mudslug goal's pin points at it (`goalSpot`). The Hunt page's Mudslug row says "A garden pest: slow,
    soft and easy to shoo." until it is beaten.
  - **The Hash step (co2)** works now that Grubroot Hash exists (Cooking 5; data.js).
  - **Gathering for a level:** `levelNeed` for a refining skill, while you gather an input of the recipe it would send
    you to, keeps the goal on gathering until there is enough for a run (up to 10 batches, never past the level), so
    the goal no longer flips to the recipe after each catch.
  - **Runs at any depth (v1.27):** `keepRun(r, n)` (used by `nextNeed`, `levelNeed` and a level step with a `rec`):
    while the current task is a step of r's chain (`onTask`: mining its ore, smelting its bars), the goal stays on that
    step until there is enough for n batches of r (`runN`: batches to the level, up to 10). Idle, the goal is the
    first thing you can do now. `levelNeed` with nothing makeable fetches inputs for a run, not one batch. `stopGoal`
    gives nothing when the stopped recipe's output can go straight into a makeable recipe (the chain moves on).
    Tinkering 1 to 6 on a fresh save: 96 goal flips before, 13 after (test "guide runs", cap 16).
  - **Bring Gloop:** at the first Thornback (h3), if Gloop is called but not in a full party, the goal is "Bring Gloop:
    swap him into your party" (`swap:'gloop'`, Go opens Gruglins). His card there gets the goal outline and a "Swap in
    for Chopsy" button (Chopsy if in the party, else the first slot; `data-b`), and the toast says who goes to work.

No tip or goal may say walk or tap the tree (a test checks).

v1.13.2 tips: `rebuild` (2.6 s after a loud repair moment in `checkBuilds`, so it follows the banner; says level 5
rebuilds, level 20 upgrades, spirits move in; the `level` tip also says level 5 rebuilds), `delve` (opening the door
page, `openSheet('delve')`: what a delve is for, the bank-at-the-stairs rule, stepping out), `glass` (`glassTip()` in
`js/world.js`, on gaining Burrowglass or a Tinkering level, once a Burrowglass recipe is unhidden, levelled for and
its Burrowglass is in the bag). Delve floors have their own notes under the map (notes/delves.md "Delve notes"),
stored in `S.tips` as `dc_<key>`, so the Tips setting and Replay all tips cover them too.

## Tactile kit

PLAN_polish.md G1, `js/feel.js` (loaded after `js/audio.js`), styles at the end of `css/style.css`.
- **Press look.** One capture-phase pointer handler puts `.press` on any `button` on `pointerdown` and takes it off on
  `pointerup` / `pointercancel` / a 10 px move / window blur. Actions stay on `click`, so nothing fires twice. The
  button families (`.btn`, `.seg button`, `#menu button`, `.skc`, `.iconbtn`, `#aFocus`, `#aStop`, `#goalGo`,
  `#trayH`, `#shClose`, `.dpw`, `.waitb`, `.act`, `#ntc .nowtr`) share a lit top edge and a hard lip (`--lip`,
  `--lit`; one shadow, no blur, listed in a `:where()` so their own rules still win). Pressed: down 3 px, squashed
  (.93/.90), lip gone; release springs back (`cubic-bezier(.3,1.6,.5,1)`). Calm: no transform, the button darkens
  and loses its lip. `#trayH` keeps its `translateX(-50%)` while pressed.
- **Sound.** `uiTap()` (a 25 ms triangle tick plus `buzz('tap')`, 6 ms) on every press; a `.seg` button plays
  `uiClack()`; a disabled button plays `uiNo()` and shakes (a brightness blink in Calm). Buttons inside `#shBody` or
  `#mBox` tick on release instead, so scrolling a list stays quiet. `sfx('tap')` calls `uiTap()` only if no press
  ticked in the last 150 ms (canvas taps such as `hubAct` still tick). Buzz goes through `buzz()`, so Settings →
  Vibration gates it.
- **Calm.** `feelSyncCalm()` keeps `body.calm` in step with `S.set.fx` on every press and click (boards also set it).
- **Number pops.** `numPop(x, y, text, kind)` (client coordinates; kinds `gain`, `xp`, `hurt`, `heal`) and
  `numPopAt(el, text, kind)`: overshoot to 1.35x, settle, rise and fade (Calm: a fade), size grows with the number,
  thick dark stroke, at most 12 at once. Eating in the Bag pops `+N HP`. The village `floater()`s are drawn by
  `drawFloat()` in the same style.
- **Motion.** Toasts spring in (`tspring`), `#modal` fades in and its box (and `#bresult .box`) scales from .92
  (`mpop`); Calm fades only. `.seg button.on` shows a ● as well as its colour.
- **Pinned-note tip.** `#tip` is a parchment note at the right edge of the screen, with a brass pin at its top
  centre. It drops in at its own spot (`pindrop`, opaque within a quarter of the drop; Calm: a short fade).
  `feelTipShown()` (from `pumpTips`) marks a tip `long` when its text runs past three lines: it shows "▾ tap for more"
  in place of "Turn off tips", and a tap on the note toggles `open` (the full text and "Turn off tips"). A short tip
  shows "Turn off tips" at once. Tips were already queued one at a time (`tipQ`).

## Rewards you can see (G2)

PLAN_polish.md G2, `js/reward.js` (loaded after `js/feel.js`), styles at the end of `css/style.css`. All cosmetic:
`give()` and `addXP()` apply gains as before, then call the helpers. Nothing runs while `OFF` (catch-up after time away
shows only its summary card).
- **Items fly to the Bag.** `give()` calls `flyToBag(id, n, quiet)`. A flight starts from an open skill page's
  vignette, or from your Gruglin in the village (`VME_S`, set in `hubRender`); other sheets, boards, delves, a modal,
  quiet gains and Calm start no flight and count at once. It arcs, spins and shrinks (Web Animations, a timer as a
  fallback), then the Bag squashes and plays `bag`. At most one launch per 250 ms and 6 in the air; a gain inside the
  gap merges into the last flight ("+3"). `flyFlush()` lands them all (tests).
- **Bag badge.** `.bdg` on the Bag button: the number of items that came in since you last opened the Bag
  (`bagNewN`, "99+" cap), plus a ★ when something new is inside (`newBag`). Replaces the colour dot. `bagBadgeSync()`
  runs from `updateHUD` and also sets the button's aria-label.
- **Counters roll.** `rollTo(el, to, from)` builds an odometer (one digit column per place, commas kept); Calm sets
  the number with a brightness blink. `rewardScan(root)` runs after `renderSheet`, `renderTray` and when a board
  result shows: each `[data-roll=key]` rolls from the last value shown under that key (`data-from` overrides: the
  board haul rolls up from 0), each `[data-xpb=key]` bar eases from its last width with a shine (`xpgo`, `shine`),
  and a tray chip that just gained glows. Marked today: Bag counts, the level card's level and XP, tray XP bars, the
  board result haul.
- **XP pops.** `rwXP(sk, amt)` from `addXP`: the chip glows; an open page of that skill pops "+18 xp" (`numPop`
  kind `xp`) over its level card, at most every 350 ms.
- **Level-up moment** (Andy's pick: A when something unlocks, B otherwise). `addXP` calls `levelMoment(sk, from, to)`
  in place of the old banner; several levels of one skill merge into one moment showing the top level and every
  unlock. `levelPump()` (from `updateHUD`) plays one at a time, never under a board, a delve, a modal or a banner.
  - **A** (`#lvup`): the screen dims, rays turn, a ring bursts, the number stamps in, confetti in the skill's shapes
    (splinters, chips, drops, leaves, stars), and a parchment card lists the unlocks with their icons (spirits show
    their portrait; up to 3, then "and N more"). Tap to carry on; it closes itself after 3 s. Calm: fades only, no
    rays, ring or confetti. Lite halves the confetti. On short screens the number is smaller.
  - **B** (`#lvrib`): a wooden ribbon drops in under the top bar with the skill icon, its name and the number;
    2.4 s, tap to dismiss. Calm: a fade.
  - Both bump the level card if that skill's page is open, and your Gruglin hops twice in the village (`meHop`,
    none in Calm). Unlocks come from `unlockList()`, the same filter as `unlocksAt()` (which now maps it), so hidden
    Deepwood things never show.

## A hub that reacts (G3)

PLAN_polish.md G3, the G3 block in `js/hub.js` (after `let HIT`), plus `vBuilding` (`js/rebuild.js`), `vJob` and
`vParty` (`js/vignette.js`), the `wave` pose in `drawGruglin` (`js/render.js`) and the `h*` sounds in `js/audio.js`.
- **Tap, then the page.** `hubTap` finds the nearest `HIT` as before, then `hubReact(hit)` reacts at once and returns
  `true` when a page should wait: `hubPend` opens after `HUB_DELAY` (0.3 s; 0.1 s in Calm) through `hubFlush()`, or at
  once on a second tap anywhere on the village. Lucky Finds and the now-training chip (`act.chip`) open at once, as
  before. `hubFlush()` gives way to a board, a delve or a sheet that opened meanwhile. Tests call it to skip the wait.
- **Hit spots hold still.** `HIT` is built from the unsquashed positions (`hit()` also keeps the world spot, `wx`/`wy`,
  for the effects), so a bounce never moves where you tap.
- **Buildings** (`act.bid`; also the Circle and the cart, board and Rootway signs): `HTAP[id] = time`; `hubSq(id)`
  gives the squash (0.86 tall, 1.12 wide, a damped spring for 0.55 s) in `HSQ`, which `vBuilding` applies about the
  base. A wood `htock` and dust (the Well: `hstone` and a ripple; the Circle: `hhum` and sparkles), a 12 ms buzz, and
  a parchment name tag (`HTAG`, screen space, 1.4 s, shown at any zoom). The tag uses the same names the plaques
  use (`hubLab`); something not yet rebuilt gets `hthud` and pebbles instead, with no squash and no tag.
- **Rubble** (`act.rubble`): `hthud` and a pebble tumble, "Just rubble, for now.", no page and never a name.
- **Your Gruglin** (`act.me`): the G2 cheer hop (`meCheerT`, `meHop`) and a heart (`hubHeart`); a second tap while
  the card waits sets `meWaveT` (the `wave` pose) and opens it at once.
- **Spirits** (`act.sp`): `SPT[q] = time`. `spTw` flips them on the x axis for 0.7 s, `spRing` draws a sparkle ring,
  `spLook` stops a working spirit for 1.4 s to face you, and `hchime` plays a three-note chime picked from its name.
- **Scenery with no page** (the forest ring, village bushes and pines): `hubDecorTap` (only on a tap, no per-frame
  hit spots) sets `HDEC`; the tree shakes (drawObj's `shake`) and drops leaves. Village trees with a page shake too.
- **Idle life** (`hubIdle`, once a frame): every 8 to 18 s a shutter opens for 3 s on a lit hut on screen
  (`HSHUT`, `vShut` read by `vHut`'s new shuttered window); when the village is drawn again after 1.5 s or more away
  (a page, a board, a delve, a hidden tab) one spirit waves (`HWAVE`).
- **Effects** come from one pooled layer, `HPP` (36 particles: dust, leaf, pebble, ripple, sparkle), drawn after the
  village in world space. Lite makes fewer.
- **Calm** turns off the squash, twirls, particles, looking, waves and the shutter; the sound, the heart, the tag
  (a fade) and the page stay.
- **Speed:** transforms and pooled state only; nothing new is allocated per frame (strings, arrays or objects).

## Drawn icons and wooden panels (G4a)

PLAN_polish.md G4, first half (G4b, board tiles, the wooden tray and tags, comes next). `js/icons.js`, loaded after `data.js`.

- **One icon sheet, drawn by us.** `ICON[id](g,l)` draws in a 32-unit box: ink outline `ICO_LW` (Andy's B, chunky), warm
  fills, light top left and shade bottom right (`icoMat`). Keys: every `ITEMS` id, every `SKILLS` id, and the bar keys
  `bag gruglins hunt map play` (`ICO_BAR`, with their emoji fallbacks).
- **Backing:** a round wooden token (Andy's B) unless `{bare:1}` (class `bare` on the HTML form). The alpha-mask test
  uses bare icons, since every token has the same round outline.
- **Silhouettes, not colours:** each item has its own shape. Families that share a shape carry a stamped badge at the
  bottom right: copper round, iron square, moonsilver crescent, burrowglass diamond, chitin a point, wisp a four-point star
  (hatchets, picks, rods, gloves). Logs and planks differ by twig, moss, glow spores, roots or notched ends; bars by
  stack and stamp. The closest pair (copper and iron pick) differs by 33 px at 40 px; the test needs 24.
- **Canvas:** `drawIcon(g,id,x,y,s,o)`. **HTML:** `icoHTML(id,s,cls)` writes `<i class="ico" data-i data-s>` with the
  emoji inside as the fallback and the text form (textContent is unchanged). A `MutationObserver` on `body` fills each
  new one (`icoFill`) from `icoURL(id,s)`, a PNG dataURL cached per id, pixel size and backing, drawn at
  `devicePixelRatio` (up to 3). A missing id warns once (`ICO_WARNED`) and keeps the emoji (`.miss`).
- **Speed:** `icoWarm()` (boot) draws the bar, skill sizes and what the Bag holds in idle slices, so a sheet opens
  without drawing. Reopening a sheet draws nothing new (tested).
- **Where:** the bottom bar, tray chips, the level card (`.lvc .lvi`), the skill page title, `itemChip` (Bag, recipes,
  results, gains; `.it.drawn` drops the coloured square), node rows, the Bag flight (G2), the level-up stamp, ribbon
  and unlock card. G4b added tags, buttons, buffs, toasts and the action bar (next section). Still emoji: canvas
  floaters, village signs and map pins, shop goods, place headers (`.plh`), the goal line, tips and changelog text.
- **Reveals:** an icon is only drawn where the code already shows that item; the sheet is a lookup, never a list.
- **Palette and type** (`:root` in style.css): `--out --wood --wood2 --woodlt --straw --parch --parch2 --felt --felt2
  --hp --xp` beside the older `--ink --mute --gold --violet --panel --panel2 --line`; radii `--r1/2/3` 8, 12, 18; type
  `--t1..--t5` 10, 12, 14, 18, 26. Older one-off hexes in the early rules still stand; fold them in when touching them.
- **Panels:** no blurred glass. HUD `.glass` panels are felt in a dark wooden rim with a hard ink shadow; sheets and
  dialogs are felt in a wooden frame, with a wooden plank header (`.sh-head`); cards are lifted felt.

## Board tiles and tags (G4b)

PLAN_polish.md G4, second half. `js/board.js` (the block after `bThemed`) and `js/icons.js`.

- **Tiles as materials.** `tilePath(g,e)` is the six silhouettes, unchanged (they carry the element for colour-blind
  play; a test compares their alpha masks). `bShape` draws one as a material: a drop shadow, the fill, light from the
  top left (a gradient into the element's dark colour), a detail (wood grain rings, stone facets, a water sheen, moss
  veins, a junk cog's hub, a spark's hot core) and a chunky ink outline `TLW` (Andy's B, no rim). Legend and boon
  `<img>`s (`tileIconURL`) use the same art.
- **Themed boards** keep their own art (`bThemed`, `bDrawThemed`). `tileBuild` draws it with `TILE_RAW` set (base
  shapes skip their own shadow and light) and adds the shared pass from the art's alpha: shadow, a thicker ink edge
  (the silhouette drawn eight times around) and the light.
- **Cache and speed.** `TC` holds one canvas per look (`tileIdx`: 0-5 elements, 6 rot, 7 a fish swimming left, 8-9 a
  herb grown once or twice) for the current board size, `devicePixelRatio` and theme; `bDrawTile` blits it. It is
  rebuilt only when the size or theme changes (tested: frames reuse it). What moves is drawn over it each frame without
  allocating (`tileLive`: rich ore's glint, an ember's glow, a full bloom's turning petals, still under Calm).
- **The tray.** `trayBuild` draws a wooden tray (grain, ink edge) with a dark felt socket per cell, cached in `TC.tray`.
- **Gear badges** on enchanted tiles are the item's icon on its wooden token (`icoCanvas`, the canvas form of the icon
  cache in `js/icons.js`), cached per slot in `TC.gear`, inside an ink-and-gold ring.
- **Tags and buttons** use bare icons (`icoHTML(id,s,'bare')`): `lock` (locked rows, Next unlock, locked Auto), `goal`
  (Goal tag), `focus` (Focus buttons, the action bar), `stop`, `auto`, `tough`, `boss`, `rebuilt` (Map), and the skill
  icons on Battle and the fighting styles. Text forms live in `ICO_TAG`.
- **Spirit abilities:** `GRUB_AB` names each spirit's ability icon (`timber rocktoss bubble mend barrage slam overclock
  wildcall`), shown before the ability name on the board spirit buttons, the actives, the Gruglins sheet, the summon
  page and the summon card: only where the code already names that ability.
- **Buffs** (Bubble Shield, Overclock, Wildcall) use the ability icons on wooden chips; `#buffs` re-renders only when it
  changes. **Toasts** lead with an icon picked from their words (`TOAST_IC`) or passed as `toast(m,ic)`; the icon has no
  text, so `textContent` stays the line. **The action bar** shows the task's icon (`#aIco`), and on narrow screens the
  ring shows it too (`--aic`).

## Light and depth (G5)

PLAN_polish.md G5. Andy picked a **fixed dusk** that lifts as you rebuild (no day/dusk cycle, no setting).
`hubDusk()` (`js/hub.js`) is 0.8 on a new save, falling to 0.45 as `rebuiltFrac()` rises.
- **Order in `hubRender`:** the world (ground, sorted draw list, tap particles, repair dust), then `hubLight()` in
  screen space, then names, pins, the now-training chip, Lucky Finds and floaters. Dusk never dims what you read, and
  nothing in the DOM UI is touched.
- **`hubLight()`:** a multiply grade (`LG.gr`, rebuilt only when the dusk changes; lighter in Lite), then the light
  layer added with `lighter`, fireflies, and the edge vignette (a quarter-size cached canvas, redrawn on resize).
- **The light layer:** a half-resolution canvas (`LG.c`), drawn from four pre-drawn sprites (`lgSprites`: warm pool,
  violet wash, bright window glow, pale lantern spot). It is redrawn only when the view moves, the number of light
  spots changes, or every third frame for flicker (`lightDraws` counts redraws, `lightPasses` counts passes). Lite
  skips it and the fireflies; Calm keeps it but never redraws a still layer, so nothing flickers. No allocation per
  frame.
- **Light spots:** `VL` (a pool of 40) and `vlN`, filled during the draw by `vLight(id,x,y,rx,s,a)`. A building
  throws light from `BUILDS[].light` (`js/rebuild.js`: `w` window glow, `p` ground pool and radius, `min` tier) only
  once its tier reaches `min`, and only when it is on screen: a round bright glow at the door or window and a wide flat
  pool in front, so window light reads by brightness and shape. The Circle washes violet (faint until a spirit is
  called), and the lantern lights its own spot.
- **Fireflies:** two drift round each warm pool (at most 16), a slow blink (steady in Calm).
- **Soft contact shadows:** `cShadow(g,x,y,rx,ry,a)` (`js/render.js`) replaces every hard black ellipse under
  buildings, trees, nodes, stations, foes, spirits and Gruglins: one pre-drawn blur, a little wider, leaning right
  (away from the low light on the left).
- **Skill-page vignettes:** `vigGrade(g)` (`js/vignette.js`) adds the hub's grade at half strength and a soft edge,
  under the caption. Shadows come through `cShadow`.
- **Calm:** door and window glows hold steady (`calmFx()` in `vHut`, the Lean-to, Quarry Shack, camp and lantern).
- **Test hooks:** `hubMs` (the last frame's draw time), `hubMsSum`/`hubMsN` in test mode. The test page logs the
  median over 60 frames with every building up (3.2 ms in the browser pane on 2026-12-16, 2.5 ms with Lite; a busy machine doubles it).

## Screen transitions (G6)

PLAN_polish.md G6, `js/trans.js` (loaded after `js/feel.js`), styles in the G6 block at the end of `css/style.css`. Only
`transform` and `opacity` move (Web Animations). Every run ends through a fallback timer as well as its finish event, and
the end cancels its animations, so a hidden pane (paused timeline) or a lost event never leaves anything half-way.
- **Sheets.** `openSheet` calls `shBefore` (finishes any running run at once with `shStop`, and copies the open sheet as a
  still ghost when it is switching), then `shIn`: up from the bottom bar (0.3 s, ease-out, a 1.6% overshoot that
  settles), or sideways when a sheet was already open (the bar's order gives the direction; anything else slides in
  from the right; the ghost slides out the other way). `closeSheet(hold)` sets `sheetMode=null` at once, then `shOut`:
  slides down (0.24 s, ease-in; `.closing`, no input) and hides at the end. `hold` (seconds) keeps it still under a
  cover and hides it after (boards, the delve door). Re-opening the same sheet with the same arg only re-renders.
  The ghost keeps the sheet's ids (so its styles hold) and sits after it in the DOM, so `$('#…')` finds the real one;
  it lives at most 0.3 s. Calm: 0.18 s fades.
- **Dim.** `#sdim` (right after `#cv`, under every panel) fades in behind any open sheet.
- **The village under a page** keeps drawing while a slide runs: `pageCovers()` (js/main.js) waits for `!shSliding()`.
- **Taps.** `hubTap` closes on `sheetMode`, not on `#sheet.hidden`, so a tap during the slide-down reaches the
  village. Bar taps toggle as before; fast taps always end in one sheet, fully open or hidden.
- **G3 bounce.** With slides on, a hub tap opens its page after `HUB_DELAY_SLIDE` (0.15 s), half-way through the
  bounce, which stays visible because the village draws under the slide. Calm keeps 0.1 s, test mode 0.3 s.
- **Boards.** `bOpen` calls `bTrBefore` (remembers the page it came from, flashes the button pressed in the last
  0.9 s with `.trflash`, holds the page 0.2 s) and `bTrIn`: `#bwrap` shows at once (B is live) but stays clear
  (`.trpre`) while `#iris` closes on the tray in 0.2 s, then the iris opens on the board (0.56 s in all) and the tiles
  drop column by column (`t.wait` 0.26 s + 0.045 s a column). `bClose` sets `B=null` at once and calls `bTrOut`: the
  board stays on screen (`.trout`, no input) while the iris closes on the result card, then `#bwrap` hides, the page
  you came from opens (not after a delve battle or when a new board follows, e.g. Battle again) and the iris opens.
  The result card stamps in (`bstamp`). Calm: `#bwrap`'s own short fade in, a 0.18 s dark fade (`#trfade.calmc`) out;
  the page still comes back.
- **The iris** (`irisRun`) is a square with a round radial-gradient hole plus four dark slabs that stay butted to its
  edges, all moved by `transform` (scaling one big shadow ring would need a huge layer). `IRIS_K/O/E` give the hole
  size per step with one easing per step, so the 0.2 s reveal timer lands exactly when the iris is shut.
- **The delve.** `enterDelve` holds the door page (`closeSheet(TR.doorCut)`) and calls `dTrIn`: `#trdoor`'s leaf
  swings open (rotateY), the doorway grows to fill the screen and a lantern-dark glow fades in; `#dwrap` shows at
  0.5 s, and the cover fades out by 0.8 s. `closeDelve` and `dStepOut` call `dTrOut`: a dusk cover (`#trfade.dusk`)
  fades to the village in 0.5 s. Summary boxes (`#modal`) sit above it.
- **Test mode** adds `body.notrans` (js/main.js boot) unless the URL has `?trans`: everything is instant and in step,
  as before. The G6 checks remove it to run with transitions on.

## Screen sizes (G7)

PLAN_polish.md G7, for the Duo's closed outer screen (466x678, 466x590 with Safari's bars) and older folds (280 wide).
`layoutClass()` (`js/ui.js`, called from `resize()`) sets body classes from the `#app` size, so the preview frames work
too: `short` (under 700 tall), `wide` (height under 1.15x the width: the delve side column; on 466x590 a bottom strip
leaves more map than a column, so the plan's 1.4 moved down), `narrow` (under 320 wide), `broad` (430 wide or more).
Thresholds live in `LAYOUT`. `visualViewport` resizes (Safari's bars) are debounced 150 ms (`layoutSoon`). Styles: the
G7 block in `css/style.css`, before the tactile kit.
- **Short:** a 50 px bottom bar, smaller actives; the open tray shows two rows of chips (`#trayB` at most 104 px, the
  rest scrolls with `touch-action: pan-y`); with `broad` two groups share a row, so all four fit. The tip note sits
  above the tray (`--tray`, set on `#app` by `vLayout` in `js/hub.js`: how far the tray reaches up) as one line, and
  `feelTipShown` marks it `long` so a tap opens the rest.
- **Short and broad (466 wide):** two columns of four chips leave about 49 px a chip, so `.chips` gap 3 px, chip
  padding 3 px and a 14 px level number make two-digit levels fit. Chip grids use `minmax(0,1fr)` and `.skc` has
  `min-width:0`, so a chip can never push its row wider; the Summongineering name ellipsizes. The G7 test sets every
  skill to `MAXL` and checks no chip or tray row overflows.
- **Narrow:** `#action` is the task icon (`data-ic`) in a conic progress ring (`--p`), no text; the level card says
  "Lv" for "Level" (`.lvw` / `.lvs`); skill and Hunt rows wrap their buttons under the name; tray chips shrink.
- **Preview frames** (Settings): Duo open (1.42, its 1878x2670 inner screen), Duo closed 466x590 and 466x678, Narrow
  280x653 (real CSS sizes, clipped to the window), iPhone 13 Pro Max.

## HUD

`updateHUD()` runs every 0.1 s from `frame` (it also redraws the tray when a level or the current skill changes,
and marks the open bottom-bar button); boards have their own `bHUD()` in `js/board.js`. `#action` shows the task
with icon-only ✨ Focus and ■ Stop buttons.

## Village hub

PLAN_hub.md H1. `js/hub.js` draws Hollowburrow (mockup C): `hubRender()` replaces the island `render()` in
`frame`. Village coordinates are tiles from the Summoning Circle (`VP(i,j)`), placed by hand in `VHUTS` (the four
workshop huts), `VLOTS` (one lot per `BURROWS` entry: rubble, or a mended hut once restored), `VTREES`, `VPATHS`;
the forest ring `vTrees()` runs past every edge. Each frame fills `HIT` (screen circles with an action); a tap
(`hubTap`) runs the nearest (after a short bounce since G3, see "A hub that reacts"): huts and the Circle open their skill page, trees/rocks/well/garden their gathering
page, the cart the shop, the Bounty Board Play, the Rootway sign the Map, rubble its burrow sheet, spirits the
Gruglins sheet. Drag pans, pinch or wheel zooms (`V`, clamped); icon pins when zoomed out, name plaques from
`V.Z` 1.15. Your Gruglin stands by the Circle with a task icon and a progress ring over its head; floaters rise
there, and Lucky Finds glint around it. Spirits in the party stand beside you at `VPARTY` and join in (`vParty`, H4); the rest work at their homes (H3).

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
- H3 replaced the always-run-down village: see "Rebuilding" below.

**Rebuilding (H3, `js/rebuild.js`).**
- **Buildings and tiers.** `BUILDS` lists every building: the four workshops (`kind:'shop'`, from `VHUTS`), the
  Woodcutter's Lean-to (grove), the Quarry Shack, the Well, the Moss Garden, the five burrows (from `VLOTS`,
  restored through `RESTORE` as before) and the Scout's Camp at the Rootway gate. `tier(s)` works the tier out from
  progress every time: skill buildings are 0 rubble below level 5 (`SK_BUILD`), 1 rebuilt from 5, 2 upgraded from
  20 (`SK_UPGRADE`, 15 until H4) and never lower than `S.built` remembers (a v1.8 save upgraded at 15 keeps it); a burrow is 1 once restored; the camp is 1 once the Rootway is cleared (and isn't drawn at all
  before, not even as rubble). A workshop's station stands in the open among the rubble at tier 0, so the skill
  still works there; the Well and Garden are broken and overgrown at 0 and still open their pages.
- **Rubble names nothing** (surprise reveals): no pin or plaque, no name on the Map, and a tap on skill-building
  rubble only says "Just rubble, for now." (Burrow rubble keeps its H1 sheet with its lore and restore cost.)
- **Upgrades show:** tier 2 adds a sign with the skill icon (workshops), a log store, an ore cart, a well roof, a
  fence and junk scarecrow. Restored burrows each get their own prop (log stack, fish rack with smoke, violet
  hearth glow, a turning cog sign, a lookout flag). Shop upgrades: the Spirit Lantern on a post by the Circle, a
  4th note on the Bounty Board, the Magpie Pouch at your Gruglin's hip. Skill-page vignettes show the skill's
  building in the backdrop: broken, rebuilt with a lit window (brightness, not hue), or upgraded with a flag.
- **The Summoning Circle** glows dim (it still hums, as the intro says) until the first spirit answers, then fully;
  one of its nine stones stands at the start and each spirit called raises another.
- **The repair moment:** `checkBuilds()` runs with the HUD (not under a board or delve) and compares each tier with
  `S.built` (notes/saves.md). A rise plays building dust at the spot (`VFXB`, fewer puffs with Calm or Lite), a
  sound (`sfx('repair')`: three hammer knocks and a warm chord; `sfx('upgrade')`: two knocks and a brighter climbing chord, H4) and a banner "Rebuilt: …" or "… upgraded" with what it is now (burrows and the camp already have their
  own banner, so they only get dust). Several at once (after time away): one banner and a toast for the rest.
- **Spirit homes:** `HOME[spirit] = [building, i, j, dir]`: Chopsy the Lean-to, Clonk the Quarry Shack, Gloop the
  Well, Mendle the Garden, Sparkwick the Grub Smelter, Pip the Tinker workshop (with his own junk heap), Brakka
  the Watch Burrow, Fernwhisk the Scout's Camp. With its building at tier 1 or more the spirit works there
  (`vJob`); when the building is rebuilt it moves in from the Circle (`MOVEIN`, `MOVE_T` 2.5 s) along a curve (`moveInAt`: a quadratic arc bent to one side, eased, with little hops; no hops with Calm, H4). With no home it drifts on
  a slow ring round the Circle with no tools, and its finds still pop up over it (`vJobPop`). Jobs pay the same
  either way. Its skill page says "Drifting by the Circle until it has a home again."
- **The dusk** lifts as the village is rebuilt (`rebuiltFrac()`; see "Light and depth (G5)").
- **The delve door** (PLAN_delves.md D3) is a `BUILDS` entry with `reveal:1`: nothing at all is drawn at its spot
  until delves unlock, then it gets its own moment (`doorMoment`: the view swings there via `V.pan`, dust, a
  sound, a banner) instead of a repair banner, and a tap opens the door page. Details: notes/delves.md.
- **Only what is on screen is drawn:** buildings, props and spirits off screen are skipped (`VDRAWN` lists what
  the last frame drew; `VSPOT` where each spirit is; `vLabs` the names shown).
- **The Map** opens on a drawn parchment map (`canvas.mapc`, `data-vig="map:"`, drawn once: `vigTick` skips a
  still canvas): Hollowburrow with a hut for each rebuilt building and rubble dots for the rest, the known spots,
  the Rootway path (tangled shut, or open) and, once found, the Deepwood; everything else is fog, with no shapes or
  names. Pins differ by shape (house, root knot, pine); tapping one scrolls to its card and flashes it
  (`mapGo`). The Hollowburrow card adds "🔨 Rebuilt n" (rebuilt buildings only, "▲ upgraded" in words; never a total, H4),
  "Rubble still lies about the village" while any is left (no count), and where each spirit lives.

**Polish (H4).**
- **Building art** in the mockup C language (outlines, warm wood, straw thatch strands via `vThatch`, a lit window or
  door by brightness): the Lean-to (plank back wall, sloped thatch on crooked posts, log stack, an axe in the
  chopping stump; upgraded, a second bay, a log store and a lamp), the Quarry Shack (`vShack`: dry-stone footing,
  plank walls, lopsided thatch, chimney smoke, a pick against the wall; upgraded, the ore cart), the Scout's Camp
  (patched tent, guy ropes, pennant, a fire in a ring of stones, a log seat) and the Well (rebuilt: the mockup's
  winch, rope and bucket; upgraded, a thatched roof and a spare bucket). Workshops and burrows keep `vHut`.
- **Party spirits** (`vParty` in js/vignette.js): while you work they face your Gruglin, hop in time and send a
  mote of the skill's material to your task, a shape per skill (`PARTY_MOTE`: chip, drop, leaf, spark), not just
  a colour; at rest they look about and hop now and then. Calm: no hops, half the motes.
- **Balance:** from the XP curve and idle rates (no gear or spirits), a gathering skill reaches 5 in about 1
  minute, 15 in about 7, 20 in about 12 and 25 in about 21; refining is slower (it needs its inputs). Upgrades at
  15 left the whole village done within the first hour or so, so they moved to 20, with the third node tier.
- **The island renderer is gone** (`render()`, the ground cache, the camera, island companions, particles,
  pathfinding, `travel()`): see "The simulation underneath".

**After H4: scenery and a zoomable Map** (the two items PLAN_hub.md left open).
- **Each skill page has its own place** (`VSCENE`, `skillScene` in js/vignette.js; the old 5x3 ground block and
  `vip` are gone): Woodcutting the grove (trunks whose crowns run off the top, light shafts, ferns, a stump, a
  fallen log), Mining the quarry (a layered cliff face with cracks and a ladder, gravel, boulders), Fishing the
  pond (far bank, water out past the left edge, lily pads, reeds and cattails, stepping stones; you fish from the
  near bank, the float at (118,82)), Foraging the meadow (hills, a hedge, a mown path, flowers and berry bushes).
  The Deepwood versions are darker and mossier (pines, pale mushrooms or crystals). Smelting, Carpentry, Cooking
  and Tinkering are interiors (`ROOM`, `sceneRoom`): brick, plank or stone walls, flagstone or board floors, posts
  and a beam framing the room, and each room's own clutter (tongs and ore bins, hanging saws and a plank stack,
  a shelf of jars and herb bundles, a pegboard of cogs and a junk crate). Summoning is the stone ring at dusk
  (`sceneRing`): one standing stone on the skyline per spirit called, the rest toppled, like the village Circle.
- **The H3 building stays in every scene:** outdoors the hut on the skyline (`vigHut` at `VHUTAT`): broken, rebuilt
  with a lit window, or upgraded with a flag; indoors a hole in the wall open to the dusk sky with a fallen beam
  (broken), a lit window throwing a beam of light (rebuilt), plus a banner with the skill's icon (upgraded).
  Brightness and shape carry it, not hue.
- **Still and live:** the whole scene is the cached still layer (`vigBG`, keyed by skill, Deepwood, tier and, for
  the ring, the number of spirits). `sceneLive` adds leaves drifting in the grove, dust turning in a workshop's
  window light (rebuilt rooms only) and fireflies elsewhere; nothing with Lite, fewer with Calm.
- **The Map zooms** (js/rebuild.js): `MV` is the view in map units (x, y, zoom 1 to `MAP_ZMAX` 3.2), kept while the
  game runs. Pinch and the mouse wheel zoom about the fingers or pointer (`mapZoomAt`), a drag pans once zoomed in,
  a double tap zooms in 2x there and, at full zoom, back out (eased over 0.26 s, instant with Calm: `mapZoomTo`,
  `mapStep`). The map body is drawn through the view so it stays sharp; pins, their names, the place names and the
  compass stay one size, so a pin's tap circle (22 units, or its name tag) works at every zoom (`mapTap`). From
  x1.8 rebuilt buildings get small name tags; rubble still names nothing. A "x2.2" tag shows the zoom. It redraws
  only when the view changes (one draw per animation frame) and skips trees, rubble and fog outside the view. At
  full size a drag on the map scrolls the page (`touch-action: pan-y`); zoomed in, it pans (`none`). A drag never
  counts as a tap (`mapMoved`).

**The simulation underneath.** The island world in `js/world.js` still runs the game (tasks, foes, regions) but
is never drawn. `goTo()` puts the player on the nearest goal tile (no pathfinding since H4), so nothing walks; `walk(i,j)` only says
whether a tile is open ground. The old `interact()` and `travel()` are gone, and so are their `window.__G` entries. `setRegion(reg)` swaps the hidden region without a banner;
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

## Your Gruglin's look (PLAN_character.md C1)

`S.me={name,look,st,skin}` (notes/saves.md). `PLOOKS` (`js/ui.js`) lists the styles for each look, the default first:
Girl `g` (Braids, Bow, Flower hood), Boy `b` (Bushy brow, Floppy hat, Chunky) and Either `t` (today's cone-hat look).
`PSKINS` holds Moss (today's), Fern (lighter), Bog (darker) and Lichen (greyer). `meOf()` reads `S.me` with every field
checked (null or a bad value falls back to today's look in Moss). **Every place you are drawn uses `meLook(extra)`**:
the village sprite (`js/hub.js`), skill scenes (`js/vignette.js`), the delve map (`js/delve.js`) and `portrait('player')`
(`js/ui.js`). Never build the player's look by hand. `setMe(m)` changes it (the C2 card, test mode), saves and clears
the portrait cache, as `wear()` does for robes. The app icon (`js/main.js`) keeps today's look.

In `drawGruglin` the player branch reads `o.pres` and `o.st`; spirits ignore them. Each style has a **signature
outline** (bow, braids, hood with frilled hem, raised goggles, drooping hat tip, wide brim and build), so they differ
by silhouette, not colour; the test compares their outlines. The hood is robe cloth and takes the robe colour; hair
(dark brown), bow and flower (cream) and gold trim keep fixed colours that stand apart from every robe by brightness.

## Who are you? card (PLAN_character.md C2)

`js/me.js` and `css/me.css`. `openMe(mode)` shows the card in `#modal`: `new` (after Begin; no way out but That's me!),
`ask` (an old save, once: adds **Keep as is**, which saves today's look with no name) or `change` (Settings -> You,
or a tap on your Gruglin in the village, `{me:2}` in `HIT`; adds **Back**). The card edits a draft `meD` and only
`setMe()` on That's me! (with the `level` chime) or Keep as is. It has a 96 px preview (redrawn with a squash hop on
every change, a brightness flash under Calm), the name field with **🎲 Roll** and an `n / 14` counter, Look (Girl
she / her, Boy he / him, Either they / them), Style (the look's `PLOOKS`, named; Either has only Cone hat), Skin (four
named swatches) and a preview line using the name and pronoun. Choices are `.seg` buttons, so the tactile kit gives
them the clack and the press; the chosen one has a dot. The new-game draft is Girl, Braids, Moss.

**Names** (`meClean`, `meCheck`, `meRoll`): letters, spaces, `'` and `-`, no leading or double spaces, 1 to 14, at
least one letter, and not a spirit's name or a rank title (`meTaken()`; the message only says "taken", so it never
names a spirit). Rolls join two halves (`ME_NA` + `ME_NB`, at most 12 letters).

**When it shows:** Begin sets `S.meAsk=2` and opens it; That's me! then gives the first tip. `meAskPump()` opens it
for `meAsk` 1 (ask) or 2 (new) when the intro is done, no board or delve is open and no modal is up. It runs at boot
(after the away and welcome-home boxes) and after a click on a `closeModal` or `hubNews` button, so it always waits
behind those boxes. **Settings -> You** (`meRowHTML()`, the first row of Settings) shows your portrait, name and look
with a Change button. A tip showing when the card opens goes back to the front of the queue and shows after it.

## Name and pronouns in text (PLAN_character.md C3)

Helpers in `js/me.js`: `meName()` (your name, or `''`), `meWho(cap)` (the name, else "your Summongineer" / "Your
Summongineer") and `pro(k,look)`: `they` she/he/they, `them` her/him/them, `own` her/his/their, `owns`, `self`, and verb
helpers for a "they" subject (`s` gives `''` for they, `is`, `has`, `was`). `look` defaults to yours; no `S.me` reads as
Either. **New third-person lines must use `pro()`** and say the name through `meWho()`, so they fall back to today's words.
These return raw text: `esc()` them in HTML, not in `textContent` (esc there would show `&#39;` for a name like O'Mug).

- **Top bar:** `<b id="pme">` before `#pname` (still the rank, set in `updateHUD`); `meTop()` shows it and adds
  `#pcard.named` (170 px). The name is 12 px and weight 900; the rank is 10 px, grey, after a `·` and shortens with an
  ellipsis. When the rank does not fit whole beside the name, `meTop()` adds `.two` to `.who` and the rank moves to a small
  second line under the name, with no dot. A very wide name sets `#pcard` `min-width` so the name is never cut. No name:
  the rank alone, 146 px. `meTop()` re-measures only when the name, rank or combat level text changes (and once fonts load).
- **Pronoun lines:** the auto-hunt line in `bResult` (`js/board.js`), the Hunt help text (`huntPageHTML`) and the
  `autohunt` tip. Each says `meWho()` as the subject, so the verb stays singular for every look.
- **Name lines** (each falls back without a name): the `hub` tip title "Welcome to Hollowburrow, Name" and its Train
  sentence (`meTip()`, used by `pumpTips`), the welcome-home and away headings, the intro's Train line (`meWho`; a new
  game has no name yet there), the robe line at the Rummage Cart (its `d` is a function), `#bptxt` "Name 14 / 20" (the name in a smaller `.bpn` span with a gap) and
  the skill scene's aria-label "Name at work".
- **Battle portrait:** `<img id="bpimg">` in `#bplayer`, 40 px, round, beside the HP bar on every board; `bHUD` sets it
  to `portrait('player',80)` (cleared with the cache when your look changes).

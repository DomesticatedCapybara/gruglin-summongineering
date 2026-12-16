# Polish plan: tactile, satisfying, all of a piece

Written 2026-12-15 (phase G0). Goal: make the whole game, not just the boards, feel good in the hand.
Every tap answers at once, every gain visibly goes somewhere, a level feels like an event, and the art
reads as one drawn world in the mockup C style (outlines, warm wood, straw, brightness-lit windows).
One phase per session. The mockup is `mockups/polish_g0.html` (Before beside After, with the open
choices marked A / B / C).

The board feel is already done (PLAN_match3_feel.md, phases 1–4: drag, landings, flights, pops,
combos, intents). This plan doesn't redo it. Phase G4 only changes how the tiles **look**.

## What the review found

The review was done from the code at v1.13.1. The game screens were also shown at 375x812 in
`?test` mode, through the parent session's browser pane.

**Taps that give no feedback**
- Only one control in the whole stylesheet has a pressed state (`.waitb:active`). Bottom-bar buttons,
  Train / Focus / Stop, sheet tabs, `.seg` toggles, Settings rows and dialog buttons don't move
  when pressed. Some actions play `sfx('tap')` (12 calls), and most don't.
- Tapping a hut, the Well, the Circle, a spirit or your Gruglin opens a page at once (`hubAct`).
  Nothing in the world reacts: no bounce, no dust, no name tag. Tapping your Gruglin opens the Bag,
  with no hop or wave. Spirits never react.
- Sheets appear and vanish with `hidden` (`openSheet` / `closeSheet`). There is no slide, fade or
  backdrop, so the village is replaced in a single frame. The same is true for boards and the delve.

**Emoji used as art**
- Every item (`ITEMS[].i`), skill (`SKILLS[].i`), bottom-bar button and gear icon on boards, plus
  most tags (🔒 🎯 ✨ ■ 🔁 ⚠ 👑 🔨), is an emoji. That's about 380 in `ui.js` and `hub.js` alone.
- Emoji look different on every phone (Apple, Samsung, Google, Windows). Some are missing on older
  Androids. Their cartoon styles clash with the hand-drawn village.
- Several items share one emoji. All three logs are 🪵, both ores are 🪨, both bars are 🧱. So the
  Bag tells them apart by text alone, or by a tint that is colour-only (`ITEMS[].c`).
- The canvas world (huts, trees, Gruglins, tiles) is already drawn, so the HTML chrome is the odd
  one out.

**Gains with no juice**
- `give()` shows a "+1 🪵" floater over your Gruglin, and that's all. The item never travels to the
  Bag. The Bag gets a gold dot (`#menu .dot`), which is told apart by colour and position only.
- Counts in the Bag, on skill rows and in the HUD change instantly. XP bars jump to their new width
  with no transition and no shine.
- The only gains with weight are on the boards (flights) and the repair moment (dust and a sound).

**No level-up moment**
- `addXP` levels up with a `banner()`: a violet box with two lines of text for 2.6 s, `sfx('level')`
  and a buzz. It looks the same as every other banner (repairs, finds, delve news). Nothing happens
  on the skill chip, the XP bar or your Gruglin. Unlocks are a comma list in small text.
- Combat levels, the most frequent ones, get the same treatment.

**Lighting, depth and transitions**
- The village has a flat dusk tint (`rebuiltFrac`) that lifts as you rebuild. Windows glow inside
  their frame, but the light never reaches the ground. Buildings and props carry a hard ellipse
  shadow at 0.25–0.28 opacity, and the Circle's glow doesn't touch the ground around it.
- There is no time of day. The scene has no vignette, so the screen edges are as bright as the middle.
- Skill-page vignettes are better (light shafts, window beams). The hub lags behind them.

**Type, spacing and palette**
- Type is the system rounded font at many sizes (9, 10, 11, 12, 13, 14, 15, 17, 18, 20 and 22 px)
  and weights 700, 800 and 900. There is no scale.
- About 60 distinct hex colours in `style.css`, many of them one-offs (`#2a3b2f`, `#3a4f3e` and
  `#2a3b2f` again under another name). The panels mix `.glass` (blurred, see-through), solid
  `var(--panel)` sheets and gold buttons. Corners are 9, 10, 11, 12, 14, 16, 18 and 20 px.
- Buttons are flat fills with a 1 px border. The world is outlined, warm and chunky, while the UI is
  thin, cool and flat.
- Violet is used for both "spirit" and "banner". Gold is used for "primary", "XP", "goal" and
  "notification dot".

**Screens one by one** (what stands out most)
- **Hub:** the world doesn't react to taps, the light stays flat, and the bottom bar uses emoji.
  The now-training chip and the tray are good, but their progress ring is the only motion.
- **Skill tray and pages:** the vignettes are lovely. The level card, the rows and the 🔒 locks are
  flat text and emoji. Train / ■ Stop don't press. The XP bar jumps.
- **Bag:** a grid of emoji with counts. Same-emoji items differ only by name. New items get a
  colour dot.
- **Gruglins:** spirit cards use canvas portraits, which is good, but the bond and party controls are
  flat.
- **Hunt:** the foe vignettes are good. The ⚠ TOUGH and 👑 BOSS tags are emoji plus text.
- **Map:** the parchment map is the best-looking screen. Its cards below it are plain.
- **Battle and Focus:** the feel is strong after phases 1–4. The tiles are flat symbols with a
  sticker highlight, and they sit on a dark see-through panel, not in a tray. Gear badges on tiles
  are emoji.
- **Delve map:** fog and the lantern read well. Dialog and toast boxes match the rest (flat).
- **Settings and dialogs:** `.seg` toggles change colour (violet) and add no shape. `showModal` pops
  in with no motion, and its buttons don't press. Settings is a long, plain list of On/Off pills.
- **From the screenshots** (`review-pictures/polish-g0-shots/`, 375x812):
  - Tip cards are frequent. They cover the lower third of a board or the hub, sometimes two in a row.
    G1 restyles them as a small pinned note that leaves the board readable.
  - Hunt cards are heavy with text.
  - Locked spirit cards repeat the same silhouette.
  - The Focus board leaves empty space under it.
  - The delve floor is small, with a lot of black around it.
  - The village art itself is rich and holds up. What lets it down is the chrome around it
    (emoji pins and bar, flat panels).

## Rules every phase keeps

- **Calm and reduced motion.** `S.set.fx === 'calm'` (on by default under `prefers-reduced-motion`)
  turns off squash, overshoot, shake, flying arcs, rotating rays and confetti. Movement becomes a
  short fade or a brightness blink. Everything that *tells* you something still shows: the number,
  the badge, the unlock card.
- **Lite.** `S.set.lite` halves or drops particles, skips glow passes and the day/dusk cycle, and
  caps any new canvas to the existing 30 fps (12 fps in Lite) vignette budget.
- **Never colour alone.** Every new signal pairs colour with shape, brightness or text. The level
  stamp is a number. The Bag badge is a number, not a dot. Icons differ by silhouette (logs have
  different end caps, ores different flecks, bars different stamps). Pressed buttons move down and
  lose their lip; they don't just change colour.
- **Surprise reveals.** No icon is drawn or loaded for anything the player hasn't unlocked. The icon
  sheet is a lookup table, never a visible catalogue. Unlock cards name only what `unlocksAt()`
  already names (it skips hidden Deepwood things).
- **Original art only:** our own drawn icons, in the mockup C language.
- **Hands off `js/music.js`** (the music session runs separately). New UI sounds go in
  `js/audio.js` and call `musicDuck` as the others do.
- **Rules unchanged.** Polish never changes numbers, timings that matter to play, or saves. Flights
  are cosmetic, and gains are applied when they happen, as now.
- **Performance budget.** Phones from about 2019 at 60 fps on the hub. Use CSS transforms and
  opacity only (no animating `width`/`box-shadow` on many elements at once). Make one-shot effects
  with the Web Animations API or a pooled canvas layer. Don't add DOM nodes per frame. Pause effects
  when the tab is hidden.

## Phase G1: Tactile UI kit (squish, tick, buzz, pops)

- **Physical buttons.** One shared look for every button family: bottom bar, `.btn` (Train, Focus,
  Battle, Restore), `.seg`, tray chips, sheet tabs, dialog buttons. A raised lip
  (`box-shadow: 0 4px 0` darker edge), a lit top edge, and a press that moves down 3 px and
  squashes (scale .93/.90) on `pointerdown`. On release it springs back with a slight overshoot
  (`cubic-bezier(.3,1.6,.5,1)`, 0.18 s). Done in CSS through one `.press` class set by one shared
  pointer handler, so `:active` lag on iOS doesn't matter.
- **Tap tick and buzz.** One `uiTap()` (a 25 ms triangle tick plus a 6 ms buzz) on every press, from
  the same handler, replacing the scattered `sfx('tap')` calls. `.seg` selection gets a lower "clack".
  Disabled buttons give a soft "no" and a small side-shake (a blink in Calm).
- **Number pops.** One `numPop(x, y, text, kind)` for floaters in HTML space. It overshoots to 1.35x,
  settles, rises and fades. Sizes grow with the gain, with a thick dark stroke so it reads on any
  background. `floater()` in the village keeps its canvas version, restyled to match (stroke and
  overshoot).
- **Tips become a pinned note.** A small parchment note with a pin, pinned at the screen edge,
  covering less of a board. Tapping it expands the full text. Never two at once (queue them).
- **Toasts and dialogs** slide and settle (`tin` becomes a spring). `showModal` scales in from 0.92
  with a backdrop fade. `.seg` "on" gains a filled dot (●) as well as its colour.
- **Files:** `css/style.css` (button families, `.press`, pop styles), `js/ui.js` (pointer handler,
  `numPop`, modal and toast motion), `js/audio.js` (`uiTap`, `clack`, `HAP.tap`), `index.html` only
  if a wrapper class is needed.
- **Test:** the test page still says TEST OK. Add a check that a `pointerdown` on a bottom-bar button
  adds `.press` and `pointerup` removes it, and that Calm sets no transform. Then try it on a real
  phone: every button must feel pressed, and nothing may fire twice (watch `click` against
  `pointerup`).
- **Risks:** double-firing on iOS if handlers move from `click`. Keep actions on `click` and use
  pointer events only for the look. Lots of box-shadows on the tray could cost paint on low-end
  phones, so use one shadow per button and no blur on the lip.

## Phase G2: Rewards you can see (counters, XP shine, items to the Bag, level-up)

- **Items fly to the Bag.** `give()` (not quiet, not under a board) launches the item's icon from
  your Gruglin's screen spot (or a skill page's vignette, or a node row) along an arc to the Bag
  button. It spins and shrinks. The Bag squashes on each catch and plays a soft "fwump". At most 4
  flights a second; extra gains merge into the last one ("+3"). The Bag's new-item dot becomes a
  count badge (a number, not colour).
- **Counters roll.** Counts on skill rows, the Bag, the level card and the board haul roll digit by
  digit (an odometer; ticks rising in pitch for big jumps). One `rollTo(el, n)` helper; Calm sets the
  number with a brightness blink.
- **XP bars shine.** Bars ease to their new width (0.45 s) with a light streak running along the
  fill. The tray chip of the skill that gained glows briefly. Skill XP floaters ("+18 xp") use
  `numPop`.
- **The level-up moment.** It replaces the level-up `banner()` (other banners stay):
  - **Option A, big moment (suggested for skill levels that unlock something):** the screen dims,
    soft rays turn behind a big stamped level number, a ring bursts, and confetti in the skill's
    shapes (splinters, chips, drops, leaves) flies out. An unlock card slides up with the new
    thing's icon and name, then a chord plays. Tap to carry on; it auto-closes after 3 s. Off a
    board only. Level-ups during a board queue up and play when the result box closes.
  - **Option B, ribbon (suggested for levels with no unlock, and combat levels):** a wooden ribbon
    drops from the top with the skill icon, the number and any unlock. The level card bumps.
  - Andy picks: A for every level, B for every level, or A only when something unlocks (our
    suggestion).
  - Your Gruglin in the village does a little cheer hop under either option.
- **Files:** `js/ui.js` (`flyToBag`, `rollTo`, `levelMoment`, the badge), `js/world.js` (`give` and
  `addXP` call the new helpers; rules unchanged), `js/hub.js` (the Gruglin's screen spot, the cheer),
  `js/board.js` (queue level moments, haul counter roll), `css/style.css`, `js/audio.js` (`bag`,
  `roll`, `levelA`, `levelB`).
- **Test:** checks for these. `give()` while idle starts a flight that ends with the badge counting
  up. `addXP` past a level queues one moment, and two levels at once still give one moment showing
  the top level. Under a board the moment waits until `bClose`. Calm starts no flight and no rays.
  Then catch-up after time away (`catchUp`): it must not fire 40 flights. Use one summary card
  instead, as today.
- **Risks:** spam during fast idle gains (cap and merge). Moments stacking with repair banners and
  delve news (one queue for "big moments" with priorities). Hidden unlocks leaking (reuse
  `unlocksAt`, which already filters).

## Phase G3: A hub that reacts

- **Buildings squash and spring** when tapped. The tap point uses `HIT` as now. The building's draw
  gets a scale from a per-building `tapT` (in `vBuilding`'s existing `wob` transform: squash 0.86,
  stretch 1.12, a damped spring for 0.55 s). Then come a puff of dust, a wood "tock" (stone for the
  Well, a hum for the Circle) and a 12 ms buzz. A name tag pops in over it for 1.4 s, even below
  plaque zoom. The page opens about 0.3 s later, after the bounce (G6 slides it).
- **Rubble** gives a dull thud and a pebble tumble with "Just rubble, for now." as now. It never
  shows a name (surprise reveals).
- **Your Gruglin** hops and a heart rises. A second tap within 1 s waves. It still opens the Bag
  after the hop.
- **Spirits** twirl (a flip on the x axis) with a sparkle ring and their own three-note chime. A tap
  on a working spirit makes it pause, look at you and go back to work. It opens the Gruglins sheet
  as now.
- **Trees, rocks, the pond and bushes** in the village give a leaf shake, a pebble or a ripple when
  tapped on their own (no page), so the world feels touchable everywhere.
- **Idle life:** chimney smoke already exists. Add a shutter that opens now and then on a lit hut,
  and a spirit that waves when you come back to the hub. Both are off in Calm.
- **Files:** `js/hub.js` (`hubTap` / `hubAct` keep the target and timing, tap state, the Gruglin
  hop), `js/rebuild.js` (`vBuilding` reads `tapT`), `js/vignette.js` (`vParty` and `vJob` take
  their reactions), `js/audio.js`.
- **Test:** `hubTap` on a hut sets its `tapT` and opens its page after the delay. A rubble tap still
  says the line and opens nothing. Calm gives no squash but still opens the page. Then try it on a
  phone: the hub must stay at 60 fps while bouncing, since it only adds a transform.
- **Risks:** the delay before a page opens can feel laggy. Keep it at about 0.3 s, and open at
  once if the player taps again. Hit areas shift during the squash, so take the hit spot from
  before the squash.

## Phase G4: Drawn icons, items and tiles (art consistency)

- **One icon sheet, drawn by us.** `js/icons.js` holds a function per icon in the mockup C language:
  - a dark ink outline (the chosen weight),
  - warm fills,
  - light from the top left and shade at the bottom right,
  - an optional rim light (outline option C).

  Icons are drawn once per size into an offscreen canvas and cached as `dataURL`s. HTML uses
  `<i class="ico" data-i="log">`, filled in by one pass after each `renderSheet`. The canvas uses
  `drawIcon(g, id, x, y, s)` directly. No image files, so `sw.js` gains only the new script.
- **Coverage:** in order of how often they're seen:
  1. the bottom bar (Bag, Gruglins, Hunt, Map, Play), skill icons, the tray and level cards;
  2. every item, each with its own silhouette (three logs with different end caps and moss or glow,
     two ores with different flecks, bars stamped differently, fish shapes, roots, goo);
  3. tags (padlock, goal flag, Focus spark, Stop square, Auto loop, Tough, Boss crown, Rebuilt
     hammer), gear on board tiles, spirit abilities;
  4. buffs and toasts.

  `ITEMS[].i` stays as the fallback and the text form (changelog, share text).
- **Board tiles:** keep the six silhouettes exactly (they carry meaning for colour-blind play) and
  draw them as materials:
  - a drop shadow and light from the top left;
  - a detail per element: wood grain rings, stone facets, a water sheen, moss veins, a junk cog's
    hub, a spark's hot core;
  - an option C rim.

  The board sits in a wooden tray with sockets. Themed boards (`bDrawThemed`) get the same lighting
  pass.
- **Icon backing (Andy picks):**
  - A: bare icons (suggested; lightest and clearest at small sizes);
  - B: icons on a round wooden token;
  - C: icons on a parchment tag (nice for the Bag and Map cards, busy in the bottom bar).

  A mix is possible: A in bars and tiles, C in the Bag.
- **Outline weight (Andy picks):**
  - A: fine 1.3 (closest to the village today);
  - B: chunky 2.4 (suggested; reads at 20 px on a phone);
  - C: chunky with a rim light (most "toy-like").

  The same weight then goes onto the village's `OUT` strokes for buildings drawn after this.
- **Palette and type:**
  - About 14 named colours in `:root`: the inks, wood light and dark, straw, parchment, panel light
    and dark, gold, violet, plus the HP and XP bars. The one-off hexes in `style.css` fold into
    these.
  - Corners go down to three radii (8, 12, 18).
  - A type scale of five sizes (10, 12, 14, 18, 26) at weights 800 and 900.
  - The UI panels move from blurred glass to warm dark wood-and-felt, so they match the world.
    The panel style is shown in the mockup's After pages.
- **Files:** new `js/icons.js` (add it to `index.html` and `sw.js` FILES), `js/data.js` (an
  `ico` key per item and skill where the id differs), `js/ui.js`, `js/hub.js`, `js/board.js`
  (`bShape` becomes the material version, gear badges become icons), `js/delve.js` (cards and
  tags), `css/style.css` (palette, radii, type scale, panels).
- **Test:**
  - Every `ITEMS`, `SKILLS` and bottom-bar key has an icon, or falls back with a console warning
    that the test turns into a FAILED line.
  - Icons render at 16, 20, 30 and 40 px with no blank canvas.
  - Every board tile's silhouette still differs (a test draws each element and compares alpha
    masks, so no two are the same).
  - Screenshot every page at 375x812 and look at it.
- **Risks:**
  - It's big, so split it if needed: G4a for chrome and items, G4b for tiles and tags.
  - Icon sharpness on 3x screens (draw at `devicePixelRatio`).
  - Drawing many canvases could stall when a sheet opens; caching as dataURLs avoids it.
  - Reveals: icons for hidden items must not be in any visible list.

## Phase G5: Lighting and depth

- **Light that reaches the ground.**
  - Lit windows and doors throw a warm pool onto the ground in front of them, drawn in additive
    mode, once per lit building, scaled by dusk.
  - The Circle washes the ground violet, and the lantern post lights its own spot.
  - Window light is told apart by brightness and shape (the pool), never by hue alone.
- **Soft contact shadows.** A radial shadow sits under each building, tree, spirit and your Gruglin,
  in place of the hard ellipses. It is skewed a little away from the light, and the skew moves with
  the time of day.
- **A grade and a vignette.**
  - A multiply grade for time of day.
  - A gentle edge vignette, so the centre of the village is lit.
  - Fireflies only at dusk (they exist today; tie them to the light).
- **Optional day/dusk cycle (Andy picks):**
  - A: fixed dusk, lifting as you rebuild (as now, but with the new light; suggested default);
  - B: a slow cycle over about 10 real minutes, from day to dusk and back. Windows light up as
    dusk falls.

  Lite and Calm keep A. The cycle never carries meaning; it's mood only.
- **Skill-page vignettes** get the same contact shadows and grade, so the page matches the hub.
- **Files:** `js/hub.js` (a light pass after the sorted draw list, shadows in place of `ell`
  shadows), `js/rebuild.js` (lit spots per building: `BUILDS[].light`), `js/vignette.js` (the
  shared grade), `js/core.js` (`S.set.cycle` default), Settings in `js/ui.js`.
- **Test:**
  - The hub draws in under about 4 ms a frame on desktop with the light pass. Log `hubDraws` timing
    in test mode.
  - Lite skips the light pass (the test checks the flag).
  - Day and dusk screenshots at 375x812.
- **Risks:**
  - Additive gradients on a full-screen canvas are the biggest cost in this plan. Draw the light
    layer at half resolution into its own canvas, refresh it only when the view moves or every
    third frame, and skip it in Lite.
  - Dusk can't make text or tiles hard to read. The grade only touches the village canvas, never the
    UI.

## Phase G6: Screen transitions

- **Pages slide up** from the bottom bar (0.3 s ease-out with a tiny settle) over a soft dim of the
  village. Back slides them down. Switching tabs slides sideways in the order of the bar. Calm uses
  a 0.18 s fade.
- **Entering a board.** The tapped row's button flashes, the screen irises in to the board tray,
  and the tiles drop in column by column (Phase 1's ripple). Leaving runs the reverse: the result
  card stamps in, then an iris out to the page you came from.
- **The delve** opens with the door swinging and a fade to lantern-dark. Coming up the stairs fades
  to the village at dusk.
- **The village behind a page** keeps drawing for the 0.3 s of the slide. `pageCovers()` waits until
  the slide ends, then stops drawing as now.
- **Files:** `js/ui.js` (`openSheet` and `closeSheet` add and remove classes, then set `hidden`
  after `transitionend`), `css/style.css`, `js/main.js` (`pageCovers` timing), `js/board.js` and
  `js/delve.js` (enter and leave).
- **Test:**
  - `openSheet` then `closeSheet` leaves `#sheet` hidden even if `transitionend` never fires (use a
    fallback timer).
  - Rapid tab switching ends on the last tab.
  - Every existing test still passes, since they open and close sheets fast.
- **Risks:**
  - Race conditions in tests and fast taps. Test mode can skip transitions with a `body.notrans`
    class.
  - Text fields in Settings lose focus during a slide.

## Phase G7: Short and wide screens (foldable outer screens)

Andy's next phone is a foldable. Closed, its outer screen is about 466x678 CSS px (1398x2034 at 3x),
or about 466x590 once Safari's bars show: wide and short, not narrow. The parent session tested
v1.13.1 there. Nothing overflows, and boards and pages fit well (bigger tiles than at 375 wide).
Three things don't work:
- With the skill tray open, the hub gets only the top ~40% of the height.
- The delve map sits in a narrow centred column with 18–20 px floor tiles, too small to tap
  reliably. The tip card and the Wait button take the bottom third.
- At 280 wide (older fold outer screens), the status pill cuts to "Resti…" and item names on skill
  pages wrap onto 3–4 lines.

The fixes:
- **Delve map uses the full width.** The tile size comes from the space left after the HUD, aiming
  for a 44 px tap target. Where the floor is bigger than the screen, the view follows your Gruglin
  (and can pan) instead of shrinking the tiles. Fog and lantern drawing stay as they are.
- **Delve controls in a strip.** On short screens (height under about 700 CSS px), the tip card
  becomes a one-line pinned note that opens on tap. Wait and the other buttons share one bottom
  strip. On wide-and-short screens (aspect under about 1.4) they move to a side column instead.
- **A shorter skill tray** on short screens: two rows of chips, the rest scroll. A folded tray stays
  the now-training card, so the village keeps at least 55% of the height.
- **Narrow fallbacks (under 320 wide):**
  - short labels (`Rest` for `Resting`, skill names without the word "Level");
  - skill rows stacked: icon and name on one line, the buttons under them;
  - the status pill shows an icon plus a ring, with no text.
- **How:** CSS media queries on width, height and aspect, plus one `layoutClass()` in `js/ui.js`
  that sets `body.short` / `body.wide` / `body.narrow` on resize and on `visualViewport` changes
  (Safari's bars). The board and delve sizing read the same classes. No layout is hard-coded to a
  device.
- **Files:** `css/style.css`, `js/ui.js` (`layoutClass`, tray rows), `js/delve.js` (tile size and
  camera, the control strip), `js/hub.js` (the village's share of the height), the settings
  "preview frame" list (add 466x590 and 280x653 frames for testing on a computer).
- **Test:** add sizes to the test page: open the hub, a skill page, the Bag, a battle and a delve at
  375x812, 466x590, 466x678 and 280x653, and check that:
  - nothing overflows its box (`scrollWidth <= clientWidth`);
  - delve tiles are 44 px or more where the floor allows;
  - the folded tray leaves the village 55% or more of the height.

  Screenshot each size.
- **Risks:**
  - Delve camera code: the view following your Gruglin must not hide a monster that has spotted
    you. Keep the "!" spotted marker at the screen edge when off view.
  - `visualViewport` resize storms on iOS: debounce them.
- **Order:** it doesn't depend on the other phases. Andy decides where it goes. It could come first
  if he plays on the fold every day. The mockup has an optional 466x590 frame of the hub and the
  delve.

## Order and size

G1, then G2, then G3, which make the biggest difference to feel. G4 is the biggest job (it may
split into G4a and G4b). G5 is next, and G6 last, because transitions touch every screen and the
tests. Bump the version and write a changelog entry each phase. No spoilers.

## Choices for Andy (from the mockup)

**Decided (2026-12-16).** Andy chose **B chunky outlines** and the **B wooden token icon backing**.
He didn't answer the rest, so these defaults stand until he says otherwise:
- **Level-up:** A (the big moment) when something unlocks, B (the ribbon) otherwise.
- **Light:** fixed dusk.
- **G7 (short and wide screens):** right after G1. Andy plays on an iPhone Duo, so the closed-screen
  layout matters early.

The options as first offered:

1. **Outlines:** A fine, B chunky (suggested), or C chunky with a rim light.
2. **Icon backing:** A bare (suggested), B wooden token, or C parchment tag (or a mix).
3. **Level-up:** A big moment, B ribbon, or A only when something unlocks (suggested).
4. **Light:** fixed dusk (suggested) or a day-to-dusk cycle.
5. **Where G7 (short and wide screens) goes** in the order.

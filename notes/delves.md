# Delves

The turn-based dungeon floors from `PLAN_delves.md` ("the Deep Burrows"). All in `js/delve.js`, except the
door's building and art (`js/rebuild.js`). **Hidden until unlocked:** players reach delves through the burrow
door in Hollowburrow, which appears only after Thornback is beaten and two spirits are called (`delveOpen`).
Test mode also has the Settings button "Open a delve" and `__G.openDelve(seed)`.

## Status

- **D0** mockups: `mockups/delves_d0.html`; Andy picked C · Tabletop.
- **D1** map core: built 2026-12-14 (not pushed). Floors, fog, moving, the turn lock, the five
  monster kinds, stairs, and a bump opens the full battle board.
- **D2** encounters: built 2026-12-15 (not pushed). Ambush / Even / Jumped, skirmish boards, HP and
  charge carry-over, wounded monsters keep HP and dial, jump-after-fight.
- **D3** the delve loop: built 2026-12-15 (v1.10, not pushed). The door and its reveal, 3 floors and a boss
  floor, the haul and the bank, the staircase choice, fainting, the lantern, rewards, saving every turn.
- **D4** floor things: built 2026-12-15 (v1.11, not pushed). Chests (some guarded), springs, shrines and boons,
  traps, skill obstacles and hidden caches, spirit map powers, and the delve material Burrowglass with its gear.
- **D5** feel and balance: built 2026-12-15 (v1.12, not pushed). Delve sounds, step juice, first-sight pops, the boss's
  horn, the first-delve tutorial floor, and the numbers tuned with bot runs (`tests/sim.html`). The delve plan is done.

## State `D`

`D` is `null` when no delve is open. `openDelve(seed)` builds it and shows `#dwrap`;
`closeDelve()` clears it. Fields: `seed`, `floor`, `turn`, `g` (rows of `1` wall / `0` floor,
`DCOLS`×`DROWS` = 11×17), `stairs`, `px`/`py`, `mons`, `hp` and `charge` (yours, carried between fights), `haul`
(this floor's finds), `bank` (everything banked this run), `lamp` (steps of light left), `stirred`, `bossDown`,
`wait` (`'stairs'` while the staircase question is up), D4's `things` (from the seed), `used` and `spot` (thing ids used
or spotted on this floor), `pow` (spirits whose power was used on this floor), `ford`, `boons` (the whole delve), `roots`
(rooted tiles for the next board), `lmax` (this floor's lantern size), `tinfo` / `pinfo` (the thing or power card showing), `hand` (a test floor, never saved), `seen` and `lit` (one byte per tile), `rs`
(the monster random state), `path` (steps still to walk), `pend` (a fight about to open), `info`
(the monster whose card is showing), `L` (layout from `delveRender`), `fx` (pops). D5 adds `tut` (the first-delve tutorial run), `tips` / `coach` / `coachT`
(its coach notes), `bossSeen` and `saw` (thing ids already popped on this floor; not saved).

Monsters: `{id,type,kind,x,y,dir,ph}` (`type` is a kind from `DKINDS`, including `boss`) plus `awake`, `groggy` (a sleeper woken this turn), `next`
(its planned step), `stun`, `jump`, and once wounded `hp` and `until` (its attack dial).

Saving is under "The delve loop (D3)" below.

## Floor generation

`delveGen(seed, floor)` is pure and seeded (mulberry32, `dRand`). Up to 6 rooms (3–5 × 3–4, a
wall between any two), sorted top to bottom and each dug to the next with an L corridor, plus
sometimes one loop. The start is in a random room; the stairs are the room tile farthest from it.
A guard stands on a tile beside the stairs that doesn't cut the only way in; the others start at
least 6 steps (relaxed to 4, then 3) and 3 tiles from you, never beside each other. Floor 1 has
guard, wanderer, sleeper, chaser; floor 2 adds a slowpoke; floor 3 another wanderer. Floor 4 (`DFLOORS`+1) is
the boss floor: the guard's place goes to the boss (type `boss`, a Thornback), plus a sleeper and a wanderer. Foes are
existing ones only (mudslug, thornback, grubcrab by floor); delve-only monsters wait for D3+.

After the rooms and monsters, `dGenThings` adds the floor's things from its own random stream (so a seed's rooms and
monsters are unchanged from D3; see "Things on the floor" below).

`delveLoad(rows, mons, things)` builds a hand-made floor for tests (`#` wall, `.` floor, `>` stairs, `@`
you).

## Turns

`delveAct(dx, dy)` is one turn (a wait when both are 0). A wall costs no turn (bonk and a nudge).
Stepping into a monster starts a fight. Stepping onto the stairs builds the next floor at once.
Otherwise every monster steps in id order (`dMonsters`), then the fog (`dFov`) and the plans
(`dPlan`) update. Everything is deterministic for a seed (tested).

- **Fog:** tiles within `DSIGHT` (4.5) with a clear line (`dLos`) are lit; seen tiles stay
  remembered (dim); others are black. Monsters only show on lit tiles.
- **Plans:** `dPlan` works out each monster's next step at the end of the turn, so its arrow shows
  what it does if you wait. Chasers re-aim at wherever you step.

## Monster kinds

Each has a shape icon in a round badge (`DKINDS`); colour never carries the meaning.

| Kind | Rule |
| --- | --- |
| Wanderer ↻ | Picks a random free step or stays (planned a turn ahead, so its arrow is honest) |
| Chaser ‼ | Still until it is on a lit tile (it sees you), then steps along the shortest path every turn |
| Sleeper Zz | Still until you end a turn next to it (8 neighbours); it wakes with a "!" pop and chases from the next turn; its badge becomes "!" |
| Guard ⚓ | Never moves; hits you if you end a turn beside it (4 neighbours) |
| Slowpoke ⏳ | Every other turn; chases once it has seen you, otherwise wanders. Its arrow is hollow and dashed on rest turns |

Monsters never step onto the stairs. A monster you fled from (closed the board without winning)
skips its next step (`stun`), so you can back away.

## Moving and input

- **Tap a seen tile:** `delveWalkTo` finds the shortest path over seen tiles, around monsters you
  can see; the first step is taken at once, then one every `DSTEP` (0.13 s) in `delveTick`. Dots
  show the route and a ring the goal; an unreachable tap shows a cross and bonks.
- **Walking stops** when a new monster comes into view (it pops "!") or one is next to you.
- **Swipe** (over 24 px) or **arrow keys / WASD:** one step. **Wait** button, space or `.`: wait.
- **Tap a monster beside you** to bump it; **tap a far one** to read its card (`#dinfo`: kind,
  foe, rule and state) without taking a turn.

## Fights

A bump (yours, or a monster walking into you) sets `D.pend` (with its encounter, `dEnc`) and opens
`openBattle(kind)` after a short bump animation (0.18 s / 0.3 s). `dOpenFight` then sets
`B.delve = {id, who, enc}`, your HP (`D.hp`) and charge (`D.charge`), the monster's HP and dial if
it is wounded, and `B.skirm`. The result box hides "Battle again" and "Auto-hunt" for delve battles.
Island idle work keeps running underneath, as on any board.

- **Encounters** (`DENC`, `dEnc`): **Ambush ▲** when it is asleep, a sleeper still `groggy` (woken
  this turn, not moved yet), or its arrow points straight away from you (you bump its back): its
  dial starts +2. **Even ●** otherwise. **Jumped ▼** when it walks into you: dial −1 (at least 1).
  The word floats on the board, `#bsub` says it (`dBattleSub`), and on the map a monster next to
  you wears a tag (`dTag`: bright pill for Ambush, dark for Even) and its card says "Bump it now".
- **Skirmish** (`DSKIRM` = 6 moves): every kind but the guard (`dSkirms`). When the moves run out
  with both standing, the battle's `onTurn` calls `dSkirmEnd`: a "Skirmish over" box; the monster
  keeps `hp` and `until`. A wounded monster shows a small HP bar under its badge.
- **Full board:** the guard by the stairs (the elite) and the boss (`dStill` covers both: they never move).
- **After a board** (`delveAfterBoard`): `D.hp` and `D.charge` take the board's values (block
  resets). A win removes the monster (a puff). Fleeing (✕) keeps its HP and dial and stuns it for
  one step. Then every lit monster beside you (4 neighbours, not stunned) gets `jump`: its arrow
  points at you, and next turn it walks into you (Jumped) if you're still beside it. Step away and
  it carries on as usual.
- **Fainting** (`D.hp` 0): `dEnd('faint')` (below).
- HP never regenerates on the map; healing is Moss matches and Mendle (springs and food are D4).

## The delve loop (D3)

- **The door.** `BUILDS` entry `door` (`kind:'door'`, `reveal:1`, `hidden0`) at (−8, −0.8), tier from
  `delveOpen(s)`: Thornback beaten and two spirits, or `S.built.door` already set. Before that nothing is drawn
  (forest-ring trees there are always skipped, so the spot never changes). `vDoor` draws a grassy mound, a stone
  arch, the plank door ajar on dark steps, a lantern (its glow skipped with Lite) and, after a clear, the Elder's
  spine on a board. Tap: the door page (`HUB_SHEETS.delve`, `delvePageHTML`): the story, the party, Go down /
  Carry on / Give it up, and stats. The Map gets an arch pin and a card once it's open; it isn't listed as rebuilt.
- **The reveal** (`doorMoment`, from `checkBuilds`): held while a page covers the village or a box is open; then
  `V.pan` swings the view there over 1.4 s (a jump with Calm), dust (`VFXB`), `sfx('door')`, a banner and a toast.
  `builtNow` never marks the door, so an old save that qualifies gets the moment once.
- **Floors.** `DFLOORS` = 3, then the boss floor (`dBossFloor()`). Its stairs tile is the **hoard** (`dHoard`:
  a chest, chained with a padlock while `!D.bossDown`, open and glowing after). Stepping on it sealed returns
  `'sealed'` (no turn); open, `dEnd('clear')`. The boss: `DBOSS`/`dBossF()` (Thornback, 2× HP, +2 attack, 3× xp),
  set as `B.F` in `dOpenFight`; drawn 1.3×, badge ♛.
- **Haul and bank.** `bWin` sends a delve fight's drops to `dLoot` (the haul) instead of the bag. The stairs
  (`dStairs`): `dBank(dCache(floor))` gives the haul and the stairs cache to the bag, +3 bond per party spirit,
  `D.wait='stairs'` and the question box (`dStairsAsk`: ⬇ Go down / ⌂ Head home). `delveTick` asks again if
  the box was closed some other way.
- **Ending** (`dEnd(why)`: `home`, `clear`, `faint`, `leave`): a clear banks the hoard (20 shinies, 2 Embers; the
  first clear +30 shinies, +3 Embers, `S.delves.trophy`), counts `S.delves` (`runs`, `best` floor, `clears`),
  closes the delve and shows `dSummary` (brought home; left behind). ✕ on the map asks (`dQuitAsk`): Step out
  (`dStepOut`, the run waits in `S.delve` with `out:1`), Give up, Keep going. `dropDelve` gives up a waiting run
  from the door page.
- **The lantern.** `D.lamp` starts at `DLAMP` (80) each floor; every turn (not a wall bump) burns one
  (`dLampTick`). A toast at a quarter; at 0 `dStir`: sleepers wake, wanderers become chasers, `!` pops. HUD row
  `#dlamp`: a flame icon, a bar and words ("N steps of light", "Out: the dark stirs"); on the map the player's
  glow and flame shrink with it.
- **Saving.** `dSave()` after every turn, fight, board and floor: `S.delve = dSer()` (seed, floor, turn, position,
  HP, charge, haul, bank, lamp, the random state, `seen` as a string of 0/1, and every monster's state). The map
  itself is rebuilt from the seed. `delveResume(o)` rebuilds `D`; boot calls it when `S.delve` exists and wasn't
  stepped out of. A fight that was open when the app closed is dropped: you're back beside the monster.
- **Tips** never show over the map: `pumpTips` holds the queue while `D && !B` and puts back one that was showing.

## Things on the floor (D4)

Everything is seeded: `dGenThings(f)` adds `f.things` (`{id,t,x,y,...}`) and may dig the map and add a chest guard.
The save holds only which were used (`D.used`) or spotted (`D.spot`); `dOpenUsed` re-clears obstacles on resume.
Each thing is drawn as its own shape (`dThingDraw`) and has a symbol on its card (`DTH[t].ic`, `dThingCard`); colour
never carries the meaning. Only what you have seen is drawn (`dShows`: traps once spotted; caches with the Foraging).
Tap a far obstacle or a spotted trap for its card (no turn); tap a trap twice to step on it anyway.

| Thing | Where | What it does |
| --- | --- | --- |
| Chest 🧰 (box and latch) | 2 in rooms; 1 in the nook | Step on it: the loot (`t.loot`, seeded: shinies, Burrowglass, maybe an Ember or food) goes to `dLoot`, so a faint drops it. From floor 2 one room chest has a **guard** beside it (type `guard`, `m.ch` = the chest id): still, hits you if you stop beside it, a **skirmish** (`dSkirms`), richer loot |
| Spring ⛲ (stone ring, water) | 1 a floor, the boss floor too | Heals half your max HP, once. At full HP it waits (not used) |
| Shrine 🕯️ (pillar, star) | 1 on floors 1–3 | A box offers 3 boons (seeded, ones you don't have); pick one (`dBoonPick`) or "Not now" (it stays) |
| Bramble 🌾 / Rubble 🪨 | the nook's mouth or a shortcut | Grid value 2: blocks you, monsters and sight. Bump it with Woodcutting / Mining ≥ its level: cleared (takes the turn, you stay put, 5 × level xp). Too low: a toast says what it needs (and which spirit can help), no turn |
| Pool 🌊 (waves) | the nook's mouth | Grid value 3: blocks monsters, not sight. With Fishing ≥ its level (or Gloop's Ford) you walk across |
| Hidden cache ✖ (an X) | 1 on floors 1–3, any floor tile | Shown with Foraging ≥ its level, or once spotted; step on it to dig (loot to the haul, Foraging xp) |
| Traps ⚠ (root 🌱, pit 🕳️, alarm 🔔) | floor N has N, none on the boss floor | Hidden until spotted or stepped on. **Spotting:** at the end of a turn, an unspotted trap beside you is found with chance 25% + 1% per Foraging level (max 60%), seeded by seed, trap and turn (`dSpot`); walking stops, and walking routes then go around it. **Root:** 4 tiles rooted on your next board. **Alarm:** every sleeper wakes. **Pit:** −15% max HP (never below 1), the haul is banked ("your spirits caught your finds"), and you land on the next floor (`dPit`) |

- **Levels** (`DOBL`): 7, 11, 15 on floors 1–3 (the boss floor as 3).
- **Obstacles never block the stairs or the hoard.** A **nook** is a pocket dug behind a wall with only one way in, and
  the obstacle sits in that way; a **shortcut** is a wall between two stretches of floor at least 8 steps apart,
  opened and blocked. Both only add ways, so the start still reaches the stairs with every obstacle shut (tested over
  500 seeds × 4 floors, with guards in the way too). Monsters never step onto an unused chest, spring or shrine
  (`dBlocksMon`).
- **Boons** (`DBOONS`, each tied to a tile, shown with that tile's shape icon in the box and on the HUD): Heartgrain
  (Wood +50% damage), Bedrock (Stone double block), Tidewell (each Water tile heals 1), Deep Moss (Moss heals +50%),
  Tinkered (Junk charges spirits 0.05 a tile), Live Wire (Spark +50% damage). They last the whole delve; the battle's
  `onClear` calls `dBoonClear` in a delve.
- **Spirit map powers** (`DPOW`, `dPower(g)`): a button per party spirit on the HUD row `#dpow` (symbol and name; a used
  one is dashed, dimmed and ticked ✓). First tap shows its card, second uses it. Once a floor each, no turn. A power with
  nothing to do says why and isn't spent. Chopsy **Fell** (a bramble in sight), Clonk **Tunnel** (rubble in sight),
  Gloop **Ford** (pools this floor, once one is found), Mendle **Mend** (half HP), Pip **Lookout** (traps and caches
  within 6), Brakka **Shove** (a monster beside you, not the boss, back a tile; it skips a step), Sparkwick **Flare**
  (+25 light), Fernwhisk **Scout** (maps the floor, traps and caches too). The plan's example had Clonk shove; Clonk
  digs here (he is the miner) and Brakka shoves.
- **Burrowglass** 💠, the delve material: in chests, caches, the stairs cache from floor 2 (1) and the hoard (4, +4 on
  the first clear). The Tinker Bench makes **Burrowglass Ward** (shield, def 5, rank 2, Tinkering 10), **Fang**
  (weapon, atk 7, rank 3, Tinkering 14) and **Mail** (body, def 8, +15 HP, rank 2, Tinkering 16). Every piece you
  own adds 10 steps of light (`dLampMax`). All four stay hidden until the door opens (`DELVE_ITEMS`, `recHidden`).
  The Deepwood's rank-2/3 pieces come first in `ITEMS`, so they win a tie for the equipped slot.
- **The changelog** names delves only to players who have opened the door (`{t, delve:1}` lines, notes/ui.md).
- Calm stops the spring ripple, chest glint and cache sparkle; Lite skips the shrine glow.

## Drawing (look C · Tabletop)

`delveRender()` draws `#dcv` each frame while `D` is open (the island isn't drawn). `dLayout` fits
the 11×17 grid between `#dtop` and `#dbot` (tile height 0.8 × width, walls 0.3 × width tall), or beside `#dbot` when
it is a side column (`body.wide`). A tile is never narrower than `DTAP` (44 px, a reliable tap, PLAN_polish.md G7);
when the floor is bigger than that space the view follows your Gruglin (clamped to the floor's edges), and two fingers
or the mouse wheel pan it (`dPan`, in tiles, reset by your next step; a two-finger drag is never a tap or swipe).
`dEdge` pins the badge of a monster you can see but the view doesn't show at the edge of the map area, with a pointer
toward it ('!' once it is awake, Zz while it sleeps), so the camera never hides one. `D.L` keeps the area
(`ax, ay, aw, ah`) and whether it scrolls. On short screens (`body.short`) `#dtop` is two columns, Wait is smaller and
`#dinfo` is one line (line breaks hidden, ellipsis, "▾ more"; a tap opens it, new content closes it; a
MutationObserver sets `long`); the walking hint hides while the card shows. A
faint dashed edge shows the whole floor's size. Order: floors and stairs, lantern glow, route,
ground arrows and stay rings, then walls and sprites row by row, then arrows that will hit you
next turn (on top, so a sprite never hides them), kind badges, pops. Sprites borrow
`drawGruglin` / `drawFoe`; the player carries a lantern. `DTOPH` sets each foe's badge height.

## Feel (D5)

Entering runs the G6 door transition and leaving (`closeDelve`, `dStepOut`) a dusk fade (notes/ui.md "Screen transitions").

- **Sounds** (`js/audio.js`, all `d…` keys, the same WebAudio tone style as the rest): `dstep` (a soft footfall, now and
  then a lantern tinkle), `dbump` (you bump a monster or it jumps you), `dspot` (a monster or thing comes into view),
  `dstairs`, `dchest`, `dspring`, `dshrine` (the boon box and the pick), `dtrap` with `root` / `alarm` / `pit`, `dlow` (the
  lantern at a quarter), `ddark` (it goes out), `dboss` (the boss first seen), `dbossdown` (the chains fall off the hoard),
  `dclear` and `dfaint` (the end of a delve). Each has a buzz in `HAP`. Mute (`S.set.sound`) and the haptics setting work
  through `sfx` as for every sound. A sound never carries meaning alone: each comes with a pop, a toast or a box.
- **Step juice:** dust puffs behind your feet on each step; walls and jumps shake the map; a lantern at a quarter or less
  gutters (the flame and the light flicker, `dFlick`). **Calm** turns off the shake, the dust and the flicker; **Lite**
  turns off the dust.
- **First sight:** a chest, spring, shrine, obstacle or cache you see for the first time on a floor pops its symbol over
  it with a ping (`dSawNew`; traps already pop ⚠ when spotted). Things already in view when a floor starts or resumes
  don't pop.
- **The boss** is met once (`dBossSeen`, saved as `bossSeen`): its horn, a shake, ♛ over it, and a toast that says it
  never leaves the hoard and to heal up first. Walking stops.
- **Badges** slide aside when you stand on the tile just above a monster, so its kind badge never covers you.

## The tutorial floor (D5)

The first delve (`S.delves.runs` is 0 when you go down from the door; `enterDelve` → `openDelve(null, true)`) has a
hand-made floor 1 (`DTUTMAP`, `dTutFloor`): three rooms joined by corridors, the start at the bottom and the stairs at the
top. On it: a sleeping Mudslug near the start (an Ambush to learn), a wandering Mudslug in the middle room (its arrow), a
Mudslug guard by the stairs (it never moves), a chest, a spring, and a level-1 bramble closing a nook with a second chest.
No traps. Floors 2, 3 and the boss floor are generated as usual. `openDelve(seed)` without the flag (the tests, the Dev
button) never makes a tutorial.

**Coach notes** (`DTUT`, `dTut`): each shows once, in the card under the map (`#dinfo`, "🏮 First delve") when nothing
else is showing there, as its thing comes into view: how to walk, the sleeper and Ambush, the chest and haul, the
wanderer's arrow, the spring, the bramble, the stairs and guard, and (from turn 24) the lantern. A note stays up for at
least 2 turns before the next replaces it, and a new note stops walking with a soft `tip` sound. They are saved (`tips`,
`coach`, `coachT`), so a resumed tutorial carries on where it was.

## Delve notes (v1.13.2)

Every other floor (any floor that is not the tutorial floor 1) gets first-time notes (`DNOTE`, `dNote`) in the same card,
titled "🏮 Delve note". Each shows once per player across delves: it is stored in `S.tips` as `dc_<key>` (no save
change), so Tips off hides them and Replay all tips brings them back. Checked in order, one a turn, at least 2 turns
apart, each when its thing is in view: `boss` (the boss floor and hoard), `power` (a party spirit with a map power),
`shrine`, `guarded` (a guarded chest), `trap` (a spotted trap; how spotting works), `trap_root` / `trap_pit` /
`trap_alarm` (that kind spotted, or at once when you walk into one via `dNoteNow`; the pit's shows on the floor you
land on), `bramble` (marked seen when the tutorial's bramble note shows), `rubble`, `pool`, `cache` (once Foraging
notices it), `stairs` (bank, then deeper or home). Notes never stop walking, and one fades after 10 turns. Hand-made
test floors (`delveLoad`) skip them unless `D.noteOn` is set. Burrowglass gear has a hub tip (`glass`, notes/ui.md).

## Balance (D5)

Tuned with `tests/sim.html` (notes/testing.md "Balance sim"): real boards played by the best-move bot (the best move
60% of the time, otherwise a random one, spirits used when full), and whole delves by a map bot that explores the whole
floor, opens unguarded chests, picks a boon, drinks at a spring below half HP, bumps whatever is in its way head-on and
always goes deeper. No gear, Gathering 8, two spirits (Chopsy and Clonk). The map bot never sneaks up for an Ambush or
backs off, so it is a cautious estimate for a careful player. Repeat runs (no first-clear bonus).

**What a new delver looks like:** the door opens after Thornback (level 6) and two spirits, so combat skills around 7–10
(max HP 38–47, max hit 7–9) with gathering skills around 5–15.

**Before D5** (combat 8): a Grubcrab skirmish (210 HP) cost a third of your HP and left it with ~85 HP, three of them
stood on floor 2 or 3 (one as the stairs guard on both), and 13–15% of runs fainted on floors 2–3. The Thornback Elder
(196 HP, attack 6) was beaten in every bot run, for under a fifth of your HP. The lantern (80) was never close to out.

**The changes and why:**

| What | Was | Now | Why |
| --- | --- | --- | --- |
| Floor 2 foes (`DPOOL`) | Mudslug, Thornback ×2, Grubcrab (the guard) | Mudslug ×2, Thornback ×2 (a Thornback guard) | The Grubcrab is a level-12 foe; floor 2 is where new delvers fainted |
| Floor 3 foes | Thornback, Grubcrab ×2 (a Grubcrab guard) | Thornback ×2, Mudslug, Grubcrab (a Thornback guard) | One in four ordinary floor-3 monsters is a Grubcrab, never the guard |
| Grubcrab HP in a delve (`DHPM`) | 210 | 126 (60%) | A skirmish now gets it about half way; a second one finishes it |
| Thornback Elder (`DBOSS`) | 2× HP, +2 attack (196 HP, attack 6) | 4.5× HP, +5 attack (441 HP, attack 9) | Spirit charge carries into the boss fight, so a careful delver bursts it; now it is the run's real test |
| Lantern (`DLAMP`) | 80 steps | 70 steps | A thorough explorer uses ~30 steps a floor (90th percentile 50–57), so 70 still leaves room; the low warning now shows on slow floors |
| Skill walls and caches (`DOBL`) | 7 / 11 / 15 | 6 / 10 / 14 | New delvers' gathering skills sit around 5–15; they only guard optional loot, and a spirit's power opens any |

Kept as they were, with the reason:
- **Traps** (floor N has N; spot chance 25% + 1% per Foraging, max 60%; a pit costs 15% HP but drops you a floor with
  your haul banked; a root trap roots 4 tiles; an alarm wakes sleepers). A pit saves time, a root trap costs a few HP at
  most, and no run in the sim fainted to a trap. They stay a nuisance, not a threat.
- **Loot.** A repeat run brings home about 11–12 Burrowglass and ~65 shinies; the first clear adds 30 shinies, 3 Embers and 4
  more Burrowglass. The full set takes 24 (Ward 6, Fang 8, Mail 10), so about two or three runs, and Tinkering 10/14/16
  plus Iron bars and Grubcrab chitin gate it too. Generous, which suits a forgiving game; raise the costs if it goes too fast.
- **Skirmish length** (6 moves) and the full board for guards and the boss.

**Results with the D5 numbers** (40 runs each):

| Combat skills | Clears floor 1 | Reaches the boss | Wins the boss fight | HP lost in it | Faints | Lantern left a floor |
| --- | --- | --- | --- | --- | --- | --- |
| 7 (HP 38) | 100% | 98% | 92% (came in at 89% HP) | 18% of max | 8% (floors 3–4) | about 40 of 70 |
| 10 (HP 47) | 100% | 100% | 100% | 2% | 0% | about 43 of 70 |

So a new delver clears floor 1 every time, and the weakest door-openers (combat 7, no gear) win the boss about nine times
in ten and lose a fifth of their HP doing it, the run's one real scare. From combat 10 the delve is comfortable; the
later 5-floor delves (plan) are where stronger players get their test. Fight by fight at full HP and no charge, combat 7:
a delve Grubcrab skirmish wins half the time and costs ~9 HP (Even) and the boss board, uncharged, was won about 60% of the time at 4× HP (a little less at 4.5×), so
charged spirits and a spring before the boss matter.

**Floor time.** The map bot takes 25–45 turns, 2–3 fights and 4–10 board moves a floor. At 1 s a map turn, 4 s a board
move and 8 s to open and close each board, that is about 1.1–1.7 minutes a floor and 5–6 minutes a whole delve. The
plan hoped for 2–4 minutes a floor; floors were kept as they are (11×17 fits a phone screen whole), since a short
floor suits phone play, and people read, tap around and think longer than the bot. Andy can say if delves feel short.

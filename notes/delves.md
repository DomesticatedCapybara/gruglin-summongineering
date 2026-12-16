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
- Not built yet: D4 floor things, D5 feel and balance.

## State `D`

`D` is `null` when no delve is open. `openDelve(seed)` builds it and shows `#dwrap`;
`closeDelve()` clears it. Fields: `seed`, `floor`, `turn`, `g` (rows of `1` wall / `0` floor,
`DCOLS`×`DROWS` = 11×17), `stairs`, `px`/`py`, `mons`, `hp` and `charge` (yours, carried between fights), `haul`
(this floor's finds), `bank` (everything banked this run), `lamp` (steps of light left), `stirred`, `bossDown`,
`wait` (`'stairs'` while the staircase question is up), `hand` (a test floor, never saved), `seen` and `lit` (one byte per tile), `rs`
(the monster random state), `path` (steps still to walk), `pend` (a fight about to open), `info`
(the monster whose card is showing), `L` (layout from `delveRender`), `fx` (pops).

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

`delveLoad(rows, mons)` builds a hand-made floor for tests (`#` wall, `.` floor, `>` stairs, `@`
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

## Drawing (look C · Tabletop)

`delveRender()` draws `#dcv` each frame while `D` is open (the island isn't drawn). `dLayout` fits
the 11×17 grid between `#dtop` and `#dbot` (tile height 0.8 × width, walls 0.3 × width tall). A
faint dashed edge shows the whole floor's size. Order: floors and stairs, lantern glow, route,
ground arrows and stay rings, then walls and sprites row by row, then arrows that will hit you
next turn (on top, so a sprite never hides them), kind badges, pops. Sprites borrow
`drawGruglin` / `drawFoe`; the player carries a lantern. `DTOPH` sets each foe's badge height.

## Known gaps (for later phases)

- Grubcrab on floor 2+ is too strong for a new player; balance is D5.

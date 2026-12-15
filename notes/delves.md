# Delves

The turn-based dungeon floors from `PLAN_delves.md`. All in `js/delve.js`. **Hidden from
players:** D1 is reachable only through `__G.openDelve(seed)` and the Settings button "Open a
delve", which shows only in test mode (`?test`). The real unlock and its reveal are D3.

## Status

- **D0** mockups: `mockups/delves_d0.html`; Andy picked C · Tabletop.
- **D1** map core: built 2026-12-14 (not pushed). Floors, fog, moving, the turn lock, the five
  monster kinds, stairs, and a bump opens the full battle board.
- Not built yet: D2 encounters (Ambush/Even/Jumped, skirmishes, HP carry-over), D3 (floor count,
  boss, cash-out, lantern, saving, the unlock), D4 floor things, D5 feel and balance.

## State `D`

`D` is `null` when no delve is open. `openDelve(seed)` builds it and shows `#dwrap`;
`closeDelve()` clears it. Fields: `seed`, `floor`, `turn`, `g` (rows of `1` wall / `0` floor,
`DCOLS`×`DROWS` = 11×17), `stairs`, `px`/`py`, `mons`, `seen` and `lit` (one byte per tile), `rs`
(the monster random state), `path` (steps still to walk), `pend` (a fight about to open), `info`
(the monster whose card is showing), `L` (layout from `delveRender`), `fx` (pops).

Nothing about a delve is saved yet (D3 saves the seed, positions and HP each turn).

## Floor generation

`delveGen(seed, floor)` is pure and seeded (mulberry32, `dRand`). Up to 6 rooms (3–5 × 3–4, a
wall between any two), sorted top to bottom and each dug to the next with an L corridor, plus
sometimes one loop. The start is in a random room; the stairs are the room tile farthest from it.
A guard stands on a tile beside the stairs that doesn't cut the only way in; the others start at
least 6 steps (relaxed to 4, then 3) and 3 tiles from you, never beside each other. Floor 1 has
guard, wanderer, sleeper, chaser; floor 2 adds a slowpoke; floor 3+ another wanderer. Foes are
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

A bump (yours, or a monster walking into you) sets `D.pend` and opens `openBattle(kind)` after a
short bump animation (0.18 s / 0.3 s), with `B.delve = {id, who}`. `bClose()` in board.js calls
`delveAfterBoard(was)`: a won battle removes the monster (a puff); otherwise it stays, stunned.
The result box hides "Battle again" and "Auto-hunt" for delve battles. Island idle work keeps
running underneath, as on any board.

## Drawing (look C · Tabletop)

`delveRender()` draws `#dcv` each frame while `D` is open (the island isn't drawn). `dLayout` fits
the 11×17 grid between `#dtop` and `#dbot` (tile height 0.8 × width, walls 0.3 × width tall). A
faint dashed edge shows the whole floor's size. Order: floors and stairs, lantern glow, route,
ground arrows and stay rings, then walls and sprites row by row, then arrows that will hit you
next turn (on top, so a sprite never hides them), kind badges, pops. Sprites borrow
`drawGruglin` / `drawFoe`; the player carries a lantern. `DTOPH` sets each foe's badge height.

## Known gaps (for later phases)

- HP in the HUD is just `maxHP()`; fights don't carry HP yet (D2).
- Island tips (bag, battle follow-ups) can pop over the map after a fight (D3 should hold them).
- Grubcrab on floor 2+ is too strong for a new player; balance is D5.

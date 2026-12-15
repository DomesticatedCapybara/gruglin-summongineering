# Match-3 boards

## Where it lives

All in `js/board.js`. It is played while the idle game keeps running underneath. The board UI is
`#bwrap` in `index.html` (`#bhead`, `#bboard` with canvas `#bcv`, `#bfoot`, the fx canvas `#bfx`,
`#bresult`).

## Board object `B`

`B` is `null` when no board is open. `bOpen(sess)` builds it; `bClose()` clears it and saves.
Key fields: `mode` (`battle`, `focus`, `craft`), `grid` (`BN`×`BN` = 7×7 tiles `{t,sp,ob,en,x,y,...}`),
`phase` (`idle` when input is accepted), `moves`, `done`, `score`, `pend` (amounts still in flight),
`fl` (live flights), `L` (layout from `boardRender`: `ox`, `oy`, `cs`), `charge` (spirit charge).
Battles add `F`, `kind`, `ehp`, `php`, `pmax`; Focus adds `N` and `FOCUS_MOVES` (20) with
`FOCUS_STARS`.

## Turn flow

`bTrySwap(a,b)` checks the outcome first: an invalid swap bounces back and costs no move; a valid
one eases across. `boardStep(dt)` runs the phases: clear (`bStartClear`, specials, chains), collapse
(`bCollapse`), refill, cascades, then `bEndTurn()` (moves +1, `B.onTurn()`, shuffle if stuck).
`bFindMove`, `bAllMoves`, `bBestMove` find swaps (hints, tests). Input: `bPointer()` (drag-follow).
Extra phases: `prime` (a Prism storm shows its beams for 0.5 s, then fires) and `ko` (the foe topples
before `bWin`).

## Specials and combos

- **Made by** a match of 4 (line `h`/`v`), an L or T (`bomb`) or 5 (Prism, `orb`). The other matched
  tiles pull into the pivot (`t.pull`) as they pop; the special pops in at 1.6× scale.
- **Line blasts travel.** `bStartClear(runs,extra,o)` gives every cleared cell a pop delay
  (`t.popD`): `LINE_STEP` (25 ms) per cell from the line, behind a rocket in `B.rk` (`bRocket`,
  drawn by `bFxDraw` as an arrowhead on a bright streak). A chained special fires when its own
  delay runs out. Bombs add 50 ms and a ring.
- **Combos** (`bCombo`, two specials swapped; blasts centre on the cell the dragged tile lands on):
  Line+Line = cross; Line+Bomb = 3-wide cross; Bomb+Bomb = 5×5, then a 3×3 aftershock (`B.after`,
  fired when the board settles); Prism+Line / Prism+Bomb = `bStorm`: every tile of the other
  special's colour becomes that special (beams in `B.beams`), then they fire one after another;
  Prism+Prism = the whole board, rippling out. `COMBO_FX` holds each one's shake, hit-stop, glow,
  sound and word (the word, not a colour, names it).
- **Balance:** the `fired` count passed to `onClear` is capped at 4, and combos add
  `COMBO_BOOST` (cross 2, big cross and mega 3, storms and wipe 4). In battle that is damage
  ×1.3 to ×1.6; on Focus boards points ×1.5 to ×2. Before 1.4, `fired` had no cap, and a Prism
  storm would otherwise have out-scored Prism+Prism.

## Endings

- **Gruglin Rush** (`bRush`, Focus and Workshop boards): once the score reaches the 3-star mark
  (`FOCUS_STARS[2]`) with moves left, the `#brush` button shows. Tapping it locks input
  (`B.rushing`) and spends each move left on a line blast on a random tile, through the normal
  clear and `bEndTurn`, so every board's per-turn rules still run; the board then ends as usual.
  It plays 1.5× fast. Rush blasts don't count toward the "set off specials" bounty. It is
  opt-in because Focus boards never end with moves left on their own (quitting with ✕ does not
  rush, or opening and quitting would farm haul). Star thresholds are untouched, since the
  Rush only appears after 3 stars.
- **Battle knockout:** `bWon()` (in place of `B.won=true`) starts 1.1 s of slow motion: flights
  at 0.4× and the board at 0.35×. At the end of that turn `bKO()` enters phase `ko`: once the
  flights land, the foe zooms and topples (header sprite) for 0.9 s, then `bWin()`. Tapping ✕
  once the foe is beaten (`B.won`) still calls `bWin()`, so an impatient tap never loses the win.

## Flights

Matched tiles fly as icons to what they power (swords to the foe, shields to block, hearts to HP,
gear icons, spirit motes, score). `fxLaunch(cells,to,ic,amt,kind)` adds the amount to `B.pend` and
splits it across flights; `fxLand` takes each share off `B.pend` and applies it when it lands;
`fxStep(dt)` moves them, `fxRender()` draws them on `#bfx`. The state (`B.ehp`, `B.score`...)
changes at once; `bHUD` shows it minus `B.pend`, so bars move as flights land. `fxLaunch` returns
false when `B.L` is missing (board not drawn yet). After all flights land, `B.pend` must be back to
zero (tested).

## Modes

- **Battle** `openBattle(kind)`: foe tricks (`TRICKS`, `bTrick`), enemy attacks (`bEnemyAttack`),
  spirits (`bUseSpirit`), `bWin` / `bLose`, results in `bResult`. Winning unlocks auto-hunting.
- **Focus** `openFocus(kind)`: 20 moves on a gathering node, stars by score, `bFocusEnd`.
- **Craft** `openCraft(station,rid)`: orders and blueprints (`newOrder`, `newBlueprint`).
- Themes (`THEME`, `RART`, `bDrawThemed`) dress tiles per skill; colours always pair with a shape.

## Feel plan status

`PLAN_match3_feel.md` holds the agreed plan. Phase 1 (touch and motion) shipped in v1.2; Phase 2
(payoff: combat icons that fly) shipped in v1.3. Phase 3 (special combos, travelling line blasts,
Gruglin Rush, knockout slow motion) shipped in v1.4. Phase 4 (foe intents and weaknesses) is next. Update the plan's status line and this
section when a phase ships.

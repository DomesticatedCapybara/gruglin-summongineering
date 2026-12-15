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
(payoff: combat icons that fly) shipped in v1.3. Phase 3 (special combos and finale) and Phase 4
(foe intents and weaknesses) are next, one session each. Update the plan's status line and this
section when a phase ships.

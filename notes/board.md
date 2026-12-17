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
  special's type (same shape) becomes that special (beams in `B.beams`), then they fire one after another;
  Prism+Prism = the whole board, rippling out. `COMBO_FX` holds each one's shake, hit-stop, glow,
  sound and word (the word, not a colour, names it).
- **Balance:** the `fired` count passed to `onClear` is capped at 4, and combos add
  `COMBO_BOOST` (cross 2, big cross and mega 3, storms and wipe 4). In battle that is damage
  ×1.3 to ×1.6; on Focus boards points ×1.5 to ×2. Before 1.4, `fired` had no cap, and a Prism
  storm would otherwise have out-scored Prism+Prism.

## Endings

Opening and closing a board run the G6 iris (notes/ui.md "Screen transitions"); `bClose` returns to the page the board
was opened from.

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

## Foe intents and weaknesses

- **Intent** (`bIntent`, called from `bHUD`): `#bdial` sits on the portrait's corner (`#bport`)
  with a sword and the moves until the next attack (`B.until`); its ring fills as the attack
  nears. At 1 (`bWinding()`) it turns bright, grows and shows "!", and the header foe leans back
  and glows. `#bintent` under the HP bar holds chips: the trick that comes with the attack
  (`TRICK_IC`; `bNextTrick` shows `💥 ROOT SLAM` before Old Gnarl's 4th blow), ▲ weak tile ×2,
  ▼ resisted tile ½ (tile shape icons from `tileIconURL`), and Grubcrab's shell left. `#bsub` is
  empty in battle now. Chips are rebuilt only when their key changes.
- **Weaknesses** (`WEAK`, `bElMult(e)`): ×2 for the weak element, ×0.5 for the resisted one, on
  top of Spark's own ×2 (so a Spark-weak foe takes ×4 per Spark tile). Stone's block is not
  halved. Moss never hurts, so resisting Moss halves Moss healing. The sword label says
  `▲WEAK` or `▼resist` and the matching chip pings (`bPing`). `bBestMove` (the hint) prefers
  weak-tile matches a little.
- **Balance** (bot, 6 battles each, early levels; before → after): Mudslug 3.5 → 1.7 swaps,
  Thornback 7.8 → 5.5, Grubcrab 12.5 → 8.8; all won both ways. Three of six foes are weak to
  Spark, so weaknesses mostly make battles shorter: more forgiving, not less. The only new cost
  is half Moss healing against Bramblewolf and Old Gnarl.
- **The foe's hit** (`bEnemyAttack`): `B.lunge` (the header foe swells toward you), then either
  `B.slash` (three white strokes across `#bpbar`) plus `B.edge` (a red vignette scaled by
  damage / max HP) and a short hit-stop, or `B.clang` (a shield icon and ring on the block end of
  the bar, "CLANG!", the clang sound) when block soaks it. Drawn by `bAtkDraw` on `#bfx`.
- **Charged spirits:** `.bsp.full` gets a gold ring and a `TAP` badge; the corner badge is the
  tile shape that charges it (not a colour dot). `bUseSpirit` adds a hit-stop, a shake, the
  ability's name as a word and a ring of sparks, and damage, block and heal abilities fly from
  the portrait (`fxLaunch(..., {from})`).

## Board effects (Full / Calm)

`S.set.fx` (`'full'` or `'calm'`; new saves get `defaultFx()`, Calm when
`prefers-reduced-motion` is set). `bCalm()` turns off board shake, the hurt/glow/edge flashes, the
foe's white flash and hit jitter, and CSS pulses (`body.calm`); flights take 0.6× as long.
Hit-stops, words and sounds stay.

## First-time tips on boards

`combo`: the first time two specials sit side by side at the end of a turn (`bComboTip`), a tip
explains combos and the pair wiggles toward each other (`B.hint`). `foeread` follows the first
`battle` tip and explains the dial and ▲/▼. While the Gruglin Rush button shows, tips move to the
top of the screen (`#tip.up`) so the button stays reachable.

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
  In a delve (`B.delve`) the delve code sets HP, charge, the dial and `B.skirm` after opening;
  `onTurn` ends a skirmish through `dSkirmEnd` and `#bsub` shows `dBattleSub()` (notes/delves.md).
- **Food on Hunt boards** (v1.26, `bEat` in `onTurn`): after each move, below 45% HP, you eat your best food from the
  Bag (`healOf`), one a move, with a float and the `eat` sound. Not in delves (their HP and springs are their own).
- **Board numbers:** `FOES[k].board` overrides the foe's numbers on a Hunt board only (`openBattle` merges it when no
  delve is open); the idle fight and delves keep the base numbers.
- **Focus** `openFocus(kind)`: 20 moves on a gathering node, stars by score, `bFocusEnd`.
- **Craft** `openCraft(station,rid)`: orders and blueprints (`newOrder`, `newBlueprint`).
- Themes (`THEME`, `RART`, `bDrawThemed`) dress tiles per skill; colours always pair with a shape.

## Feel plan status

`PLAN_match3_feel.md` holds the agreed plan. Phase 1 (touch and motion) shipped in v1.2; Phase 2
(payoff: combat icons that fly) shipped in v1.3. Phase 3 (special combos, travelling line blasts,
Gruglin Rush, knockout slow motion) shipped in v1.4. Phase 4 (foe intents, weaknesses, charged spirits, the foe's hit, Full/Calm effects)
shipped in v1.5. All four phases are done. Update the plan's status line and this section when
a phase ships.

## First Thornback (guide phase 4)

The guide's first real fight (PLAN_guide.md h3) is a Hunt battle board. Tuned with `tests/sim.html?only=hunt` (60 boards
a row, the bot taking the best move 60% of the time) at the levels a guided player had at that step in the fresh-save
playtest (Attack 2, Strength 1, Defense 1, Vitality 1: 20 HP, max hit 3). The board numbers went from the idle
fight's hp 28 (board 98), atk 4 to `board:{hp:50,atk:8}` (board 175):

| Kit | Before | After |
| --- | --- | --- |
| Bare (no gear or food; Chopsy and Clonk) | 80% | 20% |
| Shiv and Buckler only | 100% | 38% |
| 5 Roast Mudfish only | 97% | 37% |
| Gloop only (Clonk and Gloop) | 78% | 30% |
| Shiv, Buckler, food (Chopsy and Clonk) | 98% | 58% |
| The full kit (Shiv, Buckler, food, Clonk and Gloop) | 100% | 68% |
| The full kit with a Grubroot Hash | 100% | 73% |

"Before" already counts eating on boards (new in v1.26; before that food did nothing on a board). A lost board costs
only the food eaten and gives the faint recovery goal. Knock-on: none for idle Thornback hunting or delves (they keep
hp 28, atk 4).

## Grubcrab board (v1.27)

The Grubcrab shows once a Thornback is beaten. On its idle numbers (hp 60, board 210, atk 8, def 10) its board was no
harder than the tuned Thornback, so it got `board:{hp:75,atk:11}` (board 263). Idle Grubcrab hunting and delves keep
hp 60, atk 8. `?only=hunt&foe=grubcrab&runs=40`, wins with the full kit (Shiv, Buckler, 5 Roast Mudfish, Clonk and Gloop)
and bare-handed, at levels (attack, strength, defense, vitality) from right after the first Thornback onwards:

| Levels | Thornback, full kit | Grubcrab before, full kit / bare | Grubcrab after, full kit / bare |
| --- | --- | --- | --- |
| 3, 2, 2, 2 | 85% | 93% / 15% | 45% / 0% |
| 5, 3, 3, 4 | 95% | 95% / 33% | 60% / 30% |
| 7, 4, 4, 5 | - | 98% / 68% | 57% / 5% |

40 boards a row is noisy (a second run with `&tb=75,11` gave 30%, 60% and 75% with the full kit): read it as "about
even with the kit a few levels on, a stretch right after the first Thornback, poor bare-handed".


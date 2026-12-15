# Match-3 feel plan: tactile, satisfying, interesting

Written 2026-12-14. Goal: make the battle, Focus and Workshop boards feel as good in the hand
as the genre leaders, and give battles more to think about. One phase per session.

## What the leaders do (and what we borrow)

| Game | What it does best | Borrow |
| --- | --- | --- |
| **Royal Match** (No. 1 match-3 by revenue in H1 2026) | Fast, snappy swaps; short, punchy special animations; specials made from clear, learnable shapes; boosters combine into bigger effects; leftover moves turn into a celebratory finale | Swap timing and easing, special + special combos, the end-of-board finale |
| **Candy Crush Saga** (No. 2–3) | The special-candy combo grid (striped + wrapped, colour bomb + anything); "Sugar Crush" finale; a rising musical scale on cascades; a gentle idle hint | The combo table, the cascade scale (we already do a version), hint wiggle |
| **Royal Kingdom** (fastest-growing in the top 10) | The same feel as Royal Match, plus stronger tile-landing bounce and particles | Landing squash and per-material debris |
| **Puzzle Quest / Gems of War** | Matches fuel your character; foes have weaknesses; you plan around what the foe will do next | Matched tiles fly to their target, foe weaknesses, showing the foe's next move |
| **Empires & Puzzles** | Matches send troops at a chosen foe; hero portraits glow when charged and fire on a tap | Visible charge travelling to spirit portraits, a strong "ready" glow |

The common thread: **every match visibly goes somewhere and does something**, effects grow with
the size of the play, and the player can always read what happens next.

## Where our boards are today

Code in `index.html` (match-3 section from about line 1290).

Already good:
- Tiles fall with gravity.
- Cascades raise the sound's pitch, and big combos get slow-motion and a word ("GRUGTASTIC!").
- There is screen shake, haptics on Android, an idle hint after 6 s, and spirit charge.
- Each element has its own shape as well as its colour, which suits Andy's colour blindness.
- Foe tricks (spikes, shell, rot, roots) and themed boards already add variety.

Gaps, roughly by impact:
1. **Nothing travels.** Damage, healing, block and spirit charge appear as numbers at once.
   The tiles just fade (`bStartClear`, `onClear`).
2. **Special + special doesn't combine.** Swapping two specials fires each one on its own
   (`boardStep`, `ta.sp&&tb.sp`), so a line and a bomb together are no better than apart. In the
   leaders, combining specials is the most exciting move in the game.
3. **The swipe doesn't feel physical.** The swap fires as soon as the finger passes 35% of a cell.
   The tile never follows the finger, and swaps move at a constant (linear) speed (`bPointer`,
   `boardStep`).
4. **Pops are generic.** Every element pops the same way and makes the same square particles.
   Special tiles appear without a build-up, and line blasts clear the whole row instantly.
5. **Landings are flat.** No squash, no settle and no landing sound.
6. **Battles are hard to read.** The foe's next trick and its attack only show as text in
   `#bsub`. Foes have no weaknesses, so every match is worth the same.
7. **Endings are anticlimactic.** Leftover moves on Focus boards are wasted. A battle win cuts
   straight to the result box.

## Phase 1: Touch and motion (tactile)

- **Drag follows the finger.** While dragging, the held tile slides toward the finger, up to
  about 0.45 of a cell, with a little resistance, and its neighbour slides the other way.
  Release past half a cell to swap; release earlier to spring back. Taps still work.
- **Eased swaps.** Fixed-time swaps (about 0.11 s) with ease-in-out instead of linear movement.
  An invalid swap goes about 60% of the way and bounces back with an overshoot (ease-out-back)
  and a soft "bonk". Swap-back is about twice as fast as a swap.
- **Lifted selection.** A selected tile scales to 1.12, gains a drop shadow and idles with a
  slight wobble, instead of only getting a stroke.
- **Landing squash.** When a falling tile lands, it squashes (about 1.12 wide, 0.86 tall) and
  springs back. Columns start falling a few milliseconds apart (left to right), so the board
  ripples. A quiet tick plays per landing, limited so it doesn't stack.
- **Hint wiggle.** The idle hint (6 s → 5 s) rocks the two tiles toward each other, and prefers
  moves that make a special.
- **Done when:** swaps feel springy on a phone, nothing stutters, and the `__G` test hooks
  (`bTrySwap`, `boardStep`, `bAllMoves`) still pass.

> **Status:** Phase 1 shipped in v1.2. Phase 2 shipped in v1.3 with combat icons:
> - Swords fly to the foe, shields to your block, hearts to your HP, and spirit motes to their
>   portraits.
> - Gear that fires sends its own item icon (for example 🗡️ crit, 🛡️ block, 🦺 heal).
> - A key under the battle board shows which tiles give which icon, and which tiles your gear
>   enchants.

> **Phase 3 shipped in v1.4:** all six combos (each with its own word, sound, shake and hit-stop),
> line blasts that travel as rockets, tiles that pull into a new special, a 3-star "Gruglin Rush"
> button that turns moves left into line blasts, and a slow-motion knockout with a topple.
> Focus boards never end with moves left on their own, so the Rush is opt-in once 3 stars are
> reached; star thresholds needed no retune. Balance notes: notes/board.md "Specials and combos".

> **Phase 4 shipped in v1.5:** foe intents (an attack dial on the portrait that winds up at 1, a
> trick chip, `💥 ROOT SLAM` before Old Gnarl's 4th blow), weaknesses from the table as ▲/▼ tile
> icons, charged spirits with a gold ring, TAP badge and an ability that flies from the portrait
> with a hit-stop, and the foe's hit (lunge, slash across the HP bar, edge flash, shield clang).
> The Full / Calm board-effects setting from "Accessibility and settings" shipped with it.
> Open question for Andy: Moss never deals damage, so for the two foes that resist Moss
> (Bramblewolf, Old Gnarl) resisting it halves Moss healing instead. Balance notes:
> notes/board.md "Foe intents and weaknesses".

## Phase 2: Payoff (satisfying)

- **Tiles fly to their target** (the biggest single win). On a battle board:
  - Damage tiles fly as small glowing shards to the foe portrait (`#bsprite`). The foe's HP
    drops, it flashes and shakes, and the hit sound plays on impact, not on the match.
  - Moss flies to your HP bar and Stone to your block number.
  - A matched tile in a spirit's colour sends a mote to that spirit's portrait, whose ring fills
    on arrival.
  - On Focus and Workshop boards, target tiles fly to a haul counter that ticks up.
  - Keep the flights short (0.25–0.4 s) and staggered. Apply all effects at the end of the
    turn, so the rules don't change.
- **A pop for each element.** Each element bursts in its own way: Wood splinters, Stone chips,
  Water splashes, Moss leaves, Junk springs out bolts, Spark gives star sparks. Each pop opens
  with a one-frame white flash and a small ring. Particles keep their shapes in Lite mode, just
  fewer of them.
- **Sound for each material.** Each element gets its own short synthesized sound: wood knock,
  stone clack, water bloop, leaf rustle, junk clank, spark chime. These play over the existing
  cascade scale, which stays. Line blasts whoosh, bombs thump, the Prism rises in pitch.
- **Hit-stop that grows with power.** Freeze for about 40 ms on a special and about 80 ms on a
  combo or a big spirit ability. Shake grows with the size of the play, and no shake is added
  for small matches (memory: effects grow with power).
- **Done when:** a three-cascade turn reads clearly as "my tiles went there and did that",
  without slowing a normal turn by more than about 0.3 s.

## Phase 3: Specials worth chasing (satisfying + interesting)

- **Building a special.** On a match of 4 or more, the matched tiles pull into the pivot tile
  over about 0.15 s, then the special pops in at 1.6× scale (Royal Match).
- **Line blasts travel.** A rocket crosses the row or column and clears tiles one after another
  (about 25 ms per cell).
- **Special + special combos** (swap two specials):

  | Swap | Effect |
  | --- | --- |
  | Line + Line | A cross: the full row and column |
  | Line + Bomb | A three-wide row plus a three-wide column |
  | Bomb + Bomb | A 5×5 blast, then a second, smaller blast |
  | Prism + Line | Every tile of that colour becomes a line blast, then they all fire |
  | Prism + Bomb | Every tile of that colour becomes a bomb, then they all fire |
  | Prism + Prism | Clears the whole board (as today), with a bigger show |

- **Finale.** When a Focus or Workshop board ends with moves left, each move left turns a random
  tile into a line blast and fires it, adding haul ("Gruglin Rush!"). A battle win gets slow
  motion and a zoom on the final blow, and the foe topples before the result box opens.
- **Done when:** each combo has a test through `__G` (put two specials next to each other, swap
  them, check which cells clear), and the finale adds haul without breaking the star thresholds
  (`FOCUS_STARS`). Retune the thresholds if it does.

## Phase 4: Battles worth thinking about (interesting)

- **Foe intent.** Next to the foe's portrait, show what it does next as an icon plus a number:
  the attack countdown on a big dial, and an icon for its next trick (spikes, shell, rot, roots,
  howl). Like Slay the Spire's intents, the player plans their move around it. When the
  countdown hits 1, the foe winds up: it glows and leans back.
- **Weaknesses.** Each foe takes double damage from one element and half from another, shown as
  small shape icons, so colour is never needed.

  | Foe | Weak to | Resists |
  | --- | --- | --- |
  | Mudslug | Spark | Water |
  | Thornback | Water | Stone |
  | Grubcrab | Spark | Stone |
  | Bramblewolf | Wood | Moss |
  | Rotstump | Spark | Wood |
  | Old Gnarl | Spark | Moss |

  Grubcrab's crack-the-shell bonus for Spark stays.
- **Charged spirits look ready.** A full spirit portrait pulses with a gold ring and gets a
  "TAP" badge. Its ability should play like a special: tiles flying, a sound, a hit-stop.
- **The foe's attack lands on you.** The foe lunges, a slash crosses your HP bar, and the screen
  edges flash red (scaled by damage). A blocked hit makes a shield "clang" instead.
- **Done when:** a new player can say what the foe will do next without reading `#bsub`, and
  matching a foe's weakness feels like a real choice.

## Accessibility and settings

- **Board effects setting:** Full / Calm. Calm turns off shake and flashes and shortens flights.
  It is on by default when the device asks for reduced motion (`prefers-reduced-motion`).
- Keep the rule that every new signal (weakness, intent, ready) uses a shape or icon as well as
  colour.

## Workflow notes

- **Where to edit:** the game is one file. Decide which copy is the source: the repo folder or
  the claude.ai artifact. The repo is simplest: edit here, test in the browser pane through
  `.claude/launch.json` ("gruglin"), push to update the GitHub Pages link, and republish the
  artifact if you still want it on claude.ai.
- Bump `VERSION` in `index.html` each phase. `sw.js` already fetches the page fresh, so its
  cache name only changes when files are added.
- Test on a real phone after Phases 1 and 2. Feel can't be checked from a desktop browser.

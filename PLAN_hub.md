# Plan: the village hub (from overworld to menus)

**Status:** agreed (2026-12-14). H0 is done: Andy picked mockup C (see "Andy's answers"). **H1 is built (v1.6, 2026-12-14):**
the village hub, skill pages, Hunt and Map lists, the bottom bar and the save migrate (notes/ui.md "Village hub").
Andy then chose not to wait for the island feedback and to take the hub live. **H2 is built (v1.7, 2026-12-14):** animated
vignettes on every skill page and Hunt row, every summoned spirit at work in the village, the now-training chip and
the folded-tray card (notes/ui.md "Village hub"). **H3 is built (v1.8, 2026-12-15):** the village starts in ruins and
rebuilds with progress, the repair moment, spirits at home in their buildings, upgrades in the scene, and a drawn
Map (notes/ui.md "Rebuilding"). **H4 is built (v1.9, 2026-12-15):** a repair and an upgrade sound, new art for the
Lean-to, Quarry Shack, Well and Scout's Camp, a curved move-in, livelier party spirits, upgrades moved to level 20,
the Map no longer counts what's left, and the dead island code is swept (notes/ui.md "Polish (H4)"). The hub plan is
done; delves D3 (the door in the village) is next.

**Left for H3 from H2:** the village is still run down everywhere (no rebuilding yet), and spirits work at fixed
spots whether or not their building exists; H3 can move each spirit into its rebuilt building. Upgrades (a better
tool, a built station) don't show in the scene or the vignettes yet. The vignette ground is one generic block per
skill: the Deepwood only changes its colours, not its layout. Spirits in your party still stand beside you in a
plain pose rather than joining your task.

**Defaults chosen in H3 (the plan left these open; change any if Andy prefers):**
- Skill buildings (the four workshops, the Lean-to, Quarry Shack, Well, Moss Garden) come back at skill level 5 and
  are upgraded at 15. Burrows come back when restored (as before). The Scout's Camp appears at the Rootway gate once
  it is cleared. The Circle's stones rise one per spirit called.
- A workshop's station stays usable in the open among the rubble, so refining works from the start.
- Each spirit has one home building (Chopsy the Lean-to, Clonk the Quarry Shack, Gloop the Well, Mendle the Garden,
  Sparkwick the Smelter, Pip the Tinker workshop, Brakka the Watch Burrow, Fernwhisk the Camp). With no home it
  drifts round the Circle; its job still pays (nothing is taken away).
- The Summoning Circle starts dim rather than cold, because the intro says it "still hums".
- Saves from v1.6 and v1.7 get their buildings at once, quietly (save v4), with no burst of repair moments.
- The Map is one drawn parchment map plus the place cards, not a pannable map; the Bogroad isn't on it (not found).

**Left for H4 from H3:** a real sound for the repair moment (it reuses the summon chime; upgrades use "rise"); the
building art is first-pass canvas shapes (the Lean-to, Quarry Shack and Camp most of all); the spirit's glide in is
a straight line; balance of the level 5 / 15 thresholds is untested on a real run; spirits in your party still
stand beside you in a plain pose; the vignette ground is still one generic block per skill; the old `station` and
`skills` sheets and the island drawing code are still there for the dead-code sweep; and the Map's pins open
cards but the map doesn't zoom.

**Done in H4:** the repair moment has its own sound (`repair`, and `upgrade`); the Lean-to, Quarry Shack, Camp and
Well are redrawn in the mockup C style; the move-in follows a curve with hops; party spirits face you, bob in time
and send motes of your task's material; the dead-code sweep (island renderer, ground cache, camera, companions,
particles, pathfinding, `travel`, the `station`, `skills` and `foe` sheets); the Map shows "Rebuilt n" with no total.
**Merging delves-d2 after H4:** both branches change the `window.__G` hooks line in `js/main.js` (D2 adds its hooks; H4
drops `travel` and `interact`, which no longer exist). Keep D2's line and delete `travel,` and `interact,` from it.
**Balance:** estimated from the XP curve and idle rates with no gear or spirits, a gathering skill reaches level 5
in about 1 minute (kept: the first rebuild should come early), 15 in about 7 and 20 in about 12 minutes. With
upgrades at 15 the whole village was done within the first hour or so and then stood still for levels 15 to 60, so
upgrades moved to 20, in step with each skill's third node tier; anything a v1.8 save had upgraded stays upgraded.
Not yet checked on a real phone playthrough.

**Left after H4 (not blocking):** ~~the vignette ground is still one generic block per skill (only the colours
change in the Deepwood)~~ **done (2026-12-15, branch hub-leftovers):** each skill page has its own scene (the grove, the
quarry, the pond, the meadow, four workshop interiors and the stone ring at dusk), with the skill's building in it;
~~the Map doesn't zoom~~ **done (same branch):** pinch, wheel or double tap zooms the Map, drag pans it, and the pins keep
their size and stay tappable (notes/ui.md "After H4"). Still open: the Moss Garden and the workshops keep their H3 art
(they already matched the mockup), and the level 20 upgrade wants a real playthrough to confirm.

**The idea, in Andy's words:**
- "The main screen would show our main Gruglin as well as the selectable skills, clicking the
  skill would take you to that skills menu. You can choose what you want to train on. This hub
  area would be the main focus when not in the match 3/combat etc. This is where you would see the
  upgrades, your summoned Gruglins working etc."
- "The main menu/hub area could be a mockup of a run-down Gruglin village."
- "When training you should see the Gruglin in the overworld environment working that skill, a
  vignette of what would have been seen in our original version."

**Why:** the game now centres on its match-3 boards. Walking across islands to reach a tree is
travel with no decisions in it, and it costs taps on a phone.
- A hub gets you from "I want to chop" to training, or to a board, in two taps.
- Progress reads better as lists ("next unlock at level 8").
- New content becomes a row in a table instead of something placed on a map.
- The delves (PLAN_delves.md) become the one place where you move through space, which makes them
  feel special.

The structure borrows the menu-driven idle genre: a skill list, a page per skill and actions you
choose. Original art and names only.

## The hub: Hollowburrow, run down

Phone portrait, top to bottom:

1. **The top bar,** as today: name, level, HP, Spirit Surge and Settings.
2. **The village scene** (about half the screen): an isometric scene of Hollowburrow in ruins,
   drawn with the island art that exists today.
   - **Your Gruglin** stands in the middle by the Summoning Circle. While training, a small
     "now training" chip shows the skill icon and a progress ring.
   - **Each summoned spirit works at its own spot,** using the same working animations as the
     overworld: Chopsy hacks at a stump, Clonk chips at a rock, Gloop fishes the well, Mendle tends
     a garden patch, and Sparkwick fires the smelter. The village fills up as you summon more.
   - **Stations are buildings:** the Grub Smelter, the Sawbench, the Cookpot, the Tinker Bench
     and the Summoning Circle. Tapping one opens its page.
   - **Upgrades show in the scene:** a better tool, a built station, a repaired roof.
3. **The skill buttons,** in their groups: Gathering (Woodcutting, Mining, Fishing, Foraging),
   Refining (Smelting, Carpentry, Cooking, Tinkering), Combat and Summoning. Each button shows the
   skill's icon, its level and a thin XP bar.
4. **The bottom bar:** Bag, Gruglins (the spirits), Hunt (fights), Map (places), and Play, which
   jumps to a board.

### Rebuilding the village is the progress you can see
- The village starts as rubble: broken roofs, empty workshops, a cold Summoning Circle.
- As you level up, summon spirits and finish goals, buildings get repaired. A repair is a short
  moment of building dust, a chime and the spirit moving in.
- **This is the story told in pictures:** the last Gruglin brings the warren back to life.
- **Surprise reveals still apply.** Rubble is just rubble: it never shows what will be built
  there. A new building's purpose is shown only when it's rebuilt. The delve door appears only
  when delves unlock (PLAN_delves.md D3).

## Skill pages

Tapping a skill, or that skill's spot in the village, opens its page:

1. **The vignette** at the top: your Gruglin working that skill in the overworld setting where it
   used to happen, such as chopping a Twiggle Tree in the grove or casting into Murky Ripples. It
   reuses the island art, the node art and the working animations. When you're training something
   else, the vignette shows the chosen node waiting.
2. **The level,** XP to the next level, and the next unlock ("Mossy Oak at Woodcutting 8").
3. **The list of things to train** (nodes for gathering, recipes for refining), grouped by place
   (the home grove, the Rootway, the Deepwood). Each row shows the item, the level needed, the time
   and the XP, with two buttons:
   - **Train:** works it idly, as tapping a node does today. Only one thing trains at a time, as
     now.
   - **Focus:** plays that node's match-3 board for a burst.
   - A locked row shows its level as a padlock and a number. A place that hasn't been found yet
     isn't listed at all.
4. **The spirit for this skill,** if summoned: its portrait, its passive and its bond level.

## Other pages
- **Hunt:** foes listed by place, each with its vignette (the foe in its habitat), level, drops
  and a Fight button that opens the battle board. Phase 4's intents and weaknesses work unchanged.
- **Map:** an illustrated map of the places you've found, such as Hollowburrow, the Rootway, the
  Bogroad and the Deepwood. It replaces walking:
  - Tapping a place shows what's there: its nodes, foes and stations.
  - Clearing a way (such as the Rootway: "Woodcutting 10, 10 Mossy Oak Logs and 2 Thorns") is a
    button on the map.
  - Places you haven't discovered stay hidden.
- **Gruglins, Bag and Settings** stay as today's sheets.

## What changes in the code
- **Kept as they are:** saves, skills, items, recipes, the idle timer and offline catch-up, goals,
  spirits, every board and the delves.
- **Retired:** free walking on the islands (tap-to-walk, pathing, island travel). Walking now
  happens only in delves.
- **Reused:**
  - the island and node art (`js/render.js`) for the vignettes and the village;
  - the working animations for the Gruglin and the spirits;
  - the sheets in `js/ui.js`.
- **Saves:** the position and island fields stop being used. A `migrate` step keeps old saves
  loading (notes/saves.md).
- **Tips and goals** that say "tap the tree" or "walk to" are rewritten for the hub.

## Build phases (one fresh session each)

| Phase | Builds | Done when |
| --- | --- | --- |
| **H0 Mockups** | Mockups on real game frames, beside today's island screen: the village hub (run-down and half-rebuilt), a skill page with its vignette (Woodcutting), and Hunt. Two styles of village: a dense diorama, and a sparse scene with more room for buttons | Andy picks a style |
| **H1 Hub and skill pages** | The hub screen and skill pages, wired to the actions that exist today; Train and Focus; the bottom bar; walking retired; save migrate; tips rewritten | The whole game plays from the hub with no walking. Tests cover training, Focus, a fight and an old save loading |
| **H2 Living village** | Vignettes on skill and Hunt pages; spirits working in the village; the now-training chip | Every skill has a vignette, and every summoned spirit is visibly at work |
| **H3 Rebuilding and the map** | Rubble to rebuilt buildings as progress; the repair moment; the Map page with places and clearing ways; reveals | A new save starts in ruins and rebuilds through play. Nothing hints at what's locked |
| **H4 Polish** (done, v1.9) | Feel and sound pass, balance, removing dead overworld code (a dead-code sweep), What's new | The test page prints TEST OK. Old code is gone |

**Order with the delves:** delves D2 (encounters) doesn't touch the world and can go any time.
D3 places the delve door on the home island, so do H1 before D3 and put the door in the village.

**Size:** about the same as the delves. H1 is the big switch; H2 and H3 are mostly art.

## Andy's answers (2026-12-14, after the first H0 mockups)

- **Rebuilding:** yes, the village starts in ruins and buildings come back as you play.
- **Walking:** no free walking on the hub; tap the village to open things.
- **Map page:** an illustrated map of the places you've found.
- **Timing:** wait for the new player's island feedback before starting H1.
- **Style: mockup C, picked by Andy.** First, neither A (dense diorama) nor B (sparse scene). Both were too crowded. Andy wants
  the village to be a **pinch-and-zoom area** with room between things, and it shouldn't look like
  it floats **in a void**: the land carries on past the edges of the screen. Mockup C in
  `mockups/hub_h0.html` does this: a pannable, pinch-zoomable village in forest that fades off
  at the edges, icon pins when zoomed out and names when zoomed in, and a skill tray (compact chips)
  that folds down to the now-training card.
- **Gruglins are not a refined, tidy folk.** The village should look organic: huts built where the
  land lets them, at odd sizes and angles, worn paths that wind and branch, never a grid. Mockup C
  follows this.

## Open questions for Andy (suggested default first; answered above)

1. **Rebuilding as progress:**
   - (default) Yes: the village starts in ruins and buildings come back as you play.
   - Or it stays a static run-down backdrop.
2. **Walking:**
   - (default) No free walking on the hub at all; tap the village to open things.
   - Or keep walking inside the village only.
3. **The Map page:**
   - (default) An illustrated map of the places you've found.
   - Or a simple list of places.
4. **Timing:** the new player is testing the island version now. Their feedback (is walking fun
   or a chore?) should go into H0. Default: wait for it before H1, but H0 mockups can start now.

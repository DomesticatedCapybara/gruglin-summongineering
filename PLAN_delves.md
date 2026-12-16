# Plan: Delves (turn-based dungeon floors)

**Status:** approved by Andy on 2026-12-14 ("Defaults are fine"). **All phases built** (D1 on 2026-12-14,
D2 to D5 on 2026-12-15; notes/delves.md). D3 (v1.10) opens delves to players through the burrow door; D4 (v1.11)
fills the floors; D5 (v1.12) adds sounds, feel, the tutorial floor and the balance pass. Not pushed until Andy OKs it.

**Decisions** (the defaults from the questions at the end):
- **Fainting** keeps everything banked at the last staircase.
- **Unlock:** a sealed burrow door opens after Thornback is beaten and two spirits are called
  back.
- **Fights:** skirmish boards for ordinary monsters; full boards for elites and the boss.
- **The map's look** is chosen from the D0 mockups (`mockups/delves_d0.html`, built 2026-12-14:
  A island-style isometric, B flat tokens, C tabletop). **Andy picked C · Tabletop** on 2026-12-14:
  a square grid for easy taps, raised walls with front faces, standing sprites, and the whole
  floor on one screen. The shared HUD in the mockup goes with it. D1 builds this look.
- **Floors:** 3 floors plus the boss at first; 5 floors in later delves.
- **Monsters:** existing foes plus 2–3 new delve-only monsters, kept as a surprise.
- **Working name:** "the Deep Burrows" (the first suggestion), until Andy names it.

**The idea, in Andy's words:** "Dungeons/delves. Several floors of monsters that the player must
navigate, they move when the player moves."

**In one line:** the delve map is the strategy layer, and the match-3 battle board is the tactics
layer. Where and how you meet a monster changes the fight.

## Research: what turn-based dungeon games do well

We borrow genre mechanics only. No names, characters, art or places.

| Game | What it does well | What we take |
| --- | --- | --- |
| Pokémon Mystery Dungeon | Turns tied to your steps; random floors with stairs; traps and items on the floor; a whole party | The turn rhythm (monsters move when you move), stairs and floor items |
| Shiren the Wanderer | Every monster has its own movement and trick, so each one is a small puzzle; tense push-your-luck | Monsters with distinct, learnable moves. *Not* its harshness: you lose everything when you fall |
| Hoplite (phone) | A tiny grid; every enemy shows what it will do next; a floor takes 1–2 minutes; one upgrade per floor | Readable intents on the map, short floors, a pick-one boon per floor |
| Crypt of the NecroDancer | Monster patterns you learn and dance around | Simple fixed patterns for each kind of monster |
| Desktop Dungeons | 10-minute runs; exploring is a resource; every fight's result shown before you commit | Show what a fight will start like before you bump into a monster |
| Dungeon Raid / Puzzle Quest | Match-3 as the fight itself | Already ours: the battle board |
| Darkest Dungeon / Slay the Spire | Wear and tear across fights; retreat or press on | HP and spirit charge carry over; cash out at each staircase |

**Lessons:**
- Telegraph everything. On a phone screen, a surprise hit feels unfair, while a foreseen one
  feels like your own mistake.
- Keep floors short (2–4 minutes).
- Make position matter more than grinding.
- The run should end on the player's choice (leaving at the stairs) more often than on a faint.

## How a delve plays

1. **Enter** from the delve door. Pick your spirits and gear as for a battle.
2. **Each floor** is a grid of rooms and corridors under fog of war. Find the stairs.
3. **Every step you take, each monster takes its step.** Monsters show an arrow for their next
   step, using the intent idea from Phase 4 of the feel plan.
4. **Bump into a monster** (or let one reach you) to open the battle board.
5. **At each staircase:** go deeper or leave with your haul. Loot improves on each floor, and the
   last floor has a boss.

### Moving (phone first)
- **Tap a tile** to walk there along the shortest path. Walking stops when a monster comes into
  view or next to you.
- **Swipe** to take one step.
- **A Wait button** passes one turn, for timing a patrol.
- **Tap a monster next to you** to attack it.
- Keyboard and mouse work too (arrow keys, space to wait).

### Monster kinds
Each kind has an icon (a shape, not a colour) above it, and its next step shows as an arrow:

| Kind | Moves | Icon |
| --- | --- | --- |
| Wanderer | A random step, or stays put | ↻ |
| Chaser | Comes straight at you once it sees you | ‼ |
| Sleeper | Doesn't move until you end a turn next to it | Zz |
| Guard | Stands by the stairs or a chest and never leaves it | ⚓ |
| Slowpoke | Moves every other turn | ⏳ |

Later delves can add new kinds: one that moves two steps, one that moves in straight lines.

### Meeting a monster
Before you bump, the monster's tag shows what the start of the fight will be:

| How you meet | Fight starts with |
| --- | --- |
| **Ambush:** it's asleep, or you reach it from behind | Its attack dial starts 2 moves later |
| **Even:** face to face | Normal |
| **Jumped:** it reaches you first | Its first attack comes 1 move sooner |

- **One fight at a time.** Other monsters freeze while a board is open.
- **A monster that is next to you when a fight ends jumps you next.** Being surrounded is a real
  and readable danger.

### Fights
- **Skirmish boards for ordinary monsters:** about 6 moves. If the monster survives, it keeps its
  HP and its attack dial. The board closes and the map turn goes on, so you can retreat, lure it
  or finish it later.
- **Full boards for elites and the boss,** with the Phase 4 intents and weaknesses.
- **What carries over:** HP and spirit charge carry over between fights on a floor. Block resets.
  Gear works as usual.
- **Healing is scarce** and comes from Moss matches, springs and food. There is no regeneration
  per step, so waiting around never heals you.

### Things on the floor
- **Chests:** loot. Some are guarded.
- **Springs:** heal once.
- **Shrines:** choose 1 of 3 boons for the rest of this delve. Each boon ties to a tile, for
  example "Water tiles also heal 1", "the first special each fight is free" or "Spark resists are
  ignored".
- **Traps:** hidden until stepped on or spotted.
  - A root trap roots tiles on your next board.
  - A pit drops you a floor and costs HP.
  - An alarm wakes the sleepers.
- **Skill obstacles** tie the idle skills into delves. Each one only ever guards optional loot or
  shortcuts, never the stairs:
  - Woodcutting chops bramble walls.
  - Mining breaks rubble.
  - Fishing crosses pools.
  - Foraging finds hidden caches.
- **Spirit map powers:** each spirit in the party can use one power per floor. For example,
  Chopsy fells a bramble wall at any level, and Clonk knocks a sleeper back a tile.

### Not stalling
- Each floor has a **lantern** that burns down as you take steps. It shows as a bar *and* a flame
  that shrinks.
- When it runs out, "the dark stirs": every sleeper wakes and wanderers become chasers.
- Nothing is lost outright, but lingering gets dangerous.

### Ending a delve (forgiving)
- **Leaving at a staircase** banks everything found so far.
- **Fainting:** your spirits carry you home. You keep everything banked at the last staircase and
  lose only what was found on the current floor. Nothing lasting is lost (CLAUDE.md "Keep it
  forgiving").
- **Rewards:**
  - delve-only materials for a new tier of gear;
  - spirit XP;
  - a boss trophy;
  - a bonus for each delve's first clear.
- **Idle progress keeps ticking** during a delve, as it does during any board.

### Saving
- The delve saves after every turn: the floor, its seed, the positions and the HP. Closing the app
  and reopening it resumes on the same turn.
- Save the floor's seed rather than the whole map. Add a `delve` field to the save with a
  `migrate` step (notes/saves.md).

### Surprise reveal
- Nothing hints at delves before they unlock: no locked menu entry and no greyed-out door.
- The door appears on the home island with a short story beat when the unlock condition is met
  (see open questions).
- Delve-only monsters stay unseen until met.

## Build phases (one fresh session each)

| Phase | Builds | Done when |
| --- | --- | --- |
| **D0 Mockup** | Two or three mockups of the map screen (look, HUD, monster tags, lantern) on real game frames, beside the island screen | Andy picks one. Nothing is wired in yet |
| **D1 Map core** | `js/delve.js`: seeded floor generation, fog, tap-to-walk and swipe, turn lock, the 5 monster kinds with arrows, stairs. A bump opens the existing full battle board | Floors play end to end. The test page checks that 1,000 seeds all connect start to stairs and no monster starts next to you |
| **D2 Encounters** | Ambush, Even and Jumped; skirmish boards; HP and charge carry-over; surviving monsters keep HP and dial; jump-after-fight | A careful player can win a fight they would lose head-on by using position. Tests cover each encounter type |
| **D3 Delve loop** | 3 floors, a boss floor, cash-out at the stairs, banked loot, fainting, the lantern, rewards, the unlock and its reveal, save and resume each turn | A full delve can be played, quit mid-floor and resumed. A faint keeps the banked loot (tested) |
| **D4 Floor things** ✅ | Chests, springs, shrines and boons, traps, skill obstacles, spirit map powers | Every item has an icon and a test. Obstacles never block the stairs (checked over seeds) |
| **D5 Feel and balance** ✅ | Sounds, step juice, a first-delve tutorial floor, bot runs for floor time and survival | A floor averages 2–4 minutes. A new player clears floor 1 most of the time. Calm mode is respected |

### D2 done (2026-12-15): what it settled, and notes for D3

- **Ambush** = asleep, a sleeper you only just woke (it hasn't moved yet), or the monster's arrow
  points away from you (you come at its back). Anything else you bump is **Even**; one that walks
  into you is **Jumped**. A monster next to you shows a tag (▲ AMBUSH bright, ● EVEN dark).
- **Skirmish** = 6 moves for every monster except the stairs guard, which counts as the elite and
  gets the full board. D3's boss is the other full board.
- HP and spirit charge carry over for the **whole delve**, not just the floor (more forgiving;
  change `delveAfterBoard` if Andy wants charge to reset per floor). Block resets.
- **Fainting** in D2 just ends the delve with a toast. D3 adds the loot banking before it.
- **For D3:** save `D.hp`, `D.charge` and each monster's `hp`, `until`, `jump`, `groggy` along
  with the seed and positions. Fight loot still goes straight to the bag (`bWin`); D3 must route it
  to the floor's haul so a faint can drop it. Island tips still pop over the map (known gap).

### D3 done (2026-12-15, v1.10): what it settled, and notes for D4

- **The door** stands in a quiet clearing on the west edge of Hollowburrow (`BUILDS` id `door`, at −8, −0.8).
  Nothing is drawn there before the unlock: no pin, label, tip, Map entry or changelog line. The unlock is
  Thornback beaten **and** two spirits called; once seen it stays (`S.built.door`).
- **The reveal moment** waits until the village is in view (no page over it, no box open), then the view swings
  to the hillside (a jump with Calm), building dust, a rumble and creak (`sfx('door')`), a banner and a
  "Tap the door" toast. An old save that already qualifies gets the moment once on load.
- **3 floors and a boss floor.** The boss floor has the boss (♛) beside a **hoard** on the stairs tile and two
  ordinary monsters. The hoard is chained shut (no turn spent) until the boss falls; stepping on it ends the
  delve as a clear. The boss is the **Thornback Elder**: a Thornback with 2× HP, +2 attack and 3× xp, drawn
  1.3× bigger, full board. A careful player with two spirits should be able to beat it; balance is D5.
- **Haul and bank.** Fight drops go to the floor's haul (`D.haul`, shown as "🎒 N found"). Each staircase banks
  the haul into the bag, adds a stairs cache (shinies growing with the floor, plus an Ember from floor 2) and
  +3 bond for each party spirit, then asks: go down, or head home. XP is given at once (it isn't loot).
- **The hoard:** 20 shinies and 2 Embers, plus +6 bond; the **first clear** adds 30 shinies, 3 Embers and the
  trophy (the Elder's spine on a board over the door at home).
- **Fainting** keeps the bank (already in the bag) and loses only the floor's haul; a box lists both.
- **Leaving mid-floor** (✕): "Step out" keeps the run waiting at the door, unchanged; "Give up" is like a faint
  without the fall. The door page offers "Carry on" or "Give it up" for a waiting run.
- **The lantern:** 80 steps of light a floor (`DLAMP`), refilled on each floor. Walls cost nothing. A warning
  at a quarter; at 0 the dark stirs (sleepers wake, wanderers turn chaser) and the light shrinks. Shown as a
  bar with words, a flame icon, and a shrinking flame and glow on the map.
- **Saving:** `S.delve` after every turn (save version 5). An open delve resumes on boot on the same turn; the
  staircase question is asked again if it was waiting.
- **Rewards left for later (decided here):** the plan's delve-only *material* and its new gear tier move to D4,
  with chests, since a material with no recipe would be dead weight in the bag. D3's rewards are the haul,
  stairs caches, bond, the hoard, the first-clear bonus and the trophy.
- **Island tips** are held while the delve map is up (a showing one is put back), and come back afterwards.

**For D4:** chests, springs, shrines, traps, obstacles and map powers sit on top of the haul (`dLoot`) and the
bank (`dBank`); a chest's loot should go to `dLoot` so a faint can drop it. Add the delve material and its gear
tier there. Obstacles must not block the hoard on the boss floor either (the boss-floor seed check in the tests
is the model). Keep the save shape in `dSer`/`delveResume` in step with any new floor state (opened chests,
used springs): save which ones, not the map.

**For D5:** Grubcrab on floor 2+ and the Thornback Elder need balancing with bot runs; the boss's badge sits
over a Gruglin standing just above it (small, but D5 can lift it). A first-delve tutorial floor.

### D4 done (2026-12-15, v1.11): what it settled, and notes for D5

Full details in notes/delves.md "Things on the floor (D4)". Defaults chosen here (change any of them freely):
- **Per floor:** 2 chests in rooms, 1 nook chest behind an obstacle, 1 spring, 1 shrine, 1 hidden cache, a shortcut
  (70% of floors, when there's a spot) and N traps on floor N. The boss floor has a spring and a nook only.
- **From floor 2 one chest is guarded:** a still guard (⚓) beside it, fought as a **skirmish**, not a full board.
- **Springs** heal half your max HP once, and wait (unused) while you are at full HP.
- **Shrines** offer 3 of 6 boons, one per tile type. Choosing is optional ("Not now" keeps the shrine). Boons
  last the whole delve.
- **Traps:** spotted at the end of a turn beside you (25% + 1% per Foraging level, max 60%, seeded). A pit costs
  15% max HP but never knocks you out, and **banks the haul as you fall** (no stairs cache or bond), the forgiving
  choice. Root: 4 rooted tiles on the next board. Alarm: every sleeper wakes.
- **Obstacles:** bramble (Woodcutting), rubble (Mining), pool (Fishing) at levels 7/11/15 by floor. Clearing takes
  a turn and gives xp; too low costs nothing. They only guard a dead-end nook or a shortcut that was a wall, so they
  never block the stairs or the hoard (500 seeds × 4 floors in the tests). Caches (Foraging) are just hidden.
- **Spirit powers** are free actions, once a floor, and are not spent when they have nothing to do. Clonk digs
  rubble and Brakka shoves (the plan's example had Clonk shove; Clonk is the miner).
- **The delve material is Burrowglass** (💠): Ward, Fang and Mail at the Tinker Bench (Tinkering 10/14/16). Every
  piece you own adds 10 steps to the lantern, so the gear matters down there too. Hidden until the door opens.
- **Saving:** only the used/spotted ids, boons, powers used, ford, roots and lantern size are saved (save version 6);
  the things are rebuilt from the seed with their own random stream, so a D3 seed keeps its rooms and monsters and
  an old v1.10 run resumes with things added.
- **The changelog** can now hold lines that only show once the door is open (`{t, delve:1}`, an entry's `td` title).

**For D5:**
- Balance with bot runs: loot amounts, obstacle levels (a new delver likely has skills around 5–15), trap count and
  spot chance, Burrowglass costs and how many runs a full set takes, guarded-chest foes on floor 3.
- Things are small on a phone screen; consider a pop or a "!" when a chest, shrine or spring first comes into view,
  and sounds of their own (they borrow `summon`, `heal`, `forage` and the skill sounds now).
- The tutorial floor should show a chest, a spring and one obstacle; the boon box could show a tiny board preview.
- Spirit power buttons wrap under the lantern row; with three spirits and boons it fits, but check small phones.

### D5 done (2026-12-15, v1.12): what it settled

Full details and the sim tables in notes/delves.md "Feel (D5)", "The tutorial floor (D5)" and "Balance (D5)". Defaults
chosen here (change any of them freely):
- **Sounds:** 14 delve sounds in the game's synth style (steps, bump, spotted, stairs, chest, spring, shrine, each trap,
  lantern low and out, the boss's horn, the hoard's chains, clear and faint), each with a buzz. Mute and haptics work as
  for every sound; Calm turns off the shake, step dust and lantern flicker; Lite the dust.
- **Feel:** dust under your feet, a first-sight pop over chests, springs, shrines, obstacles and caches (the D4 note), a
  guttering lantern at a quarter, the boss met once with a horn and a word. Kind badges slide aside when you stand just
  above a monster (the D3 note about the boss badge).
- **The tutorial** is a hand-made floor 1 for the first delve only (no runs yet): Mudslugs only (a sleeper, a wanderer,
  the stairs guard), a chest, a spring, a level-1 bramble nook with a second chest, no traps. Coach notes show in the card
  under the map as each thing comes into view. The boon box's tiny board preview (a D4 idea) was left out: the boon's tile
  icon and its words already say what it does.
- **Balance** (bot runs with `tests/sim.html`): no Grubcrab on floor 2, one in four on floor 3 and never as the guard, with
  60% HP in delves; the Thornback Elder at 4.5× HP and +5 attack (it was beaten in every run before); the lantern 70 steps;
  skill walls 6/10/14. Traps, loot and Burrowglass costs kept, with the reasons written down.
- **Floor time:** about 1.1–1.7 minutes a floor by the bot's clock, under the 2–4 minutes hoped for. Floors were not
  padded: they fit a phone screen whole and short floors suit phone play. Andy's playtest decides.
- **Save version 7:** a run saves `tut`, its coach notes and `bossSeen`; a v1.11 run migrates (never a tutorial).

**For later delves** (not planned yet): the 5-floor delves, delve-only monsters, and harder floors for players who
outgrow this one (from combat ~12 the sim clears it every time).

**Size:** about the same as feel plan Phases 1–4 together. D1 is the riskiest: if moving on the
grid doesn't feel good on a phone, stop and rethink before D2.

## Open questions for Andy (suggested default first)

1. **What fainting costs:**
   - (default) Keep everything banked at the last staircase; lose only the current floor's finds.
   - Or keep half the whole haul.
2. **The unlock:**
   - (default) A sealed burrow door on the home island opens after you've beaten Thornback and
     called back two spirits.
   - Or a door you build at the workshop.
3. **Fights:**
   - (default) Skirmish boards (about 6 moves) for ordinary monsters; full boards for elites and
     the boss.
   - Or a full board every time.
4. **The map's look:** the same isometric style as the islands, or flat top-down, which is easier
   to tap. Let D0's mockups decide.
5. **Floors:** (default) the first delve has 3 floors plus the boss; later delves have 5.
6. **Monsters:**
   - (default) Delves mix the existing foes with 2–3 new delve-only monsters, kept as a surprise.
   - Or existing foes only at first.
7. **The name:** "delve" is a placeholder. Suggestions: the Deep Burrows, the Undertunnels or the
   Sunken Warren. In the story, these could be the old burrows that monsters took over after the
   King emptied Hollowburrow.

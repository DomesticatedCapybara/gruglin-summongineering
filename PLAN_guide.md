# PLAN_guide: a guided introduction to the skills

Status: **done** (2026-12-17). Agreed 2026-12-16, all option 1. Phase 1 (engine and resolver) built in v1.23,
phase 2 (reveals) in v1.24, phase 3 (voices and pointers) in v1.25, phase 4 (the payoff and balance: the reveal moment,
Grubroot Hash, the first Thornback tuned, the fresh-save playtest) in v1.26. Notes: notes/ui.md "Tips and goals",
notes/board.md "First Thornback".

**Built differently from the plan (phase 4):**
- The reveal swings to the Moss Garden, where a Mudslug nibbles until the first win (not to Gloom Hollow's edge).
- The Thornback's new numbers apply to Hunt battle boards only (`FOES.thornback.board`); the idle fight and delves
  keep theirs. Food now heals on Hunt boards (below 45% HP), so cooked food counts in the first fight.
- With two party slots, Chopsy, Clonk and Gloop can't all come along: the h3 goal asks to swap Gloop in for Chopsy.

**The problem:** a playtester kept asking "Where do I go?" and "What do I do?".

**The aim:**
- Skills arrive one at a time, in an order where each one feeds the next.
- Combat comes last, as the payoff: food from Fishing and Cooking, gear from Mining, Smelting and
  Tinkering, a shield from Woodcutting and Carpentry, and spirits from Foraging and Summoning.
- At every moment there is one clear next step.

## 1. What the game guides today

The pieces that exist:
- **The goal bar** (`currentGoal()` in `js/ui.js`, shown in `#goal` with a Go button): a fixed
  chain of `if` steps. Go opens a skill page or a sheet. On that page the goal row gets a dashed
  gold outline and a 🎯 Goal tag, and `ui` pulses a button.
- **First-time tips** (`TIPS`, `tip()`, `pumpTips()`): one-time explanations in a queue. The first
  one, `hub`, packs five instructions into one note.
- **The intro modal** (`js/main.js`) and the Who are you? card (`js/me.js`).

Today's goal chain, in order:
1. Chop 10 Twiglogs.
2. Forage 4 Grubroot.
3. Battle a Mudslug for 2 Slug Goo.
4. Bind 2 Grubcharms.
5. Call Chopsy.
6. Use Timber!.
7. Open Gruglins.
8. Play a Focus board, then open Play (the Bounty Board), then the shop.
9. Saw a Twig Plank.
10. Catch and cook a Mudfish.
11. Tap rubble.
12. Clear the Rootway.
13. Fight Old Gnarl.
14. Call the next spirit.

### Where a new player gets lost

1. **Combat comes third, not last.**
   - Grubcharm needs Slug Goo, and Slug Goo only drops from Mudslugs (or Brakka's job, much
     later). So Summoning, the heart of the game, can't start without a fight.
   - Fishing, Cooking, Mining, Smelting and Tinkering aren't touched by then, so the first fight
     uses nothing the player made.
2. **Combat is visible from the first second.**
   - The Hunt button is in the bottom bar from the start.
   - The tray shows the Combat group (Attack, Strength, Defense, Vitality).
   - The Hunt page lists the Mudslug, the Thornback and the Grubcrab.
   - The Map card names Gloom Hollow and shows foe chips.
   - The intro says "Gather, refine and fight".
   - The Cookpot's text says "Food heals you automatically in fights".

   That breaks the surprise-reveal rule, and it is a lot to take in on a 466x590 screen.
3. **Thirteen skills at once.** The tray opens on all 13 skills. Nothing says which one matters
   now.
4. **Mining, Smelting and Tinkering are never guided.** No goal mentions ore, bars, cogs, a
   hatchet, a pick, the Shiv or the Buckler. Gear, the main reason to refine, is never pointed at.
5. **Dead ends with no Go button.**
   - After Chopsy, a goal reads "Gather what Clonk needs: 0/10 Copper Ore, 0/4 Twig Plank,
     0/4 Grubcharm". Its `go` is `null` until everything is ready, so the bar shows no Go button
     and doesn't say where any of it comes from.
   - "Train Summongineering to 4" doesn't say you need Grubroot for the charms.
6. **Goals can point at a disabled button.** "Bind 2 Grubcharms" opens Summoning with Train
   greyed out when the inputs are missing. Nothing chains back to the missing input.
7. **Fishing and Cooking come late and out of context.** They arrive after Focus, Play and the
   shop. "Food heals you in fights" comes long after the first fight, which needed no food.
8. **Idle has no answer.**
   - Resting, the action bar says "Resting. Pick a skill to train.", which is the question again.
   - When a task stops (out of inputs), nothing says what to do instead.
9. **Fainting has no follow-up.**
   - You get a toast and the one-time `faint` tip, and the task stops.
   - The goal still says "Battle …", which sends the player straight back into the fight they
     just lost.
   - Nothing suggests food, gear, Guard style or an easier foe.
10. **Nobody speaks.** Steps are bare instructions. Nothing ties a step to the story, such as the
    spirits wanting their village back.

## 2. The order

The guide has four acts. Each step names the item it asks for and why the next skill needs it.
Step ids (`w1`, `c1` …) are what the guide stores in the save.

### Act 1: the Circle wakes (Woodcutting → Carpentry → Foraging → Summoning)

| # | Step | Skill introduced | Done when | Why it leads on |
| --- | --- | --- | --- | --- |
| w1 | Chop 10 Twiglogs on the Twiggle Tree | 🪓 Woodcutting | `got.twiglog` ≥ 10 | Logs are the first thing the village needs. |
| c1 | Saw 4 Twig Planks at the Sawbench | 🪚 Carpentry | `got.twigplank` ≥ 4 | Planks go into charms, tools and the first shield. Needs 8 logs; the guide chains back to w1 if you're short. |
| f1 | Forage 4 Grubroot at the Grubroot Patch | 🌿 Foraging | `got.grubroot` ≥ 4 | Grubroot is what the Circle binds into charms. |
| s1 | Bind 2 Grubcharms at the Summoning Circle | 🔮 Summongineering | `got.grubcharm` ≥ 2 | **Data change D1** below (no Slug Goo). |
| s2 | Call Chopsy's spirit | (first spirit) | `grubs` has `chopsy` | Chopsy becomes the first guide voice. |
| s3 | Use Timber! (existing step) | | `seen.usedActive` | Spirits have abilities. |

The interludes stay where they are today, short and skippable: open Gruglins, then the first
🎲 Focus board.

### Act 2: metal (Mining → Smelting → Tinkering)

| # | Step | Skill | Done when | Why |
| --- | --- | --- | --- | --- |
| m1 | Mine 6 Copper Ore at the Copper Rock | ⛏️ Mining | `got.copper` ≥ 6 | Chopsy wants a proper hatchet, and that means metal. |
| sm1 | Smelt 3 Copper Bars at the Grub Smelter | 🔥 Smelting | `got.copperbar` ≥ 3 | Bars are what tools are made of. |
| t1 | Make Copper Cogs to reach Tinkering 2 | 🔧 Tinkering | `lv.tinker` ≥ 2 | The hatchet needs Tinkering 2. Cogs are the practice piece; Sparkwick and the Tinker Den want them later. |
| t2 | Make a Copper Hatchet | | own `chatchet` | **The first "I made this and it helps" moment:** it equips itself and Woodcutting is 15% faster (the `gear` tip, plus a toast "Woodcutting +15%"). |
| t3 | Make a Copper Pick (Tinkering 3) | | own `cpick` | Mining +15%. |
| s4 | Call Clonk (Summongineering 4: 10 Copper Ore, 4 Twig Planks, 4 Grubcharms) | | `grubs` has `clonk` | Uses Acts 1 and 2 together. The goal lists each missing piece with its own Go. |

The Bounty Board (Play) interlude goes here, after Clonk: there are enough skills now for bounties
to make sense.

### Act 3: the pantry (Fishing → Cooking)

| # | Step | Skill | Done when | Why |
| --- | --- | --- | --- | --- |
| fi1 | Catch 5 Mudfish at Murky Ripples | 🎣 Fishing | `got.mudfish` ≥ 5 | Clonk: all this digging makes a Gruglin hungry. |
| co1 | Cook 5 Roast Mudfish at the Cookpot | 🍲 Cooking | `got.roastfish` ≥ 5 | Food that keeps you on your feet. Says "heals 6"; doesn't mention fights yet. |
| co2 | (if choice E) Cook a Grubroot Hash | | own `grubhash` | Foraging + Fishing + Cooking in one dish (**data change D2**). |

The burrow interlude goes here: "Tap a heap of rubble …" (today's step), now when the player has
planks, bars and scrap to restore one. The Lumber Shed needs Carpentry 5, 20 planks, 4 bars and
6 Scrap, and the Junk Pile unlocks at Foraging 3. The goal names the Junk Pile when Scrap is
missing.

### Act 4: the payoff (combat)

**The reveal** (it starts when co1 is done):
- **The moment:** a banner "Something is nibbling the Moss Garden!", a squelch sound, and the
  village view swings to Gloom Hollow's edge. This is the same pattern as `doorMoment`.
- **What appears:** the Hunt button pops into the bottom bar, with a NEW tag (text and shape, not
  colour). The Hunt page shows only the Mudslug.
- **How it's framed:** Mudslugs are garden pests, slow and soft. No dread.
- **The voice:** Clonk.

| # | Step | Uses | Done when | Why |
| --- | --- | --- | --- | --- |
| h0 | Make a Copper Shiv (Tinkering 4: 3 Copper Bars) | Mining, Smelting, Tinkering | own `shiv` | "Don't go empty-handed." The goal chains back to ore and bars if you're short. |
| h1 | Battle a Mudslug | Shiv, Roast Mudfish | `beaten.mudslug` | The first board battle (the `battle` tip). The Mudslug is weak (8 HP, hits 2), so it's a gentle win. Winning puts the Combat group in the tray and unlocks 🔁 Auto (the `fight` and `autohunt` tips). |
| h2 | Collect 6 Slug Goo (Auto or Battle) | | `got.goo` ≥ 6 | Gloop needs it, and so do the Twig-weave Gloves (a Foraging tool). Combat feeds back into the skills. |
| s5 | Call Gloop (Summongineering 7: 8 Mudfish, 6 Slug Goo, 6 Grubcharms) | Fishing, Foraging, Summoning, combat | `grubs` has `gloop` | Bubble Shield blocks 25. Gloop introduces the next foe. |
| g1 | Make a Plank Buckler (Tinkering 6: 4 Twig Planks, 1 Copper Bar) | Woodcutting, Carpentry, Smelting, Tinkering | own `buckler` | Defense +3. The shield made from the very first skills. |
| h3 | **The first real fight: battle a Thornback** | everything | `beaten.thornback` | The Thornback hits 4 and has 28 HP with spines. Shiv, Buckler, 5 Roast Mudfish, Gloop's shield, Chopsy and Clonk in the party. It's tuned (Phase 4) so a fight goes poorly without food or gear and well with them. |
| s6 | Call Mendle, the healer (Summongineering 10: 10 Spinefern, 4 Roast Mudfish, 3 Thornsigils) | Foraging, Cooking, Summoning, combat | `grubs` has `mendle` | **The graduation:** Thornsigils need Thornback Spines, so Mendle needs every pillar. |

**After s6** the guide is done. The goal bar falls back to the existing chain: Pip, Brakka, the
Rootway, the Deepwood, Old Gnarl. It now uses the back-chaining resolver (§4), so it never shows a
list with no Go button again.

**Foes appear as you go:**
- At the reveal: the Mudslug.
- After Gloop: the Thornback, with Gloop saying "Thornbacks in the brambles. Spiky, so bring a
  shield."
- After the first Thornback win: the Grubcrab.
- After the Rootway: the Deepwood foes, as today.

## 3. How each skill is introduced

**One pattern for every skill (`intro(sk)`):**
1. **A voice line** in the tip slot. It has a small portrait or icon, a speaker name, and at most
   ~110 characters. It shows as one line on short screens, and a tap opens the rest (`feelTipShown`).
2. **The skill's tray chip pops in** with a NEW tag for that session: text, plus a notched corner.
   Chips for skills not yet introduced are not in the tray at all (choice D).
3. **The goal bar takes the step,** and Go opens that skill page with the goal row outlined and
   tagged (existing).
4. **A goal pin in the village:** a bobbing 🎯 marker over the building, station, node or Circle
   for the step.
   - It's new, drawn in `hubRender`, and found through `HIT`.
   - It's shown by shape and bobbing, not by colour.
   - On tier-0 rubble the pin points at the open-air station and names nothing ("Rubble names
     nothing" still holds).

**Who speaks** (choice C, default: the spirits):
- Before any spirit, it's **the Circle** (a hum, shown with the Circle's icon, not a person).
- Then each newly called spirit introduces the next trade it cares about. Spirits only speak for
  skills that have already been revealed, or the one being revealed right now.

| Step | Speaker | Line (draft, ≤110 chars) |
| --- | --- | --- |
| w1 | the Circle | "The Circle hums, low and hungry. Wood first: the Twiggle Tree by the stones." |
| c1 | the Circle | "Logs split too easily. Planks hold. Try the Sawbench." |
| f1 | the Circle | "Grubroot grows in the meadow. The old ones bound it into charms." |
| s1 | the Circle | "Bind Grubroot and plank at the Circle. Two charms will carry a voice." |
| s2 | the Circle | "Someone is listening. Call them home." |
| m1 | Chopsy | "A twig hatchet? Shameful. Dig up some copper and we'll do this properly." |
| sm1 | Chopsy | "Ore's no good lumpy. Melt it down at the old smelter." |
| t1 | Chopsy | "Now the Tinker Bench. Start small: cogs. Then my hatchet." |
| fi1 | Clonk | "Hmm-hmm… all this digging makes a Gruglin hungry. Fish in the pond, still." |
| co1 | Clonk | "Raw mudfish? Cook it. A full belly keeps you on your feet." |
| reveal | Clonk | "Hear that squelch? Mudslugs in the garden. Soft, slow pests. Take a Shiv and some fish." |
| g1 | Gloop | "Thornbacks in the brambles. Spiky. Bring a shield, and I'll bubble you." |
| s6 | Gloop | "Mendle tended every scraped knee here. Bring Thornsigils and fish; she'll come." |

**When the next skill is suggested:**
- When the current step is done, the next one is introduced at once: a short banner
  ("New skill: Mining"), the `tip` sound and the chip pop.
- There's no waiting on levels, except where a recipe really needs one (Tinkering 2, 3, 4 and 6;
  Summongineering 4, 7 and 10). Those steps say the level and Go opens the practice recipe.
- Rebuild banners (level 5) still play as today. If a rebuild and an intro land together, the
  intro waits 2.6 s, like the `rebuild` tip.

## 4. "What now?": always one clear next step

- **One resolver, no dead ends:** `nextNeed(item, qty)` walks back through recipes and nodes to the
  first thing you can do right now.
  - **Example:** "Make a Copper Shiv" with 1 bar and 0 ore becomes "Mine 4 more Copper Ore, then
    smelt" → Go opens Mining with the Copper Rock outlined.
  - **When a level blocks it:** it points at the cheapest XP recipe for that skill.
  - **When a guide skill blocks it:** it introduces that skill.

  Every goal, guided or not (spirit costs, burrows, the Rootway), goes through it, so Go is never
  missing and never opens a page where the goal row's button is disabled. A test enforces this.
- **Working on the goal:** the bar shows progress ("Chop Twiglogs · 6/10") and hides Go (as
  today), with "keep going" implied by the ring.
- **Idle:** the action bar ("Resting …") becomes "Resting · What now? ›", and a tap runs the goal's
  Go. The now-chip over your Gruglin does the same.
- **A task that stops** (out of inputs, which happens offline too) becomes a goal of its own with
  `nextNeed`, and the away summary ends with "Next: …" and a Go.
- **After fainting:** for 3 minutes, or until it's done, the goal is a recovery step picked in this
  order:
  1. Fewer than 3 food → "Cook 3 Roast Mudfish before you head back".
  2. A gear piece you can make but haven't (Shiv, Buckler, Chitin Vest …) → make it.
  3. Not on Guard → "Try 🛡️ Guard style: it blocks more".
  4. Otherwise → "Train an easier foe" (the highest beaten foe below this one).

  The `faint` tip text stays ("You never lose items").
- **After the guide:** the existing chain, through the resolver. When nothing is left, it says
  "Keep training…".

## 5. Skips and returning players

- **The save:** `S.guide = {step, intro:{sk:1…}, done}`, save v9 (notes/saves.md "Load and
  migrate").
- **Existing saves:** any v8 save with `intro` set migrates to `guide.done = 1`. Every skill counts
  as introduced, and Hunt and all known foes stay visible (choice F).
  - They still get the resolver (§4) and the faint follow-up, which only help.
  - No banner and no voice lines; nothing is taken away.
- **A safety net:** on load, any skill already above level 1 or with items in `S.got` counts as
  introduced. Any `beaten` foe reveals Hunt.
- **Settings → Guide: On / Off.**
  - Off ends the guide: everything shows, and the goal bar runs the post-guide chain.
  - It's a one-way toggle with a confirm ("Show every skill now?"). It is not a way to hide skills
    again later.
- **Tips off** doesn't turn off the goal bar (as today), but does hide the voice lines' long text.
- **Test mode** (`?test`) starts fresh as today. Tests get `guideDone()` and `guideAt(step)`
  helpers.

## 6. Rules check

- **Surprise reveals:**
  - Before the reveal, no text, icon, menu or Map card names the Hunt, a foe, Gloom Hollow, the
    combat skills or fights. That covers the intro modal, the Cookpot description, the `food`, `hub`
    and `level` tips, Map chips, bounties and the changelog (a `{hunt:1}` gate like `{delve:1}`).
  - Skills not yet introduced aren't named anywhere: tray, Map, skill pages, the "Next unlock" line,
    bounties or tips.
  - A test scans every visible text at each guide step.
- **Cozy combat:** pests in the garden, not monsters. The first foe can't really threaten you
  (8 HP, hits 2, against your 20 HP and food). Fainting costs nothing lasting.
- **Forgiving:** no step can be failed or missed. Items are never taken by the guide. The guide
  never blocks a skill the player already used.
- **Never colour alone:**
  - NEW tags are text plus a notched corner.
  - The goal pin is a shape that bobs.
  - Goal rows keep the dashed outline and the "🎯 Goal" text.
  - Locked steps say the level in words.
- **Phone-first and 466x590:**
  - Voice lines fit one line of the short-layout tip note.
  - Goal text is at most ~48 characters, with progress as "6/10" (today's goal texts run to ~80).
  - The banner and pin must not cover the tray.
  - The G7 size check gains a "guide at each act" pass on 466x590, 280x653 and 390x844.

## 7. Data changes

- **D1 (needed): Grubcharm without Slug Goo.** `{grubroot:2, twigplank:1}` instead of
  `{grubroot:2, goo:1}`.
  - Gloop still needs 6 Goo, and the Twig-weave Gloves still need 2, so Goo keeps its use.
  - Bounties and the Brakka job are unaffected.
  - Check the tests that build charms.
- **D2 (choice E): Grubroot Hash,** a Foraging food.
  - Item `grubhash` {n:'Grubroot Hash', heal:10}, with a drawn icon in `js/icons.js` (G4a: every
    item has one).
  - Cookpot recipe: Cooking 5, `{grubroot:2, mudfish:1}`, 3 s, 12 XP.
  - It fills the gap between Roast Mudfish (6) and Grilled Eel (14, Cooking 10), and puts Foraging
    on the plate early.
- **D3: the Cookpot description** loses "in fights" until the reveal. It becomes a function of the
  reveal, or two strings.
- **D4: foe reveal order** gets a field: `FOES[k].show`, 'reveal', 'gloop' or 'thornback', read by
  `knownFoes()`.
- **No changes needed:** the Copper Hatchet, Pick, Shiv and Buckler recipes and their levels already
  fit the order. Spirit costs fit once D1 is in.

## 8. Phases (one session each, after G6)

Each phase runs `tests/` to TEST OK, updates `notes/ui.md` "Tips and goals" (plus `notes/saves.md`
in phase 1), bumps the version with a changelog line, and commits. Pushing happens only with Andy's
OK, through the parent session.

1. **Guide engine and the resolver.**
   - New `js/guide.js`, added to `index.html`, `sw.js` FILES and `notes/code.md`:
     - the `GUIDE` step table (data: id, skill, speaker, line, goal text, done test, target);
     - `nextNeed()`;
     - `currentGoal()` reads the guide first, then the old chain, all through the resolver.
   - Save v9 with migration; D1.
   - **Tests:**
     - a fresh save walks every step with a grant helper, and at each step the goal has a Go whose
       target row is enabled;
     - an old v8 save loads as `guide.done`;
     - the Clonk "gather what … needs" goal always has a Go.
2. **Reveals.**
   - The tray shows introduced skills only, with the NEW pop.
   - Hunt is hidden until the reveal, and foes appear in order (D4).
   - Map, bounties, changelog and Cookpot text are gated (D3); the intro modal drops "fight".
   - Settings → Guide off.
   - **Tests:** the surprise-reveal scan at each act (no hidden skill, foe, Gloom Hollow or "fight"
     in tray, goal, tips, Map, Hunt, bounties or changelog), and Guide off shows everything.
3. **Voices and pointers.**
   - Speaker lines in the tip slot (portrait or Circle icon), the intro banner and sound.
   - The village goal pin, idle "What now? ›", the stopped-task goal, the away summary's "Next:",
     and the faint recovery goal.
   - **Tests:**
     - every line is ≤110 characters and names nothing hidden;
     - the idle action runs Go;
     - a faint produces a recovery goal;
     - the 466x590 / 280x653 layout checks with a voice line and the pin showing.
4. **The payoff and balance.**
   - The reveal moment (banner, squelch, view swing) and the Mudslug framing.
   - D2 if chosen.
   - Tune the first Thornback with `tests/sim.html`: about even with Shiv, Buckler and food, poor
     without.
   - A full fresh-save playtest at 466x590 with screenshots in `review-pictures/`, and the time to
     the first Thornback win noted. The aim is about 30–45 minutes of mixed idle and boards.
   - **Tests:** a sim check of the Thornback fight with and without the kit.

## 9. Choices for Andy

**Decided (2026-12-16): all option 1.** A1 combat hidden until the reveal; B1 Grubcharm = 2 Grubroot + 1 Twig
Plank; C1 the Circle's hum, then the spirits; D1 the tray adds skills one by one; E1 add Grubroot Hash; F1 existing
saves skip the guide but get the better Go and the faint help; G1 the Thornback after a Mudslug warm-up; H1 no skip
button, Settings → Guide off.

Suggested defaults are marked ★.

- **A. When does combat show?**
  - ★ A1: Hunt and the combat skills are hidden until the guide gets there, then they appear with
    a moment.
  - A2: visible from the start, but locked ("Later").
  - A3: as today (always visible).
- **B. Grubcharm without a fight?**
  - ★ B1: 2 Grubroot + 1 Twig Plank.
  - B2: keep Slug Goo, but it's also a rare Junk Pile find.
  - B3: keep it as is (a fight before Summoning).
- **C. Who guides the player?**
  - ★ C1: the Circle's hum at first, then each spirit you call introduces the next skill.
  - C2: one guide throughout (Nana Rummage).
  - C3: no voices, just the goal bar.
- **D. The skill tray for new players?**
  - ★ D1: skills appear one by one as they're introduced.
  - D2: all 13 shown, with the new ones marked.
- **E. An early Foraging food?**
  - ★ E1: add Grubroot Hash (Cooking 5, 2 Grubroot + 1 Mudfish, heals 10).
  - E2: no; Root Stew at Cooking 12 is enough.
- **F. Existing saves?**
  - ★ F1: skip the guide, but get the better Go button and the faint help.
  - F2: slot them into the guide where their progress puts them.
  - F3: ask once with a popup.
- **G. The first real fight?**
  - ★ G1: the Thornback, after a gentle Mudslug warm-up.
  - G2: the Mudslug only; the Thornback comes later in free play.
  - G3: the Grubcrab, a bigger milestone and a longer road.
- **H. Can players run ahead?**
  - ★ H1: a skill unlocks when its step comes; Settings → Guide off shows everything.
  - H2: also a "Skip this step" on the goal bar.

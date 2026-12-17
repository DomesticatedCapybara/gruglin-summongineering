# Saves

## Save key

Saves live in `localStorage` (through `store` in `js/core.js`, which swallows storage errors).
The key is `SAVEKEY`: `grublin-save-v1` for players (the old spelling stays, or saves are lost).
In test mode (`?test` in the URL) it is `grublin-save-test`, so tests never touch a player's save.
Every write goes through `SAVEKEY`; never write another key without a test-mode version.

## Shape and version

`fresh()` in `js/world.js` is the whole save shape with defaults. `S.v` is the save version
(`SAVE_V` in `js/save.js`). Every new field goes in `fresh()`, in `migrate` when it needs more
than a default, and in the test page's old-save check.

## Load and migrate

`loadSave(raw)` parses, then `migrate(loaded)` returns a full state: it merges onto `fresh()`
(new fields get defaults, nested `set` and `buff` too) and runs one numbered step per format change.
Today's steps are the v1 fix-ups that used to sit in `boot()`: `beaten` from old items, `strength`
XP from `attack`, empty maps, no saved Deepwood without the rootway. Add a step by raising `SAVE_V`
and adding `if(v<N){...}`.

**v2 -> v3 (island saves, v1.5 and older, PLAN_hub.md H1):** `pos` is cleared (unused now), a save that had
begun gets `hubNews` (a one-time "Hollowburrow has changed" note, shown after While you were away, cleared by
Let's go), and a save sitting in the Deepwood with the Rootway open counts the Deepwood as found. The task and
region load as they were; `goTo` puts the player straight at the work spot.

**`pick` (v1.7, no version step):** the node or recipe you last trained in each skill, which its page's vignette
shows while you train something else (notes/ui.md "Village hub"). A plain `fresh()` default (`{}`).

**`music`, `mvol` (v1.13, no version step):** Music on/off (default on) and volume 0 to 1 (default 0.6) in `S.set`.
Plain `fresh()` defaults; `migrate` merges `set` onto them on every load.

**v3 -> v4 (v1.6 and v1.7 saves, PLAN_hub.md H3):** `built` (building id -> tier, 1 rebuilt, 2 upgraded) is what
the village has shown so far; `checkBuilds()` plays a repair moment for each tier above it. The step fills `built`
with what the save's progress already earned (`builtNow(s)`), so old players see their village rebuilt at once,
with no burst of repair moments.

**Upgrade threshold (v1.9, no version step):** skill buildings upgrade at level 20 instead of 15. A building's tier
never drops below what `built` holds, so a v1.8 save upgraded at 15 to 19 keeps its upgrades.

**v4 -> v5 (v1.9.1 and older, PLAN_delves.md D3):** `delve` (a run in progress, saved every turn: notes/delves.md
"The delve loop") starts `null`, and `delves` (`runs`, `best`, `clears`, `trophy`) gets its defaults (also merged on
every load). `built` never gets `door` from migrate, so a save that already meets the unlock gets the reveal once.

**v5 -> v6 (v1.10, PLAN_delves.md D4):** a waiting `delve` gains `used`, `spot`, `pow` (empty lists), `boons` (empty),
`ford`, `roots` (0) and `lmax` (80). The floor and its things are rebuilt from the seed, so a v1.10 run resumes with the
new chests, springs and obstacles on its floor. Each monster also saves `ch` (the chest it guards, or −1).

**v6 -> v7 (v1.12, PLAN_delves.md D5):** a waiting `delve` gains `tut` (0: an old run was never the first-delve
tutorial), `tips` (empty), `coach` (null), `coachT` (0) and `bossSeen` (1 if the run is already on the boss floor, so
the boss's horn doesn't play again). Monsters keep the kinds they were saved with, so a run made before the D5 floor
pools carries on unchanged.

**v7 -> v8 (C1, PLAN_character.md):** `me` (your Gruglin: `{name,look,st,skin}`, notes/ui.md "Your Gruglin's look")
starts `null`, which draws today's look in Moss, so old saves look the same. A save that had begun (`intro`) gets
`meAsk=1`: the "Who are you?" card (C2) shows once, with Keep as is. Begin on a new game sets `meAsk=2`, so a reload
while the card is up shows it again (without Keep as is). `setMe()` clears `meAsk`.
**v8 -> v9 (v1.23, PLAN_guide.md phase 1):** `guide` (`{step, intro, done}`: the current guide step id, the skills
introduced, and whether the guide is over). A save that had begun (`intro`) gets `done: 1` (choice F1: it skips the
guide but still gets the resolver's Go buttons); a save that never began starts at `w1`. Every load merges `guide`
onto `fresh().guide`.

**Optional keys (v1.25, PLAN_guide.md phase 3, no version bump):** `guide.said` (`{stepId: 1}`: steps whose banner and
voice already played, so each plays once) and `faint` (`{foe, at, kind, item, to, easy}`: the recovery step after a
faint, dropped after 3 minutes or once done). Both may be missing; the code creates them when needed.

## Export and import

Settings → "Move your save between devices": `exportSave()` gives base64 JSON; "Load pasted code"
writes it to `SAVEKEY` and reloads, so it runs through `migrate` like any save. "Start over" sets
`skipSave`, clears the key and reloads.

## Offline catch-up

`save()` stamps `S.t`. On boot, and when the tab comes back (`visibilitychange`), `catchUp(sec)`
replays the idle game in 0.5 s steps with `OFF=true` (no effects), capped at 8 hours (more with
upgrades), then shows "While you were away".

# PLAN_character: your Gruglin's name and look

Status: **C1, C2 and C3 built (look, save, the card, name and pronouns in text).** Mockup: `mockups/gruglin_c0.html`. In C1 a style id is a word
(`braids`, `bow`, `hood`, `brow`, `floppy`, `chunky`, `cone`) stored as `S.me.st`, not a mockup letter.

Today the player's Gruglin has no name. The top bar shows a rank title (`#pname` in `js/ui.js`:
Summongineer, then Warren Keeper at Summongineering 15, then Big Grug at 30), and every player looks
the same: the violet cone hat, goggles on the brow and the staff-wrench, in skin colour Moss
(`#7fbf4d`). This plan lets the player name their Gruglin and choose a boy- or girl-presenting look.

## Andy picks

**Decided (2026-12-16).** Andy: "I like the braid girl and the bushy boy the most, we should have variety".
- **Every style ships.** The card offers Girl and Boy, then a style row with all three styles for
  each look (A/B/C, named, not lettered). This replaces "one style per look" below.
- **Defaults:** Girl → **Braids**, Boy → **Bushy brow**. These show first, already selected.
- **"Either" (they/them): yes**, using today's look. It takes the same style row, or none, as C2
  decides. This is a default I chose because Andy asked for variety; he can still say no.
- **Skin tones: yes**, all four (Moss, Fern, Bog, Lichen). Same reason as above.
- Because every style ships, C1 must draw all six styles in every place the player is drawn, not
  just two.

The options as first offered:

1. **Girl-presenting look:** A Bow, B Braids or C Flower hood.
2. **Boy-presenting look:** A Bushy brow, B Floppy hat or C Chunky.
3. **A third "Either" choice (they/them)?** Yes or no. If yes, it is today's look, so it costs
   no art.
4. **Skin tones?** Yes or no. If yes, four greens: Moss (today's), Fern (lighter), Bog (darker)
   and Lichen (greyer, duller). The names show under each swatch, and the four differ in brightness.

The style letters are only there to compare options in the mockup. The game ships one style per
look, so the card offers just Girl, Boy and (if chosen) Either.

### The options (all keep the hat-and-goggles Summongineer, the staff-wrench and the robe)

| | Girl-presenting | Boy-presenting |
| --- | --- | --- |
| A | **Bow**: a big cream ribbon bow at the back of the cone hat, eye lashes, blush | **Bushy brow**: goggles pushed up onto the hat, thick dark brows, two little tusks |
| B | **Braids**: two dark beaded braids hang from under the hat, lashes, blush | **Floppy hat**: the cone's tip droops forward, tufts on the ear tips, a stubbly chin |
| C | **Flower hood**: a soft hood in the robe colour with a cream flower, a frilled hem, lashes | **Chunky**: a wider body and head, a wide-brim hat with a short crown, a chin tuft |

Every option differs from the others in **outline**, not just colour: the mockup has a
"Silhouettes" toggle that draws each one as one flat shape, and a "Greyscale" toggle. The bow,
braids, hood, floppy tip and brim all change the silhouette. Lashes, brows, tusks and stubble are
inner detail, so none of them is the only cue in any option.

## The "Who are you?" card

- **New game:** shown right after the intro's Begin button, before the first tip. It cannot be
  skipped; the name can be rolled.
- **Name:** a text field, 1 to 14 characters (letters, spaces, `'` and `-`; leading and double
  spaces are removed while typing). A counter shows `n / 14`. **🎲 Roll** picks a random Gruglin
  name from two syllable lists (Mug + bottle, Snib + wick, Nettle + toes, and so on). It never
  rolls a spirit's name (Chopsy, Clonk, Gloop, Mendle, Pip, Brakka, Sparkwick, Fernwhisk) or a rank
  title. A random name is filled in when the card opens, so tapping straight through works.
- **Look:** a three-button (or two-button) toggle that redraws the big preview at once.
  Each button shows its pronouns as small text ("she / her").
- **Skin** (if chosen): four named swatches.
- **A preview line** uses the name and pronoun live: "Mossbottle beat this foe, so she can now
  hunt it on her own…".
- **That's me!** saves, plays the level-up chime and shuts the card. It is greyed out while the
  name is empty.
- Small text under it: "Change this any time: tap your Gruglin, or ⚙️ Settings → You."

### Changing it later

- **⚙️ Settings → You:** a new row at the top of Settings with your portrait, name and look, and a
  Change button that opens the same card (without "Keep as is").
- **Tapping your Gruglin** in the village (today it is the `{me:1}` hit spot in `js/hub.js`) opens the
  same card. A tap during a lunge or a task does not stop the task.
- It is free and can be done any number of times.

## Where the name shows

- **Top bar:** "Name · rank" in `#pcard`, the name in gold and bold, the rank smaller in grey
  after a middle dot. The rank shortens with an ellipsis when it doesn't fit, never the name.
  `#pcard` grows from 146 to about 170 px wide; the action card beside it shrinks.
  A save with no name shows the rank alone, as today.
- **Banners and modals that speak to you.** Andy (2026-12-16): "Keep all seven". All ship in C3:
  - The intro's last line, after the card: "Welcome to Hollowburrow, Name."
  - Welcome-home modal (`showHubNews`, `js/hub.js`): "Welcome home, Name".
  - While-you-were-away modal (`js/save.js`): "While you were away, Name…" as the small heading.
  - First Train hint (`js/main.js` intro): "tap Train and Name gets to work. Name keeps working
    while you're away."
  - Rummage Cart robe line (`js/ui.js` SHOP): "A new robe colour for Name."
  - The battle bar (`#bptxt`, `js/board.js`): "Name 14 / 20".
  - The skill scene's aria-label (`js/hub.js` skillPageHTML): "Name at work".
- Spirits do not use the name in their lore or banners for now (lore is about them, not you).

## Pronouns

Almost all text says "you". The lines that talk about your Gruglin in the third person are these.
All already say "their", so with the "Either" look nothing changes:

| Where | Line today |
| --- | --- |
| `js/board.js:522` (auto-hunt unlocked, after a battle) | "Your Summongineer can now hunt them on **their** own." |
| `js/hub.js:274` (Hunt help text) | "your Summongineer then hunts it on **their** own, even while you're away" |
| `js/ui.js:252` (auto-hunt tip) | "your Summongineer can now hunt it on **their** own, even while you're away" |

Lines that name the Summongineer without a pronoun (they can take the name instead):
`js/main.js:26` (twice), `js/ui.js:22` ("what your Summongineer is doing"), `js/ui.js:93` (robe).

A helper `pro(k)` returns the word for the chosen look: `pro('own')` gives her, his or their;
`pro('they')` gives she, he or they. Only C3 calls it. New third-person lines must use it.

Side note, not in this plan: two spirits already have pronouns in their lore (Gloop "him",
Fernwhisk "She"), but every spirit uses the same body. Spirit looks could borrow these options later.

## Saves

- New field `S.me = {name, look, skin}`: `look` is `'g'`, `'b'` or `'t'` (Either, today's look);
  `skin` is `'moss'`, `'fern'`, `'bog'` or `'lichen'`. `fresh()` sets `S.me=null`.
- **Bump `SAVE_V` from 7 to 8.** The `migrate()` step for `v<8` sets `s.me=null` and, for a save that
  had begun (`d.intro`), marks `s.meAsk=1`.
- `S.me===null` means "not chosen yet". The game then draws today's look (Moss skin, `look:'t'`) and
  the top bar shows the rank alone.
- **Old saves** see the card once on their next load, after any away or welcome-home modal. It has
  an extra **Keep as is** button that sets `S.me={name:'',look:'t',skin:'moss'}`: nothing changes,
  and the card never shows again by itself (Settings → You still opens it).
  If Andy says no to "Either", Keep as is still keeps today's look; it just is not offered on the
  card.
- Export and import carry `S.me` like any other field. Test mode's own save key is unchanged.

## Every place your Gruglin is drawn

All go through `drawGruglin` (`js/render.js`) with `player:1`. Today four call sites build the
player look by hand (`{skin:'#7fbf4d',body:robeCol(),player:1,…}`). C1 replaces them with one
helper, `meLook(extra)`, that adds `skin`, `pres` and `st` from `S.me`:

| Where | Call | Size |
| --- | --- | --- |
| Village sprite | `js/hub.js:189` | scale 1.1 |
| Skill-page scenes | `js/vignette.js:201` (`meLook`, already a helper) | scale 1.05 in a 748×300 canvas |
| Delve map | `js/delve.js:539` (`dPlayer`) | map scale |
| Portraits (intro, away and welcome-home modals) | `js/ui.js:14` (`portrait('player')`) | 52-unit box |
| Battle portrait (**new**) | `#bplayer` in `index.html` / `js/board.js` | a 40 px portrait beside the HP bar |

`portraitSil()` (the locked-spirit silhouette) is not the player and is unchanged. Changing the look
clears the `portraits` cache, the same way `wear()` does for robes.

Inside `drawGruglin`, the player branch gains `o.pres` and `o.st` checks (the mockup's `drawG` is the
reference). They touch only the body width, the hem, the ears, braids, eyes, mouth, headwear and
goggles height. Spirits are unaffected.

## The Rummage Cart's new looks

- **Robes** (the 5 `ROBES` colours) recolour the robe on every look. The flower hood (girl C) is
  made of robe cloth, so it takes the robe colour too. The bow, flower, braids, brim band and
  pompom keep fixed colours (cream, dark brown and gold) that stand out from every robe by
  brightness, so the look's signature shape never blends into a robe.
- **Auras** are for spirits only and do not change.
- **Rule for future cosmetics:** each look has one **signature shape** (bow, braids, flower,
  brows, floppy tip or build) that every cosmetic keeps. A future hat replaces the hat, but the
  bow or flower moves onto it and braids still hang below it. Shop text says "for Name", not
  "for your Summongineer".
- The cart's "new looks" wording stays; no look-specific items are planned in this phase.

## Phases (one session each)

- **C1: look and save.** `S.me`, `SAVE_V` 8 and the migrate step, the chosen girl and boy styles
  (plus skin tones if chosen) in `drawGruglin`, and the `meLook()` helper at all four draw sites.
  A test sets each look and checks that every site draws without errors and the portrait cache
  clears. No card yet: test mode can set `S.me` by hand. Notes: notes/saves.md and the art notes.
- **C2: the "Who are you?" card.** The card on a new game after Begin, and once for old saves with
  Keep as is. Random names and name checks. Settings → You, and tapping your Gruglin in the
  village. Checked at phone size and at 466×590 (iPhone Duo closed). Tests: a new game sees the
  card; an old save sees it once; Keep as is changes nothing.
- **C3: name and pronouns in text.** The top bar "Name · rank", the `pro()` helper, the three
  pronoun lines, the name lines Andy keeps from the list above, and the battle portrait. Version
  bump, changelog entry and `sw.js` `CACHE`.

C1 and C2 can each ship alone behind the old look; C3 is the release Andy announces. The polish
work (PLAN_polish.md, outlines) also touches `drawGruglin`, so C1 should not run alongside a
polish phase that edits `js/render.js`.

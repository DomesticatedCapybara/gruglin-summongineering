# Plan: a chiptune soundtrack

Andy (2026-12-15): "we need a charming chiptune soundtrack". This is the plan for it, one session per phase
after M1. Notes on how the code works live in `notes/audio.md` once it exists.

## What we're making

Original tunes only, written for this game: no melody, riff or chord loop borrowed from another game or song.

| Track | Where it plays | Feel |
| --- | --- | --- |
| **Hollowburrow Hearth** (village) | The hub, its pages and sheets | Cozy and a bit goblin-mischievous: swung, plinky lead, oom-pah bass, sneaky chromatic steps. 60 to 90 s loop. |
| **Board Scramble** (battle) | Battle boards (Hunt, bounties) | Bouncier and quicker, the village motif turned brave; driving bass, full drums. |
| **Quiet Hands** (Focus) | Focus and workshop boards | A calmer variant of the village theme: same key, slower, no drums, soft arpeggios. Only if it fits after M2; else Focus uses the village theme. |
| **Under the Roots** (delve) | The delve map and its skirmishes | Tense but cute: minor key, tiptoeing bass, dripping echo notes, a lantern "tick". |
| **Old Bones Stir** (boss loop) | The boss floor once the boss is seen, and its board | Short, urgent loop (about 20 s) built on the delve motif. |
| **Stingers** (one-shots, 1 to 3 s) | Level-up, summon, victory, delve clear, faint | Each a short phrase; the theme ducks under it and comes back. |

## How it's built

- **An in-code chiptune sequencer** in a new `js/music.js`. No audio files, so offline play stays small and the
  service worker caches one more small script.
- **Voices:** two pulse channels (12.5 %, 25 % and 50 % duty, made with `PeriodicWave`), a triangle bass, and a
  noise channel (long and short "metallic" noise buffers for shakers, hats, snare and a pitch-drop kick).
- **Songs are data:** each song is a tempo, key, swing, sections (chords per bar plus a melody line in a small
  ABC-like notation) and a form that says which part each voice plays on each pass (melody, harmony, echo,
  arpeggio, oom-pah or walking bass, drum patterns). Alternate passes on odd loops, so the exact repeat is twice
  the loop length.
- **Scheduling:** the song is turned into a sorted event list once; a lookahead timer schedules notes on the
  `AudioContext` clock a fraction of a second ahead. Tests read the event list without any sound.

## Mixing

- Music goes through its own bus (Music volume) and a duck gain; sound effects go straight out, louder.
- Every sound effect briefly ducks the music (small effects a little, big ones more), then it eases back.
- Stingers duck the theme for their length.

## Settings and saves

- Settings gets a **Music** section: On / Off and a volume slider (with a percent shown in text), apart from
  Sound effects.
- Values live in `S.set.music` and `S.set.mvol`. `migrate` already merges `S.set` onto the defaults on every load,
  so older saves get them without a version step; a later phase that changes the save's shape raises `SAVE_V` and
  adds a step.

## Behaviour

- **Starts only after the first tap** (a real, trusted touch or key), never on load.
- **Pauses when the tab is hidden** (the audio clock is suspended) and picks up where it was on return.
- **Crossfades** (about 0.8 s) when the screen's track changes; a track that is already playing carries on.
- **Lite** drops the extra voice (harmony, echo, arpeggio) and the vibrato. **Calm** leaves the music alone
  (it's about motion and flashes).
- **Surprise reveals:** the delve and boss tracks never play, show or get named anywhere (Settings, changelog)
  before the delve door is open; the boss loop only plays once the boss has been seen.

## Phases

| Phase | What | Status |
| --- | --- | --- |
| **M0** | This plan. | Done 2026-12-15 |
| **M1** | The sequencer (`js/music.js`), the village theme, Music on/off and volume in Settings, first-tap start, pause when hidden, ducking under effects, Lite voices, tests, and `mockups/music_m1.html` to listen. v1.13. | Done 2026-12-15 |
| **M2** | Battle-board theme and the Focus variant; crossfades between the village and boards; the tests check each board picks its track. | |
| **M3** | Stingers: level-up, summon, victory, faint (and delve clear, gated); they duck the theme. | |
| **M4** | Delve theme and the boss loop, both gated by the door and the boss being seen; checks that a new save never schedules them. | |
| **M5** | Polish: balance against effects on Andy's phone, loop seams, a Music test page for listening to every track, and tuning after Andy's playtest. | |

Each phase bumps the version, adds a changelog line (spoiler-free), keeps `TEST OK` and gets a mockup or listen
page Andy can open before it ships.

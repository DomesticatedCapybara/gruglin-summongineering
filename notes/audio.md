# Audio

## Sound effects

`js/audio.js`: `unlockAudio` makes the one `AudioContext` (`AC`) on the first tap when Sound effects or Music is on;
`tone` plays a short synth note; `sfx(key)` plays an effect (and its buzz through `buzz`, `HAP`). A sound never
carries meaning alone: each comes with a pop, toast or icon. Every effect that plays calls `musicDuck(key)`.
Button presses use the tactile kit's `uiTap` / `uiClack` / `uiNo` in `js/feel.js` (HAP `tap`, `clack`, `uino`;
notes/ui.md "Tactile kit"); `sfx('tap')` hands over to `uiTap()` unless a press just ticked.
Rewards (G2, notes/ui.md "Rewards you can see"): `bag` (an item lands), `roll` (odometer ticks, more for a bigger jump),
`levelA` (fanfare, a low thump, then a chord as the unlock card rises) and `levelB` (the ribbon's fanfare). The old
`level` sound stays for bonds and Lucky Finds.
The guide's combat reveal (v1.26) plays `squelch`: a soft wet slide down, a pop and a cheeky two-note wobble (also
when you tap the garden Mudslug), always with the banner or a burst.

## Music

`js/music.js`, an in-code chiptune sequencer (PLAN_music.md). No audio files.

- **Songs** (`SONGS`) are data: tempo, key, swing, sections (`ch` chords per bar, `mel` melody in the ABC-like
  notation described at the top of the file, 8 eighths a bar) and a `form` of passes, each `voice:part[:option]`
  words, with an `alt` used on odd loops. Voices: `lead` and `p2` (pulse waves, 12.5/25/50 % duty from
  `PeriodicWave`), `bass` (triangle), `dr` (noise: shaker, hat from a short "metallic" shift-register buffer,
  snare, and a pitch-drop kick). Parts: `mel`, `harm`, `echo`, `arp`, `pah`, `oom`, `walk`, `long`, and drum
  patterns `shaker`, `tip`, `full` (fill in a section's last bar).
- **Events:** `musicEvents(name, odd)` turns a song into a sorted, cached list of `{t, d, v, m|k, g, du, x, vib}` for
  one loop (`.len` seconds, `.bar` one bar). Swing moves each beat's second eighth to `swing` of the beat.
  `musicCheck(name)` lists parse problems (bars that aren't 8 eighths, bad words or chords).
- **Playing:** `musicPlay(name)` crossfades (0.8 s) from the track playing; a 50 ms timer runs `musicPump(now)`,
  which schedules events up to 0.35 s ahead on the audio clock (`mVoice`, `mDrum`), steps loops and skips events
  that are already past after a stall. Extra voices (`x`: harm, echo, arp) and vibrato are skipped with Lite.
- **Mixing:** each track has its own gain (for crossfades) into `M.bus` (Music volume: `mvol` squared, 0 when off),
  then `M.duck`, then the speakers. Effects go straight out. `musicDuck` dips the music to 70 % for small effects
  (`M_LIGHT`) and 40 % for the rest, easing back over about half a second.
- **When it plays:** only after the first trusted tap or key (`musicTap`, capture listeners on the document;
  synthetic events don't count). `musicSync()` starts, stops or re-levels after any setting change. A hidden tab
  stops the timer and suspends the audio clock (`musicVis`), so the song resumes where it was. `musicWant()` names
  the track for the current screen: only `village` in M1.
- **Surprise reveals:** delve and boss music (M4) must never be scheduled or named before the door is open.

### Tracks

| Track | Key, tempo | Notes |
| --- | --- | --- |
| `village` "Hollowburrow Hearth" | F major, 100 bpm, swing 0.6 | 32 bars, 76.8 s; form A1 A2 B C (B tiptoes in D minor, C is a slow hearth bridge); odd loops swap lead duty, echo/arp/harmony and bass style. |

Listen without the game: `mockups/music_m1.html` (not cached by `sw.js`).

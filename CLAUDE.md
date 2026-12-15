# CLAUDE.md

Guidance for Claude Code sessions in this repository. It only holds what every session needs;
details live in the per-area files in `notes/` (index: `NOTES.md`; read only the file and section
your task touches). `PLAN_<topic>.md` files hold designs Andy has agreed.

## Standards

This project follows `../game-dev-standards/STANDARDS.md`, the shared standard for all of Andy's
games. Read the sections your task touches. Frumbo the Frog (`../frumbo-the-frog`) is the worked
example. This game is HTML/JS, not Godot; the differences are listed under "Differences from the
standard" below.

## Project

"Gruglin Summongineering": a phone-friendly idle RPG with match-3 boards, played from a run-down
2.5D isometric village hub (PLAN_hub.md). You are the Summongineer, the last Gruglin in Hollowburrow: gather, refine and
fight, then call back the spirits of the Gruglins who lived there as companions. Played in a phone
browser or installed to the home screen (PWA, offline after the first visit).

Plain HTML, CSS and JS with no build step: `index.html` loads `css/style.css` and the classic
scripts in `js/` in order. They share one top-level scope (see notes/code.md). `sw.js` caches every
file for offline play.

## Rules that always apply

- **Original content only.** Borrow genre mechanics (idle skilling, match-3), never names,
  characters, art or places from other games.
- **Never colour alone.** Andy is deutan (red-green colour blind). Pair colour with shape,
  brightness, an icon or text. Name colours in words when describing them.
- **Surprise reveals.** Text, icons, tips and menus never hint at a foe, area, mechanic or story beat
  before the player unlocks it. The early game stays cozy.
- **Keep it forgiving.** Fainting costs nothing lasting; idle progress keeps ticking while away.
- **Tests never touch the player's save** (test mode uses its own save key: notes/saves.md).
- **A new feature or change updates its area file in `notes/`,** not this file.

## The repo is the source of truth

The game began as a claude.ai artifact. The artifact is now only republished from this repo, never
edited there and copied back.

## Running and testing

`../.claude/launch.json` (in the parent folder) has a config **"gruglin"** that serves this repo on
port 8765. Use the browser pane: `preview_start {name: "gruglin"}`, then open
`http://localhost:8765/`.

- **Tests:** open `http://localhost:8765/tests/` and expect `TEST OK` (notes/testing.md). Run it
  after every change.
- When the browser pane is hidden, `requestAnimationFrame` pauses: tests step the game by hand.

## Pushing, versions and offline cache

- **Pushing to `main` updates the public live link** (GitHub Pages,
  https://domesticatedcapybara.github.io/gruglin-summongineering/). **Push only with Andy's OK.**
  Same for tags and GitHub Releases.
- **Commit identity** is repo-local (DomesticatedCapybara no-reply), already configured. Don't
  change it.
- **Version bump:** `VERSION` in `js/core.js` and the `<title>` in `index.html`, plus an entry in
  the in-game changelog (`js/changelog.js`, Settings → What's new).
- **`sw.js`:** change `CACHE` on every release, and add every new file to `FILES`, or offline
  players get a broken mix of old and new files.

## Differences from the standard (and why)

- **No worktrees by default.** The repo is small and has no import step; one code session at a time
  works in this folder. If two code sessions must run at once, the second uses a worktree in
  `../gruglin-worktrees/<name>` and its own launch config on another port.
- **No test tiers or runner.** One test page in the browser covers the game; it runs in seconds.
- **No build check, builds or crash log.** The browser console is the build check; there is no
  exe. Releases are a tag plus the live link.
- **Saves live in `localStorage`,** not `user://`; the key is the "data path" (notes/saves.md).
- **Code style:** the scripts keep the compact, long-line style inherited from the artifact, with
  2-space indents where there are any. Match the code around your edit; don't reformat files.

## Working efficiently (token use)

- **One session per plan phase** (`PLAN_match3_feel.md`). If a request is too big, say so and split it.
- Read only the `js/` file and notes file your task touches. Take screenshots only for visual work.
- Commit around big or risky changes; minor tweaks can wait.

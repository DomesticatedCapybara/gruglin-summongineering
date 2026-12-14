# Gruglin Summongineering

A phone-friendly idle RPG with match-3 boards. You are the last Gruglin in Hollowburrow: gather,
refine and fight, then call back the spirits of the Gruglins who lived there as companions.

**Play:** https://domesticatedcapybara.github.io/gruglin-summongineering/

The whole game is one self-contained `index.html` (no build step). `sw.js` makes it work offline
once it has been opened, and `manifest.webmanifest` plus the icons let it install to a home screen:

- **iPhone:** open the link in Safari, tap Share, then Add to Home Screen.
- **Android:** open the browser menu and tap Install app or Add to Home screen.

Saves live in the browser on each device. To move one, use Settings → "Move your save between devices".

## Updating

Push to `main`; GitHub Pages republishes in a minute or two. Installed copies pick up the new
`index.html` the next time they open with a connection. Bump `CACHE` in `sw.js` when files are
added or renamed.

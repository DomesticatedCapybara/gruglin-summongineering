// Offline support for Gruglin Summongineering on GitHub Pages.
// The page and its code (html, css, js) are fetched network-first, so a push reaches players at once
// and the page never mixes new html with old scripts; with no signal they fall back to the cache.
// Icons and the manifest are cache-first.
// Only the game page itself is saved as index.html. Any other page on the site (tests, mockups)
// goes straight to the network, so it can never replace the game in the offline cache.
// Change CACHE on every release, and add every new file to FILES.
const CACHE = 'gruglin-v32';
const FILES = ['./', 'index.html', 'manifest.webmanifest', 'icon-180.png', 'icon-192.png', 'icon-512.png', 'icon-512-maskable.png',
  'css/style.css', 'css/me.css', 'js/core.js', 'js/data.js', 'js/icons.js', 'js/world.js', 'js/render.js', 'js/ui.js', 'js/hub.js', 'js/guide.js', 'js/vignette.js', 'js/rebuild.js', 'js/board.js', 'js/delve.js', 'js/audio.js', 'js/feel.js', 'js/trans.js', 'js/reward.js', 'js/me.js', 'js/music.js', 'js/save.js',
  'js/changelog.js', 'js/main.js'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k.startsWith('gruglin-') && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  const req = e.request, url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== location.origin) return;
  if (url.pathname.includes('/tests/')) return; // the test page always runs from the network
  if (req.mode === 'navigate' || req.destination === 'document') {
    const root = new URL('./', self.registration.scope).pathname;
    if (url.pathname !== root && url.pathname !== root + 'index.html') return; // not the game page
    e.respondWith(fetch(req).then(res => {
      if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put('index.html', copy)); }
      return res;
    }).catch(() => caches.match('index.html', { ignoreSearch: true })));
    return;
  }
  if (/\.(js|css)$/.test(url.pathname)) {
    e.respondWith(fetch(req).then(res => {
      if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); }
      return res;
    }).catch(() => caches.match(req, { ignoreSearch: true })));
    return;
  }
  e.respondWith(caches.match(req, { ignoreSearch: true }).then(hit => hit || fetch(req).then(res => {
    if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); }
    return res;
  })));
});

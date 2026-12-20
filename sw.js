const V = 'cs2-1798277710', KEEP = ['cs2-static', V];
self.addEventListener('install', e => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(
  ks.filter(k => !KEEP.includes(k)).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET' || u.origin !== location.origin) return;
  const p = u.pathname;
  if (r.mode === 'navigate' || p.endsWith('/') || p.endsWith('index.html')) {
    e.respondWith(fetch(r, {cache: 'no-cache'}).then(res => { const c = res.clone();
      caches.open(V).then(x => x.put('./', c)); return res; }).catch(() => caches.match('./')));
  } else if (/\/(radars\/|icon)/.test(p)) {
    e.respondWith(caches.match(r).then(hit => hit || fetch(r).then(res => { const c = res.clone();
      caches.open('cs2-static').then(x => x.put(r, c)); return res; })));
  } else if (p.includes('/replays/')) {
    e.respondWith(caches.open(V).then(x => x.match(r).then(hit => { const net = fetch(r).then(res => {
      if (res.ok) x.put(r, res.clone()); return res; }).catch(() => hit); return hit || net; })));
  }
});

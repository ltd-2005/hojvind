// Pictures only. Pages, scripts and styles always come from the network.
// Each address carries ?v=<content stamp>, so a stored picture can be used for good and a changed one is a new address.
const STORE = 'hojvind-photos';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', (e) => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin || !u.pathname.includes('/images/') || !u.searchParams.has('v')) return;
  e.respondWith((async () => {
    const store = await caches.open(STORE).catch(() => null), hit = await store?.match(u.href); if (hit) return hit;
    const res = await fetch(e.request);
    if (store && res.status === 200) { const copy = res.clone(); e.waitUntil((async () => { try { for (const k of await store.keys()) { const o = new URL(k.url); if (o.pathname === u.pathname) await store.delete(k); } await store.put(u.href, copy); } catch { /* storage full */ } })()); }
    return res;
  })());
});

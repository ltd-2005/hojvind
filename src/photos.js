// Every picture on the page is fetched and decoded long before the scroll reaches it.
// Order: what is on screen now, then what is within three screens, then the rest of the page, nearest first.
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
export function startPhotos({ heroWait }) {
  const slots = [...document.querySelectorAll('.ph, .pic')].filter((f) => f.querySelector('img[data-src]')); if (!slots.length) return;
  const c = navigator.connection || {}, slow = c.saveData || /2g|3g/.test(c.effectiveType || '') || (c.downlink || 9) < 3 || /[?&]slow\b/.test(location.search);
  let cap = slow ? 1 : 2; // pixels per CSS pixel: nobody can see more than 2, and a slow line gets 1 first and the sharp file after
  const setSizes = (f, img) => { const w = Math.max(f.offsetWidth, (f.offsetHeight * img.getAttribute('width')) / img.getAttribute('height')), d = devicePixelRatio || 1, s = `${Math.ceil((w * Math.min(d, cap)) / d)}px`; f.querySelectorAll('source').forEach((x) => { x.sizes = s; }); img.sizes = s; };
  const load = async (f, pri) => {
    const img = f.querySelector('img'); if (f.dataset.done || !f.getClientRects().length) return; f.dataset.done = 1; f.dataset.wait = 1;
    // Sized by the whole picture, so that its cropped part still fills the frame sharply.
    img.fetchPriority = pri; setSizes(f, img); f.querySelectorAll('source').forEach((s) => { s.srcset = s.dataset.srcset; }); img.src = img.dataset.src;
    try { await img.decode(); } catch { if (!img.complete) await new Promise((r) => { img.onload = img.onerror = r; }); }
    img.classList.add('ok'); delete f.dataset.wait;
  };
  const near = (k) => (f) => { const r = f.getBoundingClientRect(); return r.bottom > -innerHeight * k && r.top < innerHeight * (1 + k); };
  const run = async () => {
    const first = Promise.all(slots.filter(near(0)).map((f) => load(f, 'high')));
    await Promise.race([Promise.all([first, heroWait]), wait(slow ? 4000 : 1500)]);
    // Also catches jumps (End key, scrollbar drag) and pictures that a resize brings into the layout.
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { load(e.target, near(0)(e.target) ? 'high' : 'auto'); if (e.target.dataset.done) io.unobserve(e.target); } }), { rootMargin: slow ? '200% 0px' : '300% 0px' });
    slots.forEach((f) => io.observe(f)); if (c.saveData) return;
    const work = async () => { for (;;) { const left = slots.filter((f) => !f.dataset.done && f.getClientRects().length); if (!left.length) return; const top = (f) => Math.abs(f.getBoundingClientRect().top); await load(left.reduce((a, b) => (top(b) < top(a) ? b : a)), 'low'); } };
    await Promise.all(Array.from({ length: slow ? 2 : 6 }, work));
    if (slow && devicePixelRatio > 1) { cap = 2; for (const f of slots.filter((x) => x.dataset.done)) { const img = f.querySelector('img'), was = img.currentSrc; setSizes(f, img); await wait(50); if (!img.complete || img.currentSrc !== was) await img.decode().catch(() => {}); } }
  };
  run();
  // Keeps pictures on the visitor's own machine, so the next page and the next visit show them at once.
  if ('serviceWorker' in navigator && import.meta.env.PROD && window.top === window && !/[?&]nosw\b/.test(location.search)) { const go = () => navigator.serviceWorker.register('sw.js').catch(() => {}); if (document.readyState === 'complete') go(); else addEventListener('load', go); }
}

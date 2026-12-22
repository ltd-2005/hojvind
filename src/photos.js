// Photos already on screen load first; the rest follow nearest first, decoded before they show.
export function startPhotos({ lift, heroWait }) {
  const slots = [...document.querySelectorAll('.ph')].filter((f) => f.querySelector('img[data-src]')); if (!slots.length) return;
  const c = navigator.connection || {}, slow = c.saveData || /2g|3g/.test(c.effectiveType || '') || (c.downlink || 9) < 2;
  const load = async (f, pri) => { const img = f.querySelector('img'); if (!img || f.dataset.done || !f.getClientRects().length) return; f.dataset.done = 1; f.dataset.wait = 1;
    const w = Math.ceil(f.offsetWidth); img.sizes = `${w}px`; if (pri) img.fetchPriority = 'high';
    f.querySelectorAll('source').forEach((s) => { s.sizes = `${w}px`; s.srcset = s.dataset.srcset; }); img.src = img.dataset.src;
    try { await img.decode(); } catch { /* the tinted box stays */ } img.classList.add('ok'); delete f.dataset.wait; };
  const inView = (f) => { const r = f.getBoundingClientRect(); return r.bottom > 0 && r.top < innerHeight; };
  slots.filter(inView).forEach((f) => load(f, true));
  const near = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) load(e.target); }), { rootMargin: '200% 0px' });
  const rest = async () => { await heroWait; slots.forEach((f) => near.observe(f)); await lift; if (c.saveData) return;
    const q = slots.filter((f) => !f.dataset.done).sort((a, b) => Math.abs(a.getBoundingClientRect().top) - Math.abs(b.getBoundingClientRect().top)); const work = async () => { for (let f; (f = q.shift());) await load(f); }; for (let i = 0; i < (slow ? 1 : 4); i++) work(); };
  rest();
}

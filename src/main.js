import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { KITES } from './content/kites.js';
import { startPhotos } from './photos.js';

gsap.registerPlugin(ScrollTrigger);
gsap.ticker.lagSmoothing(0); gsap.config({ force3D: 'auto' });
ScrollTrigger.config({ ignoreMobileResize: true });
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const reduced = matchMedia('(prefers-reduced-motion:reduce)').matches, fine = matchMedia('(hover:hover) and (pointer:fine)').matches;
const root = document.documentElement, first = root.classList.contains('first');
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), mix = (a, b, t) => a + (b - a) * t, smooth = (t) => { t = clamp(t); return t * t * (3 - 2 * t); };
const seg = (p, a, b) => smooth((p - a) / (b - a));

/* ---------- one scroll clock ---------- */
let lenis = null, scrollY0 = scrollY;
if (!reduced) {
  lenis = new Lenis({ lerp: 0.085, wheelMultiplier: 0.9, smoothWheel: true, anchors: { offset: 0 } });
  document.addEventListener('scroll', (e) => { if (lenis.isScrolling === 'smooth') e.stopImmediatePropagation(); }, { capture: true, passive: true });
  gsap.ticker.add((t) => lenis.raf(t * 1000), false, true);
}
const onScroll = []; // called with (y, dy) once per frame while scrolling
const report = (y) => { const dy = y - scrollY0; scrollY0 = y; onScroll.forEach((f) => f(y, dy)); };
if (lenis) lenis.on('scroll', (l) => { if (l.isScrolling !== 'native') ScrollTrigger.update(); report(l.animatedScroll); });
else addEventListener('scroll', () => report(scrollY), { passive: true });

/* ---------- cover: welcome and page changes ---------- */
const cover = $('.cover'); let heroReady, lifted; const heroWait = new Promise((r) => { heroReady = r; }), lift = new Promise((r) => { lifted = r; });
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
(async () => {
  await Promise.race([document.fonts.ready, wait(2500)]);
  if (first) { cover.classList.add('w'); await Promise.all([wait(700), Promise.race([$('[data-hero]') ? heroWait : 0, wait(4500)])]); try { sessionStorage.hv = 1; } catch { /* private mode */ } }
  else await Promise.race([$('[data-hero]') ? heroWait : 0, wait(700)]);
  root.classList.remove('first'); cover.classList.add('off'); setTimeout(lifted, first ? 260 : 60);
})();
const COVERS = ['#ff4a22', '#062b42', '#22595c', '#5300ff'];
addEventListener('click', (e) => {
  const a = e.target.closest?.('a[href]'); if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.button) return;
  const u = new URL(a.href, location.href); if (u.origin !== location.origin || !/\.html$|\/$/.test(u.pathname) || (u.pathname === location.pathname && u.hash)) return;
  if (reduced) return; e.preventDefault();
  if (u.pathname === location.pathname) { menu(false); lenis?.scrollTo(0, { duration: 1.2 }); return; }
  const c = COVERS[u.pathname.length % 4]; try { sessionStorage.hvc = c; } catch { /* private mode */ }
  root.style.setProperty('--cv', c); $('.cv-w').style.display = 'none'; cover.classList.remove('off'); cover.classList.add('pre'); void cover.offsetWidth; cover.classList.remove('pre'); cover.classList.add('go');
  setTimeout(() => { location.href = u.href; }, 430);
});
addEventListener('pageshow', (e) => { if (e.persisted) { cover.classList.remove('go', 'pre'); cover.classList.add('off'); } });

/* ---------- header, menu, scrollbar, toast ---------- */
const hd = $('.hd'), mb = $('.mb'), mn = $('#menu');
function menu(on) { mn.classList.toggle('on', on); mn.inert = !on; mb.setAttribute('aria-expanded', on); mb.textContent = on ? 'Close' : 'Menu'; $('#main').inert = on; $('.ft').inert = on; if (lenis) on ? lenis.stop() : lenis.start(); if (on) $('a', mn).focus({ preventScroll: true }); }
mb.addEventListener('click', () => menu(!mn.classList.contains('on')));
addEventListener('keydown', (e) => { if (e.key === 'Escape' && mn.classList.contains('on')) { menu(false); mb.focus(); } });
onScroll.push((y, dy) => { if (Math.abs(dy) > 2) hd.classList.toggle('up', dy > 0 && y > 120); });
hd.addEventListener('focusin', () => hd.classList.remove('up'));
const bar = $('.sb i'), track = $('.sb'); let barH = 60, docH = 1, trackH = 1;
const place = (y) => { bar.style.transform = `translateY(${clamp(y / docH) * (trackH - barH)}px)`; };
const sizeBar = () => { docH = Math.max(1, root.scrollHeight - innerHeight); trackH = track.clientHeight; barH = Math.max(48, trackH * innerHeight / root.scrollHeight); bar.style.height = `${barH}px`; place(scrollY); };
onScroll.push(place); new ResizeObserver(sizeBar).observe(document.body); addEventListener('resize', sizeBar);
{ let from = null; track.addEventListener('pointerdown', (e) => { e.preventDefault(); track.setPointerCapture(e.pointerId); const r = bar.getBoundingClientRect(); from = e.clientY >= r.top && e.clientY <= r.bottom ? e.clientY - r.top : barH / 2; move(e); });
  const move = (e) => { if (from === null) return; const y = clamp((e.clientY - 4 - from) / (trackH - barH)) * docH; lenis ? lenis.scrollTo(y, { immediate: true }) : scrollTo(0, y); };
  track.addEventListener('pointermove', move); for (const t of ['pointerup', 'pointercancel']) track.addEventListener(t, () => { from = null; }); }
const toast = $('.toast'); let tt;
document.addEventListener('click', (e) => { const b = e.target.closest('[data-decoy]'); if (!b) return; e.preventDefault(); toast.textContent = 'This button is only for show. Nothing was sent or ordered.'; toast.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => toast.classList.remove('on'), 3200); });
$$('[data-form]').forEach((f) => f.addEventListener('submit', (e) => e.preventDefault()));

/* ---------- reveals ---------- */
$$('[data-lines]').forEach((h) => $$('.ln', h).forEach((l, i) => l.style.setProperty('--k', i)));
$$('.g,.steps,.pr').forEach((g) => $$(':scope>[data-fade]', g).forEach((x, i) => x.style.setProperty('--k', i % 3)));
$$('.sec .ph,.jr .ph,.jr3 .ph,.job .ph,.look .ph,.work-p,.sec0 .ph,.panel .g>.ph').forEach((x) => { if (!x.closest('.pair,.kc')) x.dataset.rise = ''; });
const seen = new IntersectionObserver((es) => es.forEach((e) => { if (!e.isIntersecting) return; seen.unobserve(e.target); const t = e.target;
  if (t.matches('[data-lines]')) $$('.ln', t).forEach((l, i) => { l.classList.add('in'); setTimeout(() => l.classList.add('done'), 850 + i * 70); }); else t.classList.add('in'); }), { rootMargin: '0px 0px -9% 0px' });
const armReveals = () => $$('[data-lines],[data-fade],[data-rise],.bars').forEach((x) => seen.observe(x));
lift.then(armReveals);

/* ---------- overlapping panels: the one being covered drifts at half speed ---------- */
if (!reduced) $$('.panel').forEach((p) => { const next = p.nextElementSibling || (p.parentElement.matches('.stack-w') ? p.parentElement.nextElementSibling : $('.ft')) || $('.ft');
  const nx = next?.matches('.stack-w') ? next.firstElementChild : next; if (!nx?.matches('.panel,.ft')) return;
  gsap.fromTo($('.drift', p), { y: 0 }, { y: () => innerHeight * 0.5, ease: 'none', scrollTrigger: { trigger: p, start: 'bottom bottom', end: 'bottom top', scrub: true, invalidateOnRefresh: true } }); });
if (!reduced) $$('.give').forEach((p) => gsap.fromTo(p, { scale: 0.95 }, { scale: 1, ease: 'none', transformOrigin: '50% 0', scrollTrigger: { trigger: p, start: 'top bottom', end: 'top 45%', scrub: true } }));
if (!reduced && innerWidth > 900) $$('[data-par]').forEach((x, i) => gsap.fromTo(x, { y: i % 2 ? 60 : 20 }, { y: i % 2 ? -60 : -20, ease: 'none', scrollTrigger: { trigger: x, start: 'top bottom', end: 'bottom top', scrub: true } }));

/* ---------- photo that tilts and changes every two seconds ---------- */
$$('[data-tilt]').forEach((t) => { const ph = $$('.ph', t), rest = [-5, 0, 5, -1]; let i = 0, vis = false; new IntersectionObserver(([e]) => { vis = e.isIntersecting; }).observe(t); if (ph.length < 2 || reduced) return;
  setInterval(() => { if (!vis || document.hidden) return; const a = ph[i], j = (i + 1) % ph.length, b = ph[j]; if (b.dataset.wait) return; const r = rest[j % 4], from = r + (j % 2 ? 15 : -15); i = j;
    gsap.timeline().to(a, { opacity: 0, duration: 0.4, ease: 'power1.inOut' }).set(a, { visibility: 'hidden' }).set(b, { visibility: 'visible' }).fromTo(b, { opacity: 0, rotate: from, scale: 0.9 }, { opacity: 1, rotate: r, scale: 1, duration: 0.65, ease: 'power2.inOut' }); }, 2100); });

/* ---------- moving strips ---------- */
const loops = []; let push = 0; onScroll.push((_, dy) => { push = clamp(push + dy * 0.05, -14, 14); });
$$('[data-mq]').forEach((m, i) => loops.push({ el: $('.mq-t', m), run: () => $('.mq-r', m).offsetWidth, x: 0, v: (i % 2 ? -1 : 1) * 70, axis: 'x', host: m }));
$$('[data-cols]').forEach((c) => $$('.col', c).forEach((col, i) => { const n = col.children.length; for (let k = 0; k < 2; k++) for (let j = 0; j < n; j++) { const q = col.children[j].cloneNode(true); q.setAttribute('aria-hidden', 'true'); q.removeAttribute('data-ph'); q.dataset.copy = ''; col.append(q); } loops.push({ el: col, run: () => (col.scrollHeight + 34) / 3, x: 0, v: i ? -34 : 34, axis: 'y', host: c }); }));
const measure = () => loops.forEach((l) => { l.w = l.run(); }); measure(); document.fonts.ready.then(measure); addEventListener('resize', measure);
{ const io = new IntersectionObserver((es) => es.forEach((e) => loops.forEach((l) => { if (l.host === e.target) l.on = e.isIntersecting; }))); loops.forEach((l) => io.observe(l.host));
  if (!reduced) gsap.ticker.add((_, dt) => { push *= Math.pow(0.9, dt / 16.7); for (const l of loops) { if (!l.on || !l.w) continue; l.x += (l.v + Math.sign(l.v) * Math.abs(push) * 34) * Math.min(dt, 50) / 1000; l.x = ((l.x % l.w) + l.w) % l.w; l.el.style.transform = l.axis === 'x' ? `translate3d(${-l.x}px,0,0)` : `translate3d(0,${-l.x}px,0)`; } }); }

/* ---------- light that glides after the pointer over photos ---------- */
if (fine && !reduced) { let cur = null, x = 0, y = 0, tx = 0, ty = 0, live = false;
  const step = () => { if (!cur) return; x += (tx - x) * 0.13; y += (ty - y) * 0.13; cur.style.setProperty('--sx', `${x.toFixed(1)}px`); cur.style.setProperty('--sy', `${y.toFixed(1)}px`); if (Math.abs(tx - x) + Math.abs(ty - y) < 0.3) { gsap.ticker.remove(step); live = false; } };
  addEventListener('pointermove', (e) => { const p = e.target.closest?.('.ph'); if (p !== cur) { cur?.classList.remove('lit'); cur = p; p?.classList.add('lit'); if (p) { const r = p.getBoundingClientRect(); x = e.clientX - r.left - r.width / 2; y = e.clientY - r.top - r.height / 2; } } if (!p) return; const r = p.getBoundingClientRect(); tx = e.clientX - r.left - r.width / 2; ty = e.clientY - r.top - r.height / 2; if (!live) { live = true; gsap.ticker.add(step); } }, { passive: true }); }

/* ---------- headline letters thin out near the pointer ---------- */
if (fine && !reduced) $$('[data-kin]').forEach((w) => { const txt = w.textContent; w.innerHTML = [...txt].map((c) => `<span class="kc">${c}</span>`).join(''); const ch = $$('.kc', w).map((el) => ({ el, w: 900, t: 900 })); let box = [];
  const lock = () => { ch.forEach((c) => { c.el.style.width = ''; }); const ws = ch.map((c) => c.el.getBoundingClientRect().width); ch.forEach((c, i) => { c.el.style.width = `${ws[i]}px`; }); box = null; }; document.fonts.ready.then(lock); addEventListener('resize', lock);
  let live = false; const step = () => { let m = 0; for (const c of ch) { const d = c.t - c.w; if (Math.abs(d) < 1) continue; c.w += d * 0.16; m = 1; c.el.style.fontWeight = Math.round(c.w); } if (!m) { gsap.ticker.remove(step); live = false; } };
  addEventListener('pointermove', (e) => { if (scrollY0 > innerHeight * 1.2) return; const b = ch.map((c) => c.el.getBoundingClientRect()); ch.forEach((c, i) => { const r = b[i], d = Math.hypot(e.clientX - r.left - r.width / 2, e.clientY - r.top - r.height / 2) / innerHeight; c.t = 900 - 420 * smooth(1 - d / 0.42); }); if (!live) { live = true; gsap.ticker.add(step); } }, { passive: true }); });

/* ---------- folds ---------- */
const later = (() => { let t; return () => { clearTimeout(t); t = setTimeout(() => { ScrollTrigger.refresh(); measure(); lenis?.resize(); }, 760); }; })();
$$('.folds').forEach((g) => $$('.fold', g).forEach((f, i) => { const b = $('button', f), set = (on) => { f.classList.toggle('open', on); b.setAttribute('aria-expanded', on); }; if (!i) set(true);
  b.addEventListener('click', () => { const on = !f.classList.contains('open'); $$('.fold', g).forEach((o) => { if (o !== f) { o.classList.remove('open'); $('button', o).setAttribute('aria-expanded', false); } }); set(on); later(); }); }));

/* ---------- shop filter ---------- */
$$('[data-shop]').forEach((s) => $$('.chip', s).forEach((c) => c.addEventListener('click', () => { const v = c.dataset.f; let n = 0; $$('.chip', s).forEach((o) => o.setAttribute('aria-pressed', o === c)); $('.cards', s).classList.toggle('f', v !== 'all');
  $$('.kc', s).forEach((k) => { k.hidden = v !== 'all' && !k.dataset.w.split(' ').includes(v); if (!k.hidden) { n++; if (!reduced) gsap.fromTo(k, { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 0.6, delay: n * 0.05, ease: 'expo.out' }); } }); $('.none', s).hidden = !!n; later(); })));

/* ---------- wind ---------- */
$$('[data-wind]').forEach((s) => { const inp = $('input', s), out = $('output', s), txt = $('.wr', s), ln = $('.wl', s), kt = $('.wk', s), tl = $('.wt', s), st = { v: 0 };
  const say = (v) => { if (v < 2) return 'Too still for anything we make. A good day for tidying the string shelf.'; if (v > 18) return 'Stay in. The gulls have.'; const best = KITES.filter((k) => v >= k.wind[0] && v <= k.wind[1]).sort((a, b) => Math.abs(v - (a.wind[0] + a.wind[1]) / 2) - Math.abs(v - (b.wind[0] + b.wind[1]) / 2)); return `Take ${best[0].name}${best[1] ? `, or ${best[1].name} if you want a change` : ''}.`; };
  const draw = () => { const v = st.v, a = clamp(v / 14), x = mix(92, 322, a), y = v < 2 ? mix(250, 180, v / 2) : mix(150, 62, clamp((v - 2) / 9)), sag = mix(70, 6, a); ln.setAttribute('d', `M40 268Q${(40 + x) / 2 + 14} ${(268 + y) / 2 + sag} ${x} ${y}`); kt.setAttribute('transform', `translate(${x} ${y}) rotate(${mix(-8, 48, a)})`); const w = mix(16, 5, a), l = mix(16, 26, a); tl.setAttribute('d', `M0 50q${w} ${l / 2} 0 ${l}t0 ${l}t0 ${l}`); out.style.fontWeight = Math.round(mix(480, 900, clamp(v / 16))); };
  const set = (d = 0.7) => { const v = +inp.value; out.textContent = v; txt.textContent = say(v); gsap.to(st, { v, duration: reduced ? 0 : d, ease: 'power3.out', overwrite: true, onUpdate: draw, onComplete: draw }); }; inp.addEventListener('input', () => set()); set(0); });

/* ---------- map and opening hours ---------- */
$$('.map').forEach((m) => { const on = (i) => $$('[data-i]', m).forEach((x) => x.classList.toggle('on', x.dataset.i === i)); $$('[data-i]', m).forEach((x) => { for (const t of ['pointerenter', 'focus', 'click']) x.addEventListener(t, () => on(x.dataset.i)); }); on('0'); });
$$('[data-open]').forEach((o) => { const p = Object.fromEntries(new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Copenhagen', weekday: 'short', hour: 'numeric', minute: 'numeric', hour12: false }).formatToParts(new Date()).map((x) => [x.type, x.value])), h = +p.hour + p.minute / 60, day = p.weekday, end = day === 'Sat' ? 14 : 17, open = day !== 'Sun' && h >= 9 && h < end;
  o.textContent = `It is ${p.hour}.${p.minute} in Skarvklit and the shed is ${open ? `open until ${end}.00` : 'closed'}. Hours are 9 to 17 on weekdays and 9 to 14 on Saturdays.`; });

startPhotos({ heroWait: $('[data-hero]') ? heroWait : null });

/* ---------- 3D ---------- */
const colorsOf = (id) => KITES.find((k) => k.id === id);
const spots = $$('[data-kite]');
const has3d = !!window.WebGL2RenderingContext; // createStudio throws if a context can't be made
const scrubTo = (el, view, start, end, extra) => ScrollTrigger.create({ trigger: el, start, end, onUpdate: (s) => { view.set(s.progress); extra?.(s.progress); }, onRefresh: (s) => { view.set(s.progress); extra?.(s.progress); } });
// The words and steps must keep moving with the scroll even when WebGL is missing.
const dummy = { set() {}, touch() {} };

function buildHero(st) {
  const el = $('[data-hero]'); if (!el) return; const box = $('.k3', el), intro = { t: reduced ? 1 : 0 };
  const pose = (p, a) => { const i = intro.t, tall = a < 0.8, up = p * p, f = (1 - i);
    return { x: mix(tall ? 0.25 : 1.45, tall ? 0.7 : 2.2, p) + f * 1.6, y: mix(tall ? 0.75 : 0.5, 6.4, up) + f * 3.4, z: mix(0, 3.2, p), rx: mix(-0.16, 0.5, p) - f * 0.5, ry: mix(0.42, -2.5, smooth(p)) + f * 1.1, rz: mix(-0.24, 0.55, p) + f * 0.7, s: tall ? mix(0.62, 0.8, p) : mix(0.98, 1.2, p), phase: p * 11 + i * 5, pull: mix(tall ? 0.75 : 0.14, -0.35, p) + f * 0.4, dist: 13, wall: 1.9 + p * 2, shade: 1 - p * 0.55 }; };
  const v = st ? st.add(box, { shape: 'diamond', colors: ['#5300ff', '#f9f0e5', '#ff4a22', '#ffb516', '#5300ff'], pose, onready: heroReady }) : dummy; if (!st) { box.classList.add('fail'); heroReady(); }
  if (reduced) return; const w1 = $('.w1'), w2 = $('.w2'), c = $('.hero-c'), move = (p) => { w1.style.transform = `translate3d(${-p * 46}vw,0,0)`; w2.style.transform = `translate3d(${p * 46}vw,0,0)`; c.style.transform = `translate3d(0,${p * 38}vh,0)`; };
  scrubTo(el, v, 'top top', 'bottom top', (p) => move(clamp(p * 1.25)));
  lift.then(() => gsap.to(intro, { t: 1, duration: 1.9, ease: 'expo.out', onUpdate: () => v.touch() }));
}
function buildAssembly(st) {
  const el = $('[data-build]'); if (!el) return; const steps = $$('.steps li', el), sk = colorsOf('skarv'); let last = -1;
  const pose = (p, a) => { const tall = a < 0.8, e = 1 - seg(p, 0.1, 0.72), fly = seg(p, 0.8, 1); return { x: 0, y: (tall ? 1.05 : 0.25) + fly * 0.35, rx: mix(-0.35, -0.12, 1 - e), ry: mix(-1.05, 0.38, seg(p, 0, 0.85)) + fly * 5.9, rz: mix(0.24, -0.2, 1 - e), s: (tall ? 0.52 : 0.92) * mix(0.9, 1, 1 - e), e: e * 1.15, spread: tall ? 0.95 : 1.25, phase: p * 9, pull: 0.05, dist: 13 }; };
  const v = st ? st.add($('.k3', el), { shape: 'diamond', colors: sk.colors, pose }) : dummy; if (!st) $('.k3', el).classList.add('fail');
  if (reduced) { v.set(1); return; } const a = $('.bl1', el), b = $('.bl2', el);
  scrubTo(el, v, 'top top', 'bottom bottom', (p) => { const i = Math.min(3, Math.floor(clamp((p - 0.08) / 0.8) * 4)); if ((p < 0.06 ? -1 : i) !== last) { last = p < 0.06 ? -1 : i; steps.forEach((s, k) => gsap.to(s, { autoAlpha: k === last ? 1 : 0, y: k === last ? 0 : k < last ? -26 : 26, duration: 0.45, ease: 'power2.out', overwrite: true })); }
    const t = seg(p, 0.02, 0.14); a.style.transform = `translate3d(${-t * 105}%,0,0)`; b.style.transform = `translate3d(${(1 - seg(p, 0.8, 0.92)) * 112}%,0,0)`; });
}
function buildList(st) {
  const kl = $('[data-kl]'); if (!kl) return; const f = $('.kfloat'), rows = $$('.kr', kl), turn = { t: 0 }; let open = null, v = dummy;
  if (st) v = st.add(f, { shape: 'diamond', colors: colorsOf('skarv').colors, pose: () => ({ y: 0.5, rx: -0.12, ry: mix(-2.4, 0.5, turn.t), rz: mix(0.5, -0.2, turn.t), s: mix(0.6, 0.92, turn.t), phase: turn.t * 5, dist: 13.4, pull: 0.1 }) });
  const seat = () => { if (!open) return; const s = $('.kst', open), par = f.offsetParent.getBoundingClientRect(), r = s.getBoundingClientRect(); Object.assign(f.style, { left: `${r.left - par.left}px`, top: `${r.top - par.top}px`, width: `${r.width}px`, height: `${s.offsetHeight}px` }); };
  const set = (r) => { open?.classList.remove('open'); open && $('button', open).setAttribute('aria-expanded', false); f.classList.remove('on'); if (r === open || !r) { open = null; later(); return; }
    open = r; r.classList.add('open'); $('button', r).setAttribute('aria-expanded', true); const k = colorsOf(r.dataset.id); setTimeout(() => { if (open !== r) return; seat(); v.model?.(k.shape, k.colors); f.classList.add('on'); gsap.fromTo(turn, { t: 0 }, { t: 1, duration: reduced ? 0 : 1.3, ease: 'expo.out', overwrite: true, onUpdate: () => v.touch() }); }, reduced ? 0 : 380); later(); };
  rows.forEach((r) => $('button', r).addEventListener('click', () => set(r))); new ResizeObserver(seat).observe(kl); set(rows[0]);
}
function buildOthers(st) {
  if (!st) { spots.forEach((s) => s.dataset.kite !== 'list' && s.classList.add('fail')); return; }
  $$('[data-kite=spin]').forEach((el) => { const sk = colorsOf('skarv'), v = st.add(el, { shape: 'diamond', colors: sk.colors, pose: (p) => ({ y: 0.45, rx: -0.14, ry: mix(-1.6, 2.6, p), rz: -0.14, s: 1, phase: p * 8, e: smooth(1 - Math.abs(p - 0.5) * 3.2) * 0.42, dist: 14 }) }); scrubTo($('[data-spin]'), v, 'top bottom', 'bottom top'); });
  $$('[data-kite=prod]').forEach((el) => { const sk = colorsOf('skarv'), r = { y: 0.45, x: -0.12, ty: 0.45, i: 0, sp: 0 };
    const v = st.add(el, { shape: 'diamond', colors: sk.colors, pose: (_, a) => ({ y: 0.55 + (1 - r.i) * 3, rx: r.x, ry: r.y + (1 - r.i) * 2, rz: -0.17, s: a < 0.8 ? 0.72 : 0.98, phase: r.y * 1.6, pull: clamp(-r.sp * 3, -0.6, 0.6), dist: 13 }) });
    lift.then(() => gsap.to(r, { i: 1, duration: reduced ? 0 : 1.7, ease: 'expo.out', onUpdate: () => v.touch() }));
    let px = null, live = false; el.dataset.drag = ''; const step = () => { r.ty += px === null ? r.sp : 0; r.sp *= px === null ? 0.95 : 0.8; const d = r.ty - r.y; r.y += d * 0.22; v.touch(); if (px === null && Math.abs(d) < 0.001 && Math.abs(r.sp) < 0.0006) { gsap.ticker.remove(step); live = false; } }, go = () => { if (!live) { live = true; gsap.ticker.add(step); } };
    el.addEventListener('pointerdown', (e) => { px = e.clientX; el.setPointerCapture(e.pointerId); go(); }); el.addEventListener('pointermove', (e) => { if (px === null) return; const d = (e.clientX - px) * 0.0085; px = e.clientX; r.ty += d; r.sp = d; });
    for (const t of ['pointerup', 'pointercancel']) el.addEventListener(t, () => { px = null; }); el.addEventListener('keydown', (e) => { const d = { ArrowLeft: -0.4, ArrowRight: 0.4 }[e.key]; if (d) { e.preventDefault(); r.ty += d; go(); } });
    $$('.sws input').forEach((i) => i.addEventListener('change', () => { const to = i.value.split(','), mats = v.kite.userData.mats; mats.forEach((m, k) => { const c = m.color.clone().set(to[k]); gsap.to(m.color, { r: c.r, g: c.g, b: c.b, duration: 0.5, onUpdate: () => v.touch() }); }); })); });
}
function buildFoot(st) {
  const ft = $('.ft'), inner = $('.ft-s'), box = $('.k3', ft), outs = $$('[data-exit]', ft), sk = colorsOf('skarv');
  const pose = (p, a) => { const inn = seg(p, 0.05, 0.5), out = clamp((p - 0.62) / 0.36) ** 2, tall = a < 0.8; return { x: mix(tall ? 1.5 : 5.4, tall ? 0.72 : a * 1.68, inn) - out * 1.5, y: mix(5.6, tall ? 0.35 : 0.5, inn) + out * 7.5, rx: mix(0.4, -0.12, inn), ry: mix(2.6, -0.45, inn) + out * 2, rz: mix(-0.7, 0.2, inn) - out * 0.6, s: tall ? 0.46 : 0.9, phase: p * 10, pull: mix(0.5, 0.1, inn), dist: 13 }; };
  const v = st ? st.add(box, { shape: 'diamond', colors: [sk.colors[1], '#c9fcff', sk.colors[2], sk.colors[3], sk.colors[2]], pose }) : dummy; if (!st) box.style.display = 'none';
  if (reduced) { v.set(0.55); return; }
  // As the page ends, everything but the wordmark leaves by its nearest edge.
  const move = (p) => outs.forEach((o, i) => { const t = clamp((p - 0.62 - i * 0.03) / 0.24), e = t * t * (3 - 2 * t), d = o.dataset.exit; const x = d === 'left' ? -60 : d === 'right' ? 60 : 0, y = d === 'up' ? -75 : d === 'down' ? 80 : 0; o.style.transform = e ? `translate3d(${x * e}vw,${y * e}vh,0)` : ''; o.style.visibility = e > 0.995 ? 'hidden' : ''; });
  scrubTo(ft, v, 'top bottom', 'bottom bottom', move); void inner;
}
/** Runs jobs one at a time, each only after a second without any input. */
function quietly(jobs) {
  let last = performance.now(); const busy = () => { last = performance.now(); }, on = ['wheel', 'scroll', 'touchstart', 'touchmove', 'keydown', 'pointerdown', 'pointermove'], idle = window.requestIdleCallback || ((f) => setTimeout(f, 60));
  on.forEach((t) => addEventListener(t, busy, { passive: true, capture: true }));
  const next = () => { const left = 1000 - (performance.now() - last); if (left > 0) { setTimeout(next, left); return; } idle(() => { if (performance.now() - last < 1000) { next(); return; } jobs.shift()?.(); if (jobs.length) next(); else on.forEach((t) => removeEventListener(t, busy, { capture: true })); }, { timeout: 1500 }); };
  if (jobs.length) next();
}
(async () => {
  const early = spots.some((s) => /hero|prod/.test(s.dataset.kite));
  if (!early && !reduced) await Promise.race([lift.then(() => wait(500)), wait(4000)]);
  let st = null; if (has3d) try { st = (await import('./kite3d.js')).createStudio(gsap); } catch (e) { console.warn('3D is off:', e.message); }
  const yieldNow = () => new Promise((r) => setTimeout(r));
  buildHero(st); await yieldNow(); if (st) await Promise.race([heroWait, wait($('[data-hero]') ? 3000 : 0)]);
  buildList(st); await yieldNow(); buildAssembly(st); await yieldNow(); buildOthers(st); buildFoot(st); ScrollTrigger.sort(); ScrollTrigger.refresh(); sizeBar();
  if (location.search.includes('debug')) window.__studio = st;
  if (st) lift.then(() => quietly(st.chores()));
  document.body.dataset.ready = '1';
})();
document.fonts.ready.then(() => ScrollTrigger.refresh());

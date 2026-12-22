// npm run qa: serves nothing itself, expects `npm run preview` on :4173.
// Checks every page at four widths: script errors, sideways overflow, photos on column lines, cut letters. Also reduced motion and no WebGL.
import { chromium } from 'playwright-core'; import { noGL } from './nogl.mjs'; import { globSync, readdirSync } from 'node:fs';
const base = process.env.BASE || 'http://localhost:4173/', exe = process.env.CHROME_PATH || globSync('/opt/pw-browsers/chromium-*/chrome-linux*/chrome')[0];
const pages = readdirSync('.').filter((f) => f.endsWith('.html')), jobs = [];
for (const w of [1440, 1024, 768, 390]) for (const p of pages) jobs.push({ p, w, mode: '' });
for (const p of pages) jobs.push({ p, w: 390, mode: 'reduced' }); for (const p of ['index.html', 'kite.html', 'workshop.html']) jobs.push({ p, w: 1440, mode: 'reduced' });
const gl = await chromium.launch({ executablePath: exe, args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }), no = await chromium.launch({ executablePath: exe, args: ['--disable-3d-apis'] });
let bad = 0, n = 0;
const inspect = () => {
  const out = [], W = innerWidth, cs = getComputedStyle(document.documentElement), num = (k) => parseFloat(cs.getPropertyValue(k)), cols = num('--cols'), gap = num('--gap'), m = num('--m'), cw = (document.documentElement.clientWidth - 2 * m - (cols - 1) * gap) / cols;
  if (document.documentElement.scrollWidth > W) out.push(`overflow ${document.documentElement.scrollWidth - W}`);
  const L = Array.from({ length: cols }, (_, i) => m + i * (cw + gap)), R = L.map((x) => x + cw);
  document.querySelectorAll('.ph').forEach((f) => { if (f.closest('.tilt,.split') || !f.offsetWidth) return; const r = f.getBoundingClientRect(); const a = Math.min(...L.map((x) => Math.abs(x - r.left))), b = Math.min(...R.map((x) => Math.abs(x - r.right))); if (a > 1 || b > 1) out.push(`photo ${f.dataset.ph} off grid ${a.toFixed(1)}/${b.toFixed(1)}`); });
  const cx = document.createElement('canvas').getContext('2d'), tw = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT); let t;
  while ((t = tw.nextNode())) { const e = t.parentElement, s = getComputedStyle(e), fs = parseFloat(s.fontSize); if (!t.data.trim() || fs < 30 || !e.offsetWidth || s.visibility === 'hidden' || e.closest('.cover,.menu,[aria-hidden=true] .mq-r')) continue;
    const g = document.createRange(); g.selectNodeContents(t); const rs = [...g.getClientRects()]; if (!rs.length) continue; cx.font = `${s.fontWeight} ${fs}px ${s.fontFamily}`; cx.fontStretch = 'condensed'; const txt = s.textTransform === 'uppercase' ? t.data.toUpperCase() : t.data, mt = cx.measureText(txt), top = rs[0].top + mt.fontBoundingBoxAscent - mt.actualBoundingBoxAscent, bot = rs.at(-1).top + mt.fontBoundingBoxAscent + mt.actualBoundingBoxDescent, left = Math.min(...rs.map((r) => r.left)), right = Math.max(...rs.map((r) => r.right)) + parseFloat(s.letterSpacing || 0);
    const inMq = e.closest('.mq'); if (!inMq && (left < -1 || right > W + 1) && !e.closest('.hero-w,.build,.ft')) out.push(`"${txt.trim().slice(0, 18)}" past the screen edge ${Math.round(right - W)}`);
    for (let a = e; a && a !== document.body; a = a.parentElement) { const c = getComputedStyle(a), clip = c.overflowY !== 'visible' || c.backgroundClip === 'text'; if (!clip || a.matches('.hero-s,.build-s,.ft-s,.kb>div,.fb>div')) continue; const r = a.getBoundingClientRect(); if (top < r.top - 1 || bot > r.bottom + 1) { out.push(`"${txt.trim().slice(0, 18)}" cut by .${a.className} ${Math.round(r.top - top)}/${Math.round(bot - r.bottom)}`); break; } } }
  return [...new Set(out)];
};
const run = async ({ p, w, mode }, b = gl) => { const c = await b.newContext({ viewport: { width: w, height: w < 600 ? 844 : 900 }, isMobile: w < 600, hasTouch: w < 600, reducedMotion: mode === 'reduced' ? 'reduce' : 'no-preference' }), pg = await c.newPage(), err = []; if (mode === 'no WebGL') await pg.addInitScript(noGL);
  pg.on('pageerror', (e) => err.push(e.message)); pg.on('console', (m) => m.type() === 'error' && err.push(m.text())); await pg.goto(`${base}${p}?quality=0`); await pg.waitForFunction(() => document.body.dataset.ready, null, { timeout: 30000 });
  await pg.evaluate(() => document.querySelectorAll('.ln').forEach((l) => l.classList.add('done'))); const res = [...err, ...(await pg.evaluate(inspect))]; if (mode === 'no WebGL' && await pg.evaluate(() => !!document.createElement('canvas').getContext('webgl2'))) res.push('WebGL was not off'); n++; if (res.length) { bad++; console.log(`${p} ${w} ${mode}`, res); } await c.close(); };
const q = jobs.slice(), worker = async () => { for (let j; (j = q.shift());) await run(j).catch((e) => { bad++; console.log(j, e.message.slice(0, 200)); }); };
await Promise.all([worker(), worker(), worker(), worker(), (async () => { for (const p of ['index.html', 'kite.html', 'workshop.html']) for (const w of [1440, 390]) await run({ p, w, mode: 'no WebGL' }, no); })()]);
await gl.close(); await no.close(); console.log(`${n} page checks, ${bad} with problems`); process.exitCode = bad ? 1 : 0;

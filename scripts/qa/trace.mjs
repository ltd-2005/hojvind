// node scripts/qa/trace.mjs <page> <from px> <to px>  Main-thread time split while scrolling that stretch, CPU slowed 4x, no WebGL.
import { chromium } from 'playwright-core'; import { noGL } from './nogl.mjs'; import { globSync } from 'node:fs';
const [pg = 'index', from = 0, to = 1500] = process.argv.slice(2);
const b = await chromium.launch({ executablePath: process.env.CHROME_PATH || globSync('/opt/pw-browsers/chromium-*/chrome-linux*/chrome')[0], args: ['--disable-3d-apis'] });
const p = await (await b.newContext({ viewport: { width: 1440, height: 900 } })).newPage(); await p.addInitScript(noGL); await p.goto(`${process.env.BASE || 'http://localhost:4173/'}${pg}.html`); await p.waitForFunction(() => document.body.dataset.ready); await p.waitForTimeout(2500);
await p.evaluate((y) => scrollTo(0, y), +from); await p.waitForTimeout(1500); const cdp = await p.context().newCDPSession(p); await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
await b.startTracing(p, { categories: ['devtools.timeline', 'disabled-by-default-devtools.timeline', 'disabled-by-default-devtools.timeline.invalidationTracking'] }); await p.mouse.move(700, 450);
while (await p.evaluate((y) => scrollY < y, +to)) { await p.mouse.wheel(0, 130); await p.waitForTimeout(40); }
const ev = JSON.parse((await b.stopTracing()).toString()).traceEvents, sum = {}, inv = {}, el = {}; let n = 0;
for (const e of ev) { if (e.name === 'Commit' ) n++; if (e.ph === 'X') sum[e.name] = (sum[e.name] || 0) + e.dur / 1000; if (/InvalidationTracking/.test(e.name)) { const k = `${e.name.slice(0, 6)} ${e.args.data.nodeName} ${e.args.data.reason || ''}`.slice(0, 110); inv[k] = (inv[k] || 0) + 1; } if (e.name === 'Paint') { const k = JSON.stringify(e.args.data?.clip || []).slice(0, 80); el[k] = (el[k] || 0) + e.dur / 1000; } }
const top = (o, k = 14) => Object.entries(o).sort((a, b) => b[1] - a[1]).slice(0, k).map(([a, v]) => `${Math.round(v)}  ${a}`).join('\n');
console.log(pg, from, to, 'commits', n, '\n' + top(sum), '\n-- invalidations\n' + top(inv), '\n-- paint\n' + top(el, 4)); await b.close();

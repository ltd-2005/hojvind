// node scripts/qa/shots.mjs <page> <width> <height> <out prefix> [y1,y2,... in screens | all]
import { chromium } from 'playwright-core'; import { globSync } from 'node:fs';
const [pg = 'index', w = 1440, h = 900, out = '/tmp/s', ys = '0'] = process.argv.slice(2), base = process.env.BASE || 'http://localhost:4173/';
const exe = process.env.CHROME_PATH || globSync('/opt/pw-browsers/chromium-*/chrome-linux*/chrome')[0];
const b = await chromium.launch({ executablePath: exe, args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const c = await b.newContext({ viewport: { width: +w, height: +h }, isMobile: +w < 600, hasTouch: +w < 600 }), p = await c.newPage();
p.on('pageerror', (e) => console.log('ERR', e.message)); p.on('console', (m) => ['error', 'warning'].includes(m.type()) && console.log(m.type(), m.text().slice(0, 300)));
await p.goto(`${base}${pg}.html?quality=1&debug`); await p.waitForFunction(() => document.body.dataset.ready, null, { timeout: 40000 }); await p.waitForTimeout(3200);
const H = await p.evaluate(() => document.documentElement.scrollHeight); console.log(pg, 'height', H, 'overflow', await p.evaluate(() => document.documentElement.scrollWidth - innerWidth));
const list = ys === 'all' ? Array.from({ length: Math.ceil(H / (+h * 0.9)) }, (_, i) => i * 0.9) : ys.split(',').map(Number); let i = 0;
for (const y of list) { await p.evaluate((y) => window.scrollTo(0, y), Math.min(H - h, y * h)); await p.waitForTimeout(1900); await p.screenshot({ path: `${out}-${String(i++).padStart(2, '0')}.jpg`, type: 'jpeg', quality: 80 }); }
await b.close();

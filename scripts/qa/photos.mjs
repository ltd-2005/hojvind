// node scripts/qa/photos.mjs <base url> <page> [desktop|phone] [mbps]
// On a slowed connection: when the first screen's pictures and all pictures are ready, and how many are still blank in a fast scroll.
import { chromium } from 'playwright-core';
const [base, page = 'index', kind = 'desktop', mbps = '5'] = process.argv.slice(2), phone = kind === 'phone';
const b = await chromium.launch({ executablePath: process.env.CHROME_PATH || '/opt/pw-browsers/chromium', args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const open = async () => { const ctx = await b.newContext({ viewport: phone ? { width: 390, height: 844 } : { width: 1440, height: 900 }, deviceScaleFactor: phone ? 3 : 1, isMobile: phone, hasTouch: phone, serviceWorkers: 'block' }), p = await ctx.newPage(), cdp = await ctx.newCDPSession(p);
  await cdp.send('Network.enable'); await cdp.send('Network.emulateNetworkConditions', { offline: false, latency: mbps < 3 ? 150 : 40, downloadThroughput: (mbps * 1e6) / 8, uploadThroughput: 125000 });
  await p.addInitScript(() => { window.imgs = () => [...document.querySelectorAll('.ph img, .pic img')].filter((i) => i.getClientRects().length); window.ready = (i) => i.complete && i.naturalWidth > 0; window.seen = (i) => { const r = i.getBoundingClientRect(); return r.bottom > 0 && r.top < innerHeight && r.right > 0 && r.left < innerWidth; }; }); return { ctx, p, cdp }; };
// 1. Loading, no scroll at all
const A = await open(); let bytes = 0; const pic = new Set(); A.cdp.on('Network.responseReceived', (e) => /\/images\//.test(e.response.url) && pic.add(e.requestId)); A.cdp.on('Network.loadingFinished', (e) => { if (pic.has(e.requestId)) bytes += e.encodedDataLength; });
const t0 = Date.now(); await A.p.goto(`${base}/${page}.html`, { waitUntil: 'commit' }); let first = null, all = null, left = 0;
while (Date.now() - t0 < 30000 && all === null) { await A.p.waitForTimeout(100); const s = await A.p.evaluate(() => { const l = imgs(); return document.readyState === 'loading' || !l.length ? null : [l.filter(seen).every(ready), l.filter((i) => !ready(i)).length]; }).catch(() => null); if (!s) continue; if (s[0] && first === null) first = Date.now() - t0; left = s[1]; if (!left) all = Date.now() - t0; }
await A.ctx.close();
// 2. Fast scroll that starts 2.5 s after opening
const B = await open(); await B.p.goto(`${base}/${page}.html`, { waitUntil: 'commit' }); await B.p.waitForTimeout(2500);
const blank = await B.p.evaluate(async () => { const out = new Set(); let steps = 0; for (let y = 0; y < document.documentElement.scrollHeight - innerHeight; y += 450) { scrollTo(0, y); await new Promise((r) => setTimeout(r, 120)); steps++; imgs().filter((i) => seen(i) && !ready(i)).forEach((i) => out.add(i)); } return [out.size, imgs().length, steps]; });
console.log(`${page} ${kind} ${mbps} Mbps | first screen ${first} ms | all ${all ?? `not after 30 s (${left} left)`} ms | ${Math.round(bytes / 1024)} KB | blank in fast scroll ${blank[0]} of ${blank[1]}`); await b.close();

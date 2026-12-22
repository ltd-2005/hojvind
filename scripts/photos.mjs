// npm run photos -- <folder> [--trim]
// Puts finished pictures into their slots. A file is matched by the words in its name, with or without the leading number.
// If the words are not a known caption, the leading number decides ("7-hallen.png").
// With a folder: crops each picture to its slot's shape and keeps it as public/images/img-NN.jpg.
// Always: writes AVIF and WebP copies in public/images/r and the manifest the site reads. Unchanged pictures are skipped.
// --trim cuts the outer 6% first, which removes a generator's corner mark or thin white frame.
import sharp from 'sharp'; import { createHash } from 'node:crypto'; import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'; import { join } from 'node:path';
import { PHOTOS, RETIRED, slug } from '../src/content/photos.js';
const args = process.argv.slice(2), trim = args.includes('--trim'), src = args.find((a) => !a.startsWith('--')), dir = 'public/images', out = join(dir, 'r'), WIDTHS = [480, 800, 1200, 1600, 2000, 2400];
const nn = (i) => String(i + 1).padStart(2, '0'), quiet = args.includes('--quiet');
if (src) { mkdirSync(dir, { recursive: true }); const files = readdirSync(src).filter((f) => /\.(png|jpe?g|webp|avif|tiff?)$/i.test(f)), seen = {};
  for (const f of files) { const words = slug(f.replace(/\.\w+$/, '')).replace(/^(img-)?\d+-/, ''); if (RETIRED.includes(words)) { console.log(`skipped ${f}: that slot is no longer on the site`); continue; }
    const named = PHOTOS.findIndex((p) => slug(p.cap) === words), m = f.match(/^\D{0,4}(\d{1,2})(?!\d)/), i = named >= 0 ? named : m ? +m[1] - 1 : -1; if (!PHOTOS[i]) { console.log(`skipped ${f}: neither the name nor the number matches one of the ${PHOTOS.length} slots`); continue; } if (seen[i]) { console.log(`skipped ${f}: slot ${nn(i)} already filled by ${seen[i]}`); continue; } seen[i] = f;
    let im = sharp(join(src, f)).rotate(), { width: w, height: h, orientation: o = 1 } = await im.metadata(); if (o > 4) [w, h] = [h, w]; let x = 0, y = 0; if (trim) { x = Math.round(w * 0.06); y = Math.round(h * 0.06); w -= 2 * x; h -= 2 * y; }
    const [a, b] = PHOTOS[i].r.split('/').map(Number), r = a / b; let cw = w, ch = h; if (w / h > r) cw = Math.round(h * r); else ch = Math.round(w / r); const lost = Math.round((1 - (cw * ch) / (w * h)) * 100);
    const buf = await im.extract({ left: x + Math.round((w - cw) / 2), top: y + Math.round((h - ch) / 2), width: cw, height: ch }).resize({ width: 2400, height: 2400, fit: 'inside', withoutEnlargement: true }).jpeg({ quality: 93, mozjpeg: true }).toBuffer(); writeFileSync(join(dir, `img-${nn(i)}.jpg`), buf); console.log(`${nn(i)} ${f}${named < 0 ? '  (placed by its number)' : ''}${lost > 12 ? `  note: ${lost}% was cropped away, the picture was not ${a}:${b}` : ''}`); } }
if (!existsSync(dir)) { if (!quiet) console.log('No photos yet, the site keeps its drawings.'); process.exit(0); }
mkdirSync(out, { recursive: true }); const mf = join(dir, 'manifest.json'), old = existsSync(mf) ? JSON.parse(readFileSync(mf)) : {}, man = {}, todo = [];
PHOTOS.forEach((p, i) => { const f = join(dir, `img-${nn(i)}.jpg`); if (existsSync(f)) todo.push([nn(i), f]); });
const one = async ([id, f]) => { const raw = readFileSync(f), stamp = createHash('sha1').update('v1').update(raw).digest('hex').slice(0, 12), m = await sharp(raw).metadata(), widths = WIDTHS.filter((w) => w <= m.width); if (!widths.length) widths.push(m.width);
  if (old[id]?.stamp === stamp && old[id].widths.every((w) => existsSync(join(out, `${id}-${w}.avif`)) && existsSync(join(out, `${id}-${w}.webp`)))) { man[id] = old[id]; return; }
  for (const w of widths) { const s = sharp(raw).resize({ width: w }); await Promise.all([s.clone().avif({ quality: 72, effort: 4 }).toFile(join(out, `${id}-${w}.avif`)), s.clone().webp({ quality: 88 }).toFile(join(out, `${id}-${w}.webp`))]); }
  const { dominant: d } = await sharp(raw).stats(); man[id] = { widths, w: m.width, h: m.height, color: `rgb(${d.r},${d.g},${d.b})`, stamp }; };
await Promise.all([0, 1].map(async () => { for (let t; (t = todo.shift());) await one(t); }));
writeFileSync(mf, JSON.stringify(Object.fromEntries(Object.entries(man).sort()), null, 1)); console.log(`${Object.keys(man).length} of ${PHOTOS.length} slots have photos`);

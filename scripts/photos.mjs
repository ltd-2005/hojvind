// npm run photos -- <folder> [--unmark] [--trim]
// Puts finished pictures into their slots. A file is matched by the words in its name, with or without the leading number.
// If the words are not a known caption, the leading number decides ("7-hallen.png").
// With a folder: crops each picture to its slot's shape and keeps it as public/images/img-NN.jpg.
// Always: writes AVIF and WebP copies in public/images/r and the manifest the site reads. Unchanged pictures are skipped.
// --unmark takes out Gemini's corner star. The star is always the same see-through white shape in the same place, so the
//   blend is reversed and the real pixels underneath come back: nothing is cropped, blurred or painted in.
//   Only for full-size, untouched Gemini files. A picture without a star is left alone.
// --trim cuts the outer 6% first, for a thin white frame.
import sharp from 'sharp'; import { createHash } from 'node:crypto'; import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'; import { join } from 'node:path';
import { PHOTOS, RETIRED, slug } from '../src/content/photos.js';
const args = process.argv.slice(2), trim = args.includes('--trim'), unmark = args.includes('--unmark'), src = args.find((a) => !a.startsWith('--')), dir = 'public/images', out = join(dir, 'r'), WIDTHS = [480, 800, 1200, 1600, 2000, 2400];
const nn = (i) => String(i + 1).padStart(2, '0'), quiet = args.includes('--quiet');
/** Star strength per pixel (0 to 0.31), measured from 30 pictures. The 64 px square starts 152 px in from the corner. */
const STAR = 64, INSET = 152, star = unmark ? [...(await sharp('scripts/gemini-mark.png').greyscale().raw().toBuffer())].map((v) => v / 800) : null;
const clean = async (im) => {
  const { data, info: { width: w, height: h } } = await im.toColourspace('srgb').removeAlpha().raw().toBuffer({ resolveWithObject: true }), raw = { raw: { width: w, height: h, channels: 3 } };
  if (w < INSET * 2 || h < INSET * 2) return { im: sharp(data, raw), found: false };
  const at = (k) => ((h - INSET + Math.floor(k / STAR)) * w + w - INSET + (k % STAR)) * 3;
  // The star is there if the brightness step along its outline follows its shape.
  let hit = 0, all = 0; star.forEach((a, k) => { const x = k % STAR; if (x > STAR - 3) return; const d = star[k + 2] - a; if (Math.abs(d) < 0.15) return; const p = at(k), q = p + 6, lum = (i) => data[i] + data[i + 1] + data[i + 2]; all++; hit += Math.sign(d) * (lum(q) - lum(p)) > 0 ? 1 : 0; });
  const found = hit / all > 0.7; if (found) star.forEach((a, k) => { if (a) for (let c = 0, p = at(k); c < 3; c++) data[p + c] = Math.max(0, Math.min(255, Math.round((data[p + c] - 255 * a) / (1 - a)))); });
  return { im: sharp(data, raw), found, score: hit / all };
};
if (src) { mkdirSync(dir, { recursive: true }); const files = readdirSync(src).filter((f) => /\.(png|jpe?g|webp|avif|tiff?)$/i.test(f)), seen = {};
  for (const f of files) { const words = slug(f.replace(/\.\w+$/, '')).replace(/^(img-)?\d+-/, ''); if (RETIRED.includes(words)) { console.log(`skipped ${f}: that slot is no longer on the site`); continue; }
    const named = PHOTOS.findIndex((p) => slug(p.cap) === words), m = f.match(/^\D{0,4}(\d{1,2})(?!\d)/), i = named >= 0 ? named : m ? +m[1] - 1 : -1; if (!PHOTOS[i]) { console.log(`skipped ${f}: neither the name nor the number matches one of the ${PHOTOS.length} slots`); continue; } if (seen[i]) { console.log(`skipped ${f}: slot ${nn(i)} already filled by ${seen[i]}`); continue; } seen[i] = f;
    let im = sharp(join(src, f)).rotate(), { width: w, height: h, orientation: o = 1 } = await im.metadata(); if (o > 4) [w, h] = [h, w]; if (unmark) { const c = await clean(im); im = c.im; if (!c.found) console.log(`${nn(i)} no star found (${Math.round((c.score || 0) * 100)}%), left alone`); } let x = 0, y = 0; if (trim) { x = Math.round(w * 0.06); y = Math.round(h * 0.06); w -= 2 * x; h -= 2 * y; }
    const [a, b] = PHOTOS[i].r.split('/').map(Number), r = a / b; let cw = w, ch = h; if (w / h > r) cw = Math.round(h * r); else ch = Math.round(w / r); const lost = Math.round((1 - (cw * ch) / (w * h)) * 100);
    const buf = await im.extract({ left: x + Math.round((w - cw) / 2), top: y + Math.round((h - ch) / 2), width: cw, height: ch }).resize({ width: 2400, height: 2400, fit: 'inside', withoutEnlargement: true }).jpeg({ quality: 96, chromaSubsampling: '4:4:4', mozjpeg: true }).toBuffer(); writeFileSync(join(dir, `img-${nn(i)}.jpg`), buf); console.log(`${nn(i)} ${f}${named < 0 ? '  (placed by its number)' : ''}${lost > 12 ? `  note: ${lost}% was cropped away, the picture was not ${a}:${b}` : ''}`); } }
if (!existsSync(dir)) { if (!quiet) console.log('No photos yet, the site keeps its drawings.'); process.exit(0); }
mkdirSync(out, { recursive: true }); const mf = join(dir, 'manifest.json'), old = existsSync(mf) ? JSON.parse(readFileSync(mf)) : {}, man = {}, todo = [];
PHOTOS.forEach((p, i) => { const f = join(dir, `img-${nn(i)}.jpg`); if (existsSync(f)) todo.push([nn(i), f]); });
const one = async ([id, f]) => { const raw = readFileSync(f), stamp = createHash('sha1').update('v3').update(raw).digest('hex').slice(0, 12), m = await sharp(raw).metadata(), widths = [...WIDTHS.filter((w) => w < m.width * 0.92), Math.min(m.width, 2400)];
  if (old[id]?.stamp === stamp && old[id].widths.every((w) => existsSync(join(out, `${id}-${w}.avif`)) && existsSync(join(out, `${id}-${w}.webp`)))) { man[id] = old[id]; return; }
  for (const w of widths) { const s = sharp(raw).resize({ width: w }); await Promise.all([s.clone().avif({ quality: 80, effort: 4 }).toFile(join(out, `${id}-${w}.avif`)), s.clone().webp({ quality: 90, smartSubsample: true }).toFile(join(out, `${id}-${w}.webp`))]); }
  const { dominant: d } = await sharp(raw).stats(), tiny = await sharp(raw).resize({ width: 20 }).webp({ quality: 40 }).toBuffer(); man[id] = { tiny: `data:image/webp;base64,${tiny.toString('base64')}`, widths, w: m.width, h: m.height, color: `rgb(${d.r},${d.g},${d.b})`, stamp }; };
await Promise.all([0, 1, 2].map(async () => { for (let t; (t = todo.shift());) await one(t); }));
writeFileSync(mf, JSON.stringify(Object.fromEntries(Object.entries(man).sort()), null, 1)); console.log(`${Object.keys(man).length} of ${PHOTOS.length} slots have photos`);

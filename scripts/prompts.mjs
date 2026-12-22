// npm run prompts: rebuilds docs/image-prompts.md from the photo list, the pages and the measured crops.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { BATCHES, PHOTOS, byKey, fileName } from '../src/content/photos.js'; import { PAGES, usedPhotos } from '../src/render/pages.js';
const crops = JSON.parse(readFileSync('src/content/crops.json', 'utf8')), used = usedPhotos(), N = PHOTOS.length, people = PHOTOS.filter((p) => p.p);
const NAMES = { index: 'Home', story: 'Our story', workshop: 'Workshop', kites: 'Kites', kite: 'Skarv product page', flights: 'Flights', flight: 'Lighthouse story', lookbook: 'Lookbook', journal: 'Journal', entry: 'Journal story', classes: 'Classes', repair: 'Repairs', contact: 'Visit us' };
const heads = {}, strips = {}, text = (h) => h.replace(/<svg[\s\S]*?<\/svg>/g, '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
for (const { body } of Object.values(PAGES)) { for (const [, h] of body.matchAll(/<(?:h[1-6]|p class="big)[^>]*>([\s\S]*?)<\/(?:h[1-6]|p)>/g)) for (const [, n] of h.matchAll(/class="pic" data-n="(\d+)"/g)) (heads[n] ||= new Set()).add(text(h));
  for (const m of body.split('data-mq>').slice(1)) for (const [, n] of m.split('</section>')[0].split('class="mq ')[0].matchAll(/class="pic" data-n="(\d+)"/g)) if (!heads[n]) strips[n] = 1; }
const quoted = (n) => [...heads[n]].map((t) => `“${t.toUpperCase()}”`).join(' and '), range = (b) => { const a = byKey[b.photos[0].k].n, z = byKey[b.photos.at(-1).k].n; return `photos ${a} to ${z}`; };
const SIZE = { '7/5': '2100 x 1500', '8/5': '2400 x 1500', '3/2': '2400 x 1600', '16/7': '2400 x 1050', '4/5': '1920 x 2400', '5/3': '2400 x 1440', '1/1': '2000 x 2000', '16/9': '2400 x 1350' };
const keep = (p) => { const [a, b] = p.r.split('/').map(Number), r = a / b, c = crops[p.id], o = []; let w = 1, h = 1; const cut = (x) => { if (x > r) h = Math.min(h, r / x); else w = Math.min(w, x / r); };
  cut(c.min); cut(c.max); const full = w > 0.97 && h > 0.97; o.push(full ? 'shown whole in its own frame' : 'also shown in a tighter frame');
  if (c.how === 'shape') o.push('cut to a kite, hexagon or other geometric outline, so keep the corners plain'); if (c.how === 'tilt') o.push('tilted a few degrees with rounded corners');
  if (heads[p.n]) { cut(heads[p.n].size && [...heads[p.n]].some((t) => /in 10/i.test(t)) ? 0.76 : 1.5); o.push(`also a tiny picture inside the headline ${quoted(p.n)}`); } if (strips[p.n]) { cut(1.5); o.push('also a tiny picture in a moving strip of words'); }
  const k = w < 0.97 && h < 0.97 ? `the middle ${Math.round(w * 100)}% of the width in one place and the middle ${Math.round(h * 100)}% of the height in another` : w < 0.97 ? `the middle ${Math.round(w * 100)}% of the width` : h < 0.97 ? `the middle ${Math.round(h * 100)}% of the height` : 'nearly everything'; return `${o.join('; ')}. The tightest crop keeps ${k}.`; };
const STYLE = 'Documentary photograph for a small Danish kite workshop on the North Sea coast. Clear, bright northern daylight unless the scene says otherwise, clean air, real shadows with defined edges. Strong flat colour in the kite cloth (hot orange #ff4a22, deep purple #5300ff, sunny yellow, navy #062b42, pale ice blue) against natural sand, weathered wood and white walls. Kite cloth is thin woven ripstop with a fine square grid. 35 mm lens, natural depth, fine grain, true colours, no filter look.';
const AVOID = 'mirrored halves, a centred subject, matching pairs, tidy rows, one-point straight-on views, a catalogue-perfect look, visible or blurred faces, portraits, white or coloured borders, frames, mats, rounded corners, drop shadows, letterbox bars, vignettes, watermarks, logos, sparkles, any text or numbers, a photo of a printed or framed picture, plastic-looking skin or sand, tangled impossible lines, extra fingers.';
const FLAW = ['one corner of the cloth is creased', 'one object sits slightly crooked', 'the light is uneven across the frame', 'there is a little loose thread or sand', 'one edge is unmended or worn', 'something ordinary has been left lying about'];
const one = (p) => { const tiny = heads[p.n] || strips[p.n]; const [a, b] = p.r.split('/'); return `## ${p.n}. ${p.cap}

File name: \`${fileName(p)}\`
Where: ${[...new Set(used[p.id])].map((x) => NAMES[x]).join(', ')}. ${keep(p).replace(/^./, (c) => c.toUpperCase())}

\`\`\`text
Aspect ratio ${a}:${b}, ${SIZE[p.r]} pixels or larger.
SCENE: ${p.d.replace(/^./, (c) => c.toUpperCase())}.
COMPOSITION: ${p.c.replace(/^./, (c) => c.toUpperCase())}. Seen from an off-axis angle with uneven spacing; ${FLAW[p.n % FLAW.length]}. Keep the main subject inside the middle half of the frame but slightly off its centre line, so tighter crops still work.${tiny ? ` This picture is also shown very small${heads[p.n] ? ` inside the headline ${quoted(p.n)}` : ' in a moving strip of words'}, so the subject must be one bold, simple shape in the middle band.` : ''}
PEOPLE: ${p.p ? 'As described only. Nobody faces the camera and no face is visible; people are seen from behind, from the side at a distance, or cropped at the shoulders.' : 'None.'}
BATCH: ${BATCHES[p.batch].note}
STYLE: ${STYLE}
EDGE TO EDGE: The photograph fills the whole canvas to all four edges, with no border or empty margin.
AVOID: ${AVOID}
\`\`\`
`; };
const pillNs = PHOTOS.filter((p) => heads[p.n] || strips[p.n]), bad = pillNs.filter((p) => p.p); if (bad.length) throw new Error('people in a tiny picture');
const md = `# Højvind: ${N} image prompts

One prompt for each of the ${N} photo slots on the site. No images have been generated from these yet.

Every file name starts with the photo's number, for example \`${fileName(PHOTOS[0])}\`. The same number is printed on the drawn stand-in on the site, so you can see where each photo goes. When you send the files back, only the number at the start of the name matters. PNG, JPEG and WebP all work.

## How the pictures are cropped

- Each photo fills its frame, so anything outside the frame's shape is cut from the edges equally. Use the aspect ratio in the prompt.
- Photos ${PHOTOS.filter((p) => crops[p.id].how === 'shape').map((p) => p.n).join(', ')} are cut to geometric outlines on the home page. Their corners never show.
- ${pillNs.length} photos are also used very small, inside headlines or moving strips of words, at about 3:2 from the middle. They have no people in them. They are photos ${pillNs.map((p) => p.n).join(', ')}.
- Each entry says how much the tightest crop keeps.

## Batches

Generate each batch in one sitting, with the same tool and the same settings, so its photos match.

${BATCHES.map((b, i) => `${i + 1}. **${b.name}** (${range(b)}). ${b.note}`).join('\n')}

## Rules for the edges

- The photograph must reach all four edges. No border, frame, rounded corners or empty margin.
- A prompt can't remove a generator's own corner mark. If a picture has one, generate it again or use another tool. If that isn't possible, send it anyway and I can trim the outer 6% on import.
- A thin white frame can be trimmed the same way.

## People

${people.length} of the ${N} photos (${Math.round(people.length / N * 100)}%) have people in them: ${people.map((p) => p.n).join(', ')}. No faces are visible in any photo.

${BATCHES.map((b, i) => `# Batch ${i + 1}: ${b.name} (${range(b)})\n\n${b.note}\n\n${b.photos.map((x) => one(byKey[x.k])).join('\n')}`).join('\n')}`;
mkdirSync('docs', { recursive: true }); writeFileSync('docs/image-prompts.md', md); console.log(`${(md.match(/^## \d+\. /gm) || []).length} prompts, ${pillNs.length} also tiny, ${people.length} with people, ${Math.round(md.length / 1024)} KB`);

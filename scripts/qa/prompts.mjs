// npm run qa:prompts: checks docs/image-prompts.md against the site and the prompt rules.
import { readFileSync } from 'node:fs'; import { BATCHES, PHOTOS, fileName } from '../../src/content/photos.js'; import { PAGES, usedPhotos } from '../../src/render/pages.js';
const md = readFileSync('docs/image-prompts.md', 'utf8'), N = PHOTOS.length, bad = [], ok = (v, t) => v || bad.push(t), used = usedPhotos(), all = Object.values(PAGES).map((p) => p.body).join('');
const items = [...md.matchAll(/^## (\d+)\. (.+)\n\nFile name: `(.+?)`\n(Where: .+)\n\n```text\n([\s\S]*?)```/gm)];
ok(items.length === N, `${items.length} prompts for ${N} slots`); ok(items.every((m, i) => +m[1] === i + 1), 'numbers have gaps'); ok(Object.keys(used).length === N, 'a slot is unused');
const pills = new Set([...all.matchAll(/class="pic" data-n="(\d+)"/g)].map((m) => +m[1])), comps = new Set(), flaws = new Set();
for (const m of items) { const p = PHOTOS[m[1] - 1], t = m[5], at = `photo ${m[1]}: `, comp = t.match(/^COMPOSITION: (.*)$/m)?.[1] || '';
  ok(m[2] === p.cap && m[3] === fileName(p), `${at}name differs from the site`); ok(t.startsWith(`Aspect ratio ${p.r.replace('/', ':')}, `) && /\d{4} x \d{4}/.test(t), `${at}ratio or size`); ok(/tightest crop keeps/.test(m[4]), `${at}no crop note`);
  for (const k of ['SCENE', 'COMPOSITION', 'PEOPLE', 'SETTING AND LIGHT', 'STYLE', 'EDGE TO EDGE', 'AVOID']) ok(new RegExp(`^${k}: .{5}`, 'm').test(t), `${at}no ${k}`);
  ok(/off-axis/.test(comp) && /imperfection: \S/.test(comp) && /middle half/.test(comp), `${at}composition rules`); ok(!comps.has(p.c) && !flaws.has(p.f), `${at}repeats another composition or flaw`); comps.add(p.c); flaws.add(p.f);
  ok(!/\b(symmetr|perfectly cent|dead cent|centred on)/i.test(p.c + p.d), `${at}asks for symmetry`); ok(!/upper (left|right) third|high (on|in)|far (left|right)/i.test(p.c), `${at}subject outside the middle`);
  ok(pills.has(p.n) === /shown very small/.test(comp), `${at}tiny use not stated`); ok(!(pills.has(p.n) && p.p), `${at}people in a tiny picture`);
  ok(p.p ? /no face is visible/.test(t) : /^PEOPLE: None\.$/m.test(t), `${at}people rule`); ok(p.p || !/\b(person|people|hands?|adults|child|man|woman)\b/i.test(p.d.replace('hand-painted', '')), `${at}people not marked`);
  for (const w of ['mirrored halves', 'centred subject', 'matching pairs', 'tidy rows', 'one-point', 'catalogue-perfect', 'faces', 'borders', 'frames', 'mats', 'rounded corners', 'drop shadows', 'letterbox', 'vignettes', 'watermarks', 'logos', 'sparkles', 'text', 'printed or framed']) ok(t.split('AVOID:')[1].includes(w), `${at}Avoid list lacks ${w}`);
  ok(!/\b(photos? \d|first (two )?photos?|other two|batch)\b/i.test(t), `${at}refers to other photos, so it does not stand alone`); }
for (const [i, b] of BATCHES.entries()) { ok(md.includes(`# Batch ${i + 1}: ${b.name} (photos `), `batch ${i + 1} heading`); ok(b.photos.length >= 2 && b.photos.length <= 9, `batch ${i + 1} has ${b.photos.length}`); }
for (const h of ['How the pictures are cropped', 'Batches', 'Rules for the edges', 'People']) ok(md.includes(`## ${h}`), `no section ${h}`);
const share = PHOTOS.filter((p) => p.p).length / N; ok(share >= 0.12 && share <= 0.18, `people in ${Math.round(share * 100)}%`); ok(!/(^|\s)[*_][^*_\s][^*_\n]*[*_](\s|$)/m.test(md.replace(/\*\*/g, '')), 'italics');
console.log(bad.length ? bad.join('\n') : `${N} prompts, ${BATCHES.length} batches: all rules pass`); process.exitCode = bad.length ? 1 : 0;

import { existsSync, readFileSync } from 'node:fs';
import { byKey, PHOTOS } from '../content/photos.js';
import { scene } from './scenes.js';

export const KITE = '<svg class="mk" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 1.2 21 9 12 22.8 3 9Z" fill="currentColor" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/></svg>';
export const ARROW = '<svg class="ar" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 19 19 5M7.5 5H19v11.5" fill="none" stroke="currentColor" stroke-width="2.2"/></svg>';

// Read here, not in vite.config.js: the page bodies are put together as soon as pages.js is imported.
const list = new URL('../../public/images/manifest.json', import.meta.url), manifest = existsSync(list) ? JSON.parse(readFileSync(list, 'utf8')) : {};

/** Giant capitals. Lines are written by hand so every break is deliberate. {pill:key} puts a photo in the line. */
export const big = (lines, tag = 'h2', cls = '') => `<${tag} class="big ${cls}" data-lines>${lines.map((l) => `<span class="ln"><span class="li">${l.replace(/\{(\w[\w-]*)\}/g, (_, k) => pill(k))}</span></span>`).join(' ')}</${tag}>`;
export const serif = (t, cls = '', tag = 'p') => `<${tag} class="serif ${cls}" data-fade>${t}</${tag}>`;

const roll = (t) => `<span class="roll"><span>${t}</span><span aria-hidden="true">${t}</span></span>`;
export const btn = (t, href, cls = '') => `<a class="btn ${cls}" href="${href}"><span class="pl lab">${roll(t)}</span><span class="pl ico">${ARROW}${KITE}</span></a>`;
/** Decoy: says plainly that nothing happens. */
export const decoy = (t, cls = '', type = 'button') => `<button class="btn ${cls}" type="${type}" data-decoy><span class="pl lab">${roll(t)}</span><span class="pl ico">${ARROW}${KITE}</span></button>`;

// ?v= changes with the picture, so a stored copy is never out of date (see public/sw.js).
const picture = (p, alt = p.cap) => {
  const m = manifest[p.id]; if (!m) return '';
  const set = (ext) => m.widths.map((w) => `images/r/${p.id}-${w}.${ext}?v=${m.stamp} ${w}w`).join(', ');
  return `<picture><source type="image/avif" data-srcset="${set('avif')}"><source type="image/webp" data-srcset="${set('webp')}"><img alt="${alt}" decoding="async" width="${m.w}" height="${m.h}" data-src="images/img-${p.id}.jpg?v=${m.stamp}"></picture>`;
};
/** One photo slot. Shows a drawn stand-in with its number until the real file exists. */
export const photo = (k, cls = '', attrs = '') => {
  const p = byKey[k]; if (!p) throw new Error(`no photo ${k}`);
  const real = manifest[p.id];
  return `<figure class="ph ${cls}" data-ph="${p.id}" style="--r:${p.r}${real ? `;--tint:${real.color} url(${real.tiny}) center/cover` : ''}" ${attrs}>${real ? picture(p) : `${scene(p)}<figcaption>${p.id}<span>${p.cap}</span><i>${p.r.replace('/', ':')}</i></figcaption>`}</figure>`;
};
/** Small reuse of a slot's picture inside a headline or marquee. Never a photo with people. */
export const pill = (k) => {
  const p = byKey[k]; if (p.p) throw new Error(`people in pill ${k}`);
  return `<span class="pic" data-n="${p.n}" aria-hidden="true"${manifest[p.id] ? ` style="--tint:${manifest[p.id].color}"` : ''}>${manifest[p.id] ? picture(p, '') : scene(p)}</span>`;
};
export const marquee = (items, cls = '') => {
  const run = items.map((x) => (x.startsWith('@') ? pill(x.slice(1)) : `<span>${x}</span>${KITE}`)).join('');
  return `<div class="mq ${cls}" data-mq><div class="mq-t"><div class="mq-r">${run}</div><div class="mq-r" aria-hidden="true">${run}</div><div class="mq-r" aria-hidden="true">${run}</div></div></div>`;
};
export const fold = (rows, cls = '') => `<div class="folds ${cls}">${rows.map(([h, meta, body], i) => `<div class="fold"><h3><button aria-expanded="false" aria-controls="f-${cls}-${i}"><span class="fh">${h}</span><span class="fm">${meta}</span>${KITE}</button></h3><div class="fb" id="f-${cls}-${i}"><div>${body}</div></div></div>`).join('')}</div>`;
export const stage = (id, extra = '') => `<div class="k3" data-kite="${id}" ${extra}><canvas aria-hidden="true"></canvas></div>`;
export const panel = (color, body, cls = '', attrs = '') => `<section class="panel ${color} ${cls}" ${attrs}><div class="drift">${body}</div></section>`;
export const work = (color, name, text, key, href, label = 'Read the story', tag = 'h2') => panel(color, `<div class="g work">${big([name], tag, 'b2')}<div class="work-t">${serif(text, 's2')}${btn(label, href)}</div>${photo(key, 'work-p')}</div>`, 'pw');
export const count = PHOTOS.length;

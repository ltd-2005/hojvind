import { defineConfig } from 'vite';
import { readdirSync } from 'node:fs';
import { PAGES, bodyOf } from './src/render/pages.js';

/** Writes each page's content into its HTML file, so the text is there before any script runs. */
const pages = { name: 'pages', transformIndexHtml: { order: 'pre', handler(html, { filename }) {
  const id = filename.split('/').pop().replace('.html', ''), p = PAGES[id];
  return html.replace('%search%', id === 'index' ? '<meta name="claude:search" content="Website for a fictional Danish kite workshop: a 13-page showcase with a 3D kite that moves and takes itself apart as you scroll, bold orange headlines on cream, colour panels, a kite shop with a wind filter, a lookbook, a journal and classes. Buttons are for show.">\n' : '').replaceAll('%title%', id === 'index' ? p.title : `${p.title} | Højvind`).replaceAll('%desc%', p.desc).replace('<!--body-->', () => bodyOf(id));
} } };
/** The 3D chunk downloads together with the main script instead of after it. */
const preloadScene = { name: 'preload-scene', apply: 'build', transformIndexHtml: { order: 'post', handler(html, { bundle, filename }) {
  if (!/(index|kite|workshop)\.html$/.test(filename)) return html;
  const c = Object.values(bundle || {}).find((x) => x.type === 'chunk' && x.facadeModuleId?.endsWith('/src/kite3d.js'));
  return c ? html.replace('</head>', `<link rel="modulepreload" crossorigin href="./${c.fileName}">\n</head>`) : html;
} } };

export default defineConfig({
  base: './',
  plugins: [pages, preloadScene],
  build: { assetsInlineLimit: 0, chunkSizeWarningLimit: 900, rollupOptions: { input: readdirSync('.').filter((f) => f.endsWith('.html')) } },
});

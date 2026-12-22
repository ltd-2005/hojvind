# Højvind

**Live: https://ltd-2005.github.io/hojvind/**

A website for a fictional kite workshop in the invented village of Skarvklit on the Danish coast. The layout, palette and timing take their inspiration from [jemini.co](https://jemini.co/work); the text, logo, drawings and 3D kites are new. All shop and form buttons are for show.

13 pages, 30 photo slots, two typefaces (Archivo and Newsreader, both SIL Open Font License).

## Run it

```
npm install
npm run dev        # work on it
npm run build      # writes dist/
npm run preview    # serves dist/ on port 4173
npm run qa         # with preview running: errors, overflow, cut letters, photo grid, reduced motion, no WebGL
```

## Add photos

All 30 are in. `src/photos.js` loads them: what is on screen first, then three screens ahead, then the rest of the page, six at a time. `public/sw.js` keeps loaded pictures on the visitor's machine. `node scripts/qa/photos.mjs http://localhost:4173 index phone 5` measures it on a 5 Mbps line.

Test switches: `?quality=0|1|2` (shadow detail; the drawing resolution never changes), `?slow` (slow-line photo loading), `?nosw` (no stored pictures), `?onscreen`, `?debug`.

`docs/image-prompts.md` has one prompt per slot. Every file name starts with its slot number and then the caption (`1-two-people-launch-the-orange-kite.jpg`). Numbers follow the batches, so related photos sit together. The importer goes by the caption and ignores the number; only when it doesn't know the words does the number decide. Put the pictures in one folder, then:

```
npm run photos -- path/to/folder --unmark   # --unmark takes out Gemini's corner star, --trim cuts the outer 6%
```

Each picture is cropped to its slot and saved as `public/images/img-NN.jpg`. Commit those files. Copies for the web (AVIF q80, WebP q90, 480 px up to the photo's own width, never enlarged) are built from them. Slots without a photo keep their numbered drawing. After changing the photo list or the layout, run `npm run qa:crops` and `npm run prompts` to refresh the prompt file, then `npm run qa:prompts` to check it.

## Where things are

| Path | What |
|---|---|
| `src/content/photos.js` | the 30 photos, their batches, shapes and prompt text |
| `src/content/kites.js` | the six kites |
| `src/render/` | page text and markup, drawn stand-ins |
| `src/kite3d.js` | the 3D kites (one shared renderer, drawn only when something moves) |
| `src/main.js`, `src/style.css` | motion and styling |
| `scripts/qa/` | screenshots, page checks, interaction checks, smoothness |

Add `?quality=0` to `?quality=3` to a page address to force a 3D detail level.

## Publishing

Every push to `main` builds the site and puts it on the `gh-pages` branch.

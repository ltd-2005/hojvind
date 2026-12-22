# Højvind

A website for a fictional kite workshop in the invented village of Skarvklit on the Danish coast. The layout, palette and timing take their inspiration from [jemini.co](https://jemini.co/work); the text, logo, drawings and 3D kites are new. All shop and form buttons are for show.

13 pages, 50 photo slots, two typefaces (Archivo and Newsreader, both SIL Open Font License).

## Run it

```
npm install
npm run dev        # work on it
npm run build      # writes dist/
npm run preview    # serves dist/ on port 4173
npm run qa         # with preview running: errors, overflow, cut letters, photo grid, reduced motion, no WebGL
```

## Add photos

`docs/image-prompts.md` has one prompt per slot. Name each finished picture with its slot number first (`7-yellow-kites.png`), put them in one folder, then:

```
npm run photos -- path/to/folder          # add --trim to cut the outer 6%
```

Each picture is cropped to its slot and saved as `public/images/img-NN.jpg`. Commit those files. Slots without a photo keep their numbered drawing. After changing the photo list or the layout, run `npm run qa:crops` and `npm run prompts` to refresh the prompt file.

## Where things are

| Path | What |
|---|---|
| `src/content/photos.js` | the 50 photos, their batches, shapes and prompt text |
| `src/content/kites.js` | the six kites |
| `src/render/` | page text and markup, drawn stand-ins |
| `src/kite3d.js` | the 3D kites (one shared renderer, drawn only when something moves) |
| `src/main.js`, `src/style.css` | motion and styling |
| `scripts/qa/` | screenshots, page checks, interaction checks, smoothness |

Add `?quality=0` to `?quality=3` to a page address to force a 3D detail level.

## Publishing

Every push to `main` builds the site and puts it on the `gh-pages` branch.

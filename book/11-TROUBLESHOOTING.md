# 11 — Troubleshooting

## PDF / pdfjs

**`Setting up fake worker failed: Only URLs with a scheme in: file, data, and node`**
On Windows, an absolute path string is not a valid ESM URL. Wrap it with `pathToFileURL(...).href`.

**`Cannot find module ... pdfjs-dist\legacy\build\pdf.worker.mjs`**
You built the worker URL relative to `import.meta.url`, which resolves inside `node_modules/pdfjs-dist/legacy/build/`. Use `path.join(process.cwd(), 'node_modules', ...)` instead.

**`pdf is not a function`**
Newer `pdf-parse` exports a `PDFParse` class rather than a callable function. Use `new PDFParse({ data }).getText()`. If the PDF is image-only, this returns almost no text — that is the signal to switch to image extraction.

**`pdf-to-img` exports `{ pdf }`, not a default function**
Destructure: `const { pdf } = require('pdf-to-img')`.

## potrace

**SVG contains `fill="undefined"`**
The module object does not expose a `COLOR_TRANSPARENT` constant. Pass the string `'transparent'` to the `background` option.

**Trace produces a solid block**
Your mask has the wrong polarity. Potrace traces black pixels. The subject must be black and the ground white.

**Trace produces ~300-byte empty SVG**
Either the mask has no black pixels, or the crop contains no icon. Inspect `assets/masks/<id>.png` directly. Recalibrate the box using the grid overlay.

**Trace includes nearby text**
The crop is too wide. Tighten the box; if text still intrudes, hand-author the SVG.

## svgo

**`You are trying to configure removeViewBox which is not part of preset-default`**
Newer svgo versions do not accept that override inside `preset-default`. Use `plugins: ['preset-default']` and add plugins as separate entries if needed.

## sharp

**`Expected positive integer for width but received 1312.5`**
Widths must be integers. Use `Math.round()` when scaling dimensions.

**`extract` appears to be ignored on a Buffer**
When chaining extract on a Buffer input, sharp may not apply the region as expected in all versions. Compute statistics from raw pixel arrays instead:

```ts
const { data } = await sharp(crop).greyscale().removeAlpha()
  .raw().toBuffer({ resolveWithObject: true });
```

**Threshold `invert` option has no effect**
Some versions ignore `{ invert: true }` on `.threshold()`. Apply `.negate()` after `.threshold()` instead, or build the mask from raw pixels as shown in chapter 05.

## resvg / fonts

**Text missing or substituted**
The font family is not installed. Either install it or accept substitution. For exact typography, embed licensed font files.

**Vector mode text too small**
Font sizes are in native source pixels. If the source is 2625 px wide, a 13 px font is tiny. Raise to about 24–30 for body prose and check at proof size.

## Text layout

**Words overflow their boxes**
`charWidth()` is approximate. Widen the box, reduce the size, or store explicit line breaks.

**Centred block starts too high or low**
The `startY` formula assumes line height `size * 1.16`. Adjust the multiplier for your font.

**Rotated label sits in the wrong place**
Rotation happens around the box centre. Check the box centre before changing the angle.

## Large exports

**8K PDF is over 100 MB**
Expected for photographic upscales. Reduce with PNG quantisation only if you can accept quality loss, or deliver PNGs plus a lower-resolution PDF.

**Export is slow**
Proof at 1024 px first. Only render 8K after all gates pass.

## Last resort

If a technical fix takes longer than redrawing the element by hand, draw it. A clean hand-authored SVG is a better deliverable than a fighting trace.

# 05 — Step 4: Icons and Assets

## Goal

Convert emblems in the source image into clean, standalone SVG files that the renderer can place at any size.

## Step 4a — Calibrate crop boxes with a grid

Do not guess crop coordinates by eye. Draw a coordinate grid over the source image:

```js
let lines = '';
for (let x = 0; x <= W; x += 250) {
  lines += `<line x1="${x*scale}" y1="0" x2="${x*scale}" y2="${h}" stroke="#00ffff" opacity="0.55"/>`;
  lines += `<text x="${x*scale+4}" y="18" fill="#00ffff" font-size="16">${x}</text>`;
}
for (let y = 0; y <= H; y += 250) {
  lines += `<line x1="0" y1="${y*scale}" x2="${w}" y2="${y*scale}" stroke="#00ffff" opacity="0.55"/>`;
  lines += `<text x="4" y="${y*scale+18}" fill="#00ffff" font-size="16">${y}</text>`;
}
const svg = Buffer.from(`<svg width="${w}" height="${h}">${lines}</svg>`);
await sharp(base).composite([{ input: svg }]).png().toFile('assets/grid-page-1.png');
```

Read the grid image, then write each icon's `[left, top, width, height]` in the manifest.

## Step 4b — Otsu thresholding, slowly

Most icons are either bright-on-dark (gold on a dark poster) or dark-on-light (black on a pale band). A fixed brightness threshold fails because the two cases need opposite polarity. Otsu's method finds a good threshold automatically.

How it works:

1. Build a 256-bin histogram of greyscale values.
2. Try every possible threshold `t`.
3. For each `t`, split pixels into the dark class and the bright class.
4. Compute the between-class variance: `wB * wF * (mB - mF)^2`.
5. Choose the `t` with the largest variance.

In code:

```ts
const hist = new Uint32Array(256);
for (let i = 0; i < grey.length; i++) hist[grey[i]]++;
const total = grey.length;
let sum = 0;
for (let t = 0; t < 256; t++) sum += t * hist[t];
let wB = 0, sumB = 0, best = -1, otsu = 0;
for (let t = 0; t < 256; t++) {
  wB += hist[t];
  const wF = total - wB;
  if (!wB || !wF) continue;
  sumB += t * hist[t];
  const mB = sumB / wB;
  const mF = (sum - sumB) / wF;
  const between = wB * wF * (mB - mF) * (mB - mF);
  if (between > best) { best = between; otsu = t; }
}
```

Then choose the smaller class as the subject:

```ts
let brightCount = 0;
for (let i = 0; i < grey.length; i++) if (grey[i] > otsu) brightCount++;
const foregroundIsBright = brightCount < total - brightCount;
const maskRaw = Buffer.alloc(grey.length);
for (let i = 0; i < grey.length; i++) {
  const bright = grey[i] > otsu;
  maskRaw[i] = bright === foregroundIsBright ? 0 : 255;
}
```

Why "smaller class": an icon usually occupies less area than its background. This assumption works for seals, sigils, emblems and glyphs. It fails if the crop is mostly the icon with little ground; in that case set an explicit override.

Potrace traces the **black** pixels. The mask above makes the subject black and the ground white, so the traced path is the icon.

## Step 4c — Trace and optimise

```ts
const rawSvg = await trace(mask, {
  turdSize: 12,
  turnPolicy: 'minority',
  alphaMax: 1,
  optCurve: true,
  optTolerance: 0.28,
  background: 'transparent',
  color: '#d4af37',
  width,
  height,
});
const svg = optimize(rawSvg, {
  multipass: true,
  floatPrecision: 2,
  plugins: ['preset-default'],
}).data;
```

Two traps:

- `potrace` does not export a `COLOR_TRANSPARENT` constant on the module object. Pass the literal string `'transparent'`. Passing the missing constant yields `<rect fill="undefined">`, which renders as an opaque block.
- `svgo` version differences: do not configure `removeViewBox` inside `preset-default` overrides in newer versions. Use `plugins: ['preset-default']`.

## Step 4d — Build a contact sheet

Always look at what you traced:

```js
const cell = 160;
const composites = thumbs.map((buf, i) => ({
  input: buf,
  left: (i % cols) * cell + 5,
  top: Math.floor(i / cols) * cell + 5,
}));
await sharp({ create: { width: cols*cell, height: rows*cell, channels: 4, background: '#101010' } })
  .composite(composites).png().toFile('assets/icon-contact-sheet.png');
```

In the worked example, page-2 icons traced beautifully because they sit on a uniform grey background. Page-1 icons mostly failed because their backgrounds were checkerboard gradients and nearby text. Otsu cannot separate a subject from a complex background.

## Step 4e — Hand-author the failures

When tracing produces blocks or stray letters, stop fighting the bitmap. Draw the symbol as pure SVG geometry. The worked example hand-authored seven icons:

- Star of David — two triangles.
- Cross pattée — one symmetric path.
- Fleur-de-lis — a symmetric path plus a baseline.
- Yin-yang — two arcs and two dots.
- Dice — a rounded square and five circles.
- Chess knight — a silhouette path.
- Square and compass — four lines, a circle and a triangle.

Example:

```svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="100" height="100">
  <g fill="none" stroke="#d4af37" stroke-width="5" stroke-linejoin="round">
    <path d="M50 8 92 78H8Z"/>
    <path d="M50 92 8 22h84Z"/>
  </g>
</svg>
```

This is a *pure*, perfect SVG: no raster, no tracing artifacts, scales forever.

## The asset checklist

- [ ] Grid overlay generated for every page.
- [ ] Every icon box calibrated against the grid.
- [ ] Masks written to `assets/masks/` for inspection.
- [ ] Traces written to `assets/icons/`.
- [ ] Contact sheet generated and visually checked.
- [ ] Failed traces replaced with hand-authored SVGs in `assets/icons/vector/`.
- [ ] Renderer prefers vector versions where they exist.

Continue to [06 — Step 5: The Renderer](06-STEP-5-RENDERER.md).

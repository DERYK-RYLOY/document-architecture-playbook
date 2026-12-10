# 03 — Step 2: Tile and Read

## Goal

Read every literal string in the image, without missing labels at tile seams.

## Why tiling works

A full poster at native resolution is too dense to read in one view: fine labels collapse into texture. If you split it into tiles you can read each one, but now labels on tile boundaries are clipped. The fix is to make a **second, shifted grid** whose seams fall in the middle of the first grid's tiles. Anything clipped in one set appears whole in the other.

## The two-grid algorithm

First grid: 3 columns × 4 rows, no overlap.

```js
const cols = 3, rows = 4;
const w = Math.floor(width / cols);
const h = Math.floor(height / rows);
for (let r = 0; r < rows; r++) {
  for (let c = 0; c < cols; c++) {
    await sharp(src)
      .extract({ left: c*w, top: r*h, width: w, height: h })
      .resize({ width: w*2 })
      .png()
      .toFile(`t${r}${c}.png`);
  }
}
```

Second grid: half-tile offset in both directions. Clamp the crop to the image edges.

```js
const cw = Math.floor(W/3), ch = Math.floor(H/5);
const ox = Math.floor(cw/2), oy = Math.floor(ch/2);
for (let r = 0; r <= 5; r++) {
  for (let c = 0; c <= 3; c++) {
    const left = c*cw - ox, top = r*ch - oy;
    if (left >= W || top >= H || left+cw <= 0 || top+ch <= 0) continue;
    const L = Math.max(0, left), T = Math.max(0, top);
    const Rw = Math.min(W, left+cw) - L;
    const Rh = Math.min(H, top+ch) - T;
    if (Rw <= 0 || Rh <= 0) continue;
    await sharp(src)
      .extract({ left: L, top: T, width: Rw, height: Rh })
      .resize({ width: Rw*2 })
      .png()
      .toFile(`s${r}${c}.png`);
  }
}
```

Keep the tile names systematic (`t00`…`t32`, `s00`…`s53`) so you can track what you have read.

## Scale up small text

Resize each extracted tile to twice its width before reading. The source is 2625 × 3375; a 408-pixel-wide crop becomes 816 pixels, which is legible. For especially dense regions, re-render the original PDF page at a higher scale (scale 4 instead of scale 2) and crop from that.

## Track coordinates while reading

Never read a tile without knowing its origin. Keep a note:

```
t11 = columns 1, row 1 → source x 408..816, y 396..792
```

This matters because you will later write text nodes in source coordinates. If you lose the mapping, you will place labels in the wrong place.

## Build a text inventory first, a data model second

Before writing TypeScript, make a plain list. For each string write:

- the exact text;
- the region (tier, panel, page section);
- approximate source box;
- any special styling (italic, bold, rotated, unusual colour).

Then turn that inventory into typed nodes. Trying to do both at once produces sloppy positions.

## Handle dense special regions separately

Some areas defeat a uniform grid:

- a circular diagram with text around a rim;
- a narrow column of small degrees or bullet points;
- a rotated vertical label;
- a quotation embedded in an illustration.

For these, crop the exact region at maximum resolution and read it alone. In the worked example, the central extradimensional circle, the nine-choir stack, the Scottish Rite degree ladder, and the Masonic wheel all needed dedicated crops.

## Read quotes exactly

Quotations are the easiest thing to paraphrase accidentally. Copy them character for character, including punctuation and capitalisation, and record the citation separately. In the worked example the quotes included John 14:6, 2 Corinthians 4:4, Genesis 6:1–2, and a line attributed to the author himself.

## Mark uncertainty honestly

If a word is unreadable, record it as `[illegible]` with the box, and revisit. Do not invent a plausible word. A reconstruction with one honest marker is better than one with a confident error.

## The reading checklist

- [ ] Every tile in grid 1 read.
- [ ] Every tile in grid 2 read.
- [ ] Dense regions re-cropped at higher resolution.
- [ ] Every string copied exactly, including punctuation.
- [ ] Every string has a source box.
- [ ] Rotated and stylised text noted.
- [ ] No guesses left unmarked.

Continue to [04 — Step 3: The Data Model](04-STEP-3-DATA-MODEL.md).

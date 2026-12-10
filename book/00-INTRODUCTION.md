# 00 — Introduction

## The job

Someone hands you a document and says: *recreate this, with everything, perfectly, at 8K.*

That sentence contains four different requests:

1. **Understand** what the document contains.
2. **Reproduce** its appearance.
3. **Rebuild** its content as editable data.
4. **Export** it at a resolution the original may never have had.

You cannot satisfy all four with one trick. This book gives you a pipeline that satisfies each one in its own layer.

## The mistake most people make

They open the PDF, see a picture, and immediately start redrawing it by eye. Three hours later they have an attractive approximation with half the labels missing.

The correct order is the opposite:

1. First find out what the file actually contains.
2. Then extract every literal string from the image, systematically.
3. Then build a data model that stores those strings with positions.
4. Then write a renderer that turns the data back into a picture.
5. Then export.

Drawing comes last, and in the fidelity mode it is not drawn at all — it is preserved.

## A real example

The worked example throughout this book is a PDF with two pages. Each page contains a single RGB image, 2625 × 3375 pixels. There is no text layer, no vector artwork, and no font data. The direct PDF read failed because the model could not accept PDF input.

What was done:

- `pdfjs-dist` was used to inspect the page operator lists and extract the embedded image XObjects.
- Both images were upscaled to 7680 × 9874 with Lanczos3 and gentle sharpening.
- The image was sliced into a 3 × 4 tile grid, then again with half-tile offsets, so no label was clipped at a seam.
- Dense regions were re-rendered at higher resolution and read again.
- Every literal string was written into a TypeScript data file with a native-coordinate box.
- Icon crops were calibrated with a coordinate-grid overlay, Otsu-thresholded, traced with potrace, and optimised with svgo. Icons on complex backgrounds were replaced with hand-authored SVG geometry.
- A pure SVG renderer combined trapezoid pyramid geometry, checkerboard patterns, text nodes and icons.
- `resvg` rendered the vector mode; `sharp` and `pdf-lib` produced the fidelity PNGs and PDF.

The result was an 8K, two-page PDF plus a fully editable TypeScript project.

## What you will be able to do

After this book you will be able to take any image-based document — a scanned manual, a poster, an old report, a certificate, a comic page — and:

- audit it without guessing;
- extract its source image at native resolution;
- transcribe every word without missing a label;
- build a typed data model that another program can consume;
- produce a pixel-faithful high-resolution master;
- produce an editable vector reconstruction;
- and say honestly what each output does and does not contain.

## How to read this book

Read chapters 00–07 in order the first time. You need the whole pipeline once. After that, chapters 08–12 are reference material you can jump into.

Every code block is real code from the worked example, with language tags. Copy it, adapt it, run it.

## A note about honesty in this work

Two claims must never be blurred:

- An upscale is not new detail.
- A reconstruction is not the original.

If you remember only those two sentences, you will already avoid the most common professional mistake in this field.

Continue to [01 — The Mental Model](01-MENTAL-MODEL.md).

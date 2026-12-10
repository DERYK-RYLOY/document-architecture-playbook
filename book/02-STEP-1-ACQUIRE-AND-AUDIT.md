# 02 — Step 1: Acquire and Audit

## Goal

Find out exactly what the PDF contains before touching any pixels.

## Install the tools

```bash
npm install pdfjs-dist sharp
```

Use the legacy build of `pdfjs-dist` in Node. It works without a DOM.

## Set the worker path

On Windows, ESM URL handling is strict. The safe way to point at the worker is:

```ts
import fs from 'node:fs/promises';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import * as pdfjs from 'pdfjs-dist/legacy/build/pdf.mjs';

pdfjs.GlobalWorkerOptions.workerSrc = pathToFileURL(
  path.join(process.cwd(), 'node_modules', 'pdfjs-dist', 'legacy', 'build', 'pdf.worker.mjs')
).href;
```

Do not build the worker URL with `new URL('pdfjs-dist/...', import.meta.url)` — that resolves relative to the module file, not your project root, and you will get a "Cannot find module" error.

## Read the pages and their operator lists

```ts
const bytes = new Uint8Array(await fs.readFile(SRC_PDF));
const doc = await pdfjs.getDocument({ data: bytes }).promise;
console.log('pages', doc.numPages);

for (let n = 1; n <= doc.numPages; n++) {
  const page = await doc.getPage(n);
  const ops = await page.getOperatorList();
  console.log('page', n, 'operators', ops.fnArray.length);

  for (let i = 0; i < ops.fnArray.length; i++) {
    if (ops.fnArray[i] !== pdfjs.OPS.paintImageXObject) continue;
    const name = ops.argsArray[i][0];
    const img = await page.objs.get(name);
    console.log('image', name, img.width, img.height, 'kind', img.kind);
  }
}
```

The `img.kind` values are important:

| Kind | Meaning | Channels |
|---|---|---|
| 1 | grayscale 1-bit | 1 |
| 2 | RGB 24-bit | 3 |
| 3 | RGBA 32-bit | 4 |

The worked example reported, for both pages:

```
pages 2
page 1 operators 12
 image img_p0_1 2625 3375 2
page 2 operators 12
 image img_p1_1 2625 3375 2
```

Twelve operators per page, one of which paints one image. That is the signature of an image-only PDF. There is no text to extract and no vector art to preserve.

## Extract the raw image

```ts
const channels = img.kind === 3 ? 4 : 3;
const raw = Buffer.from(img.data.buffer, img.data.byteOffset, img.data.length);
await sharp(raw, { raw: { width: img.width, height: img.height, channels } })
  .png()
  .toFile(`assets/source/page-${n}.png`);
```

`img.data` is a typed array view into a larger buffer. Always respect `byteOffset` and `length`, or you will write garbage.

## Build the 8K master

```ts
const targetWidth = 7680;
const height = Math.round((img.height / img.width) * targetWidth);
await sharp(sourceFile)
  .resize({ width: targetWidth, height, kernel: 'lanczos3' })
  .sharpen({ sigma: 0.8, m1: 0.6, m2: 1.4 })
  .png({ compressionLevel: 9, palette: false })
  .toFile(`assets/out/page-${n}-8k.png`);
```

Lanczos3 preserves edges better than bilinear or bicubic when enlarging. A light sharpen restores some perceived crispness, but it does not create new detail. Be explicit about that in your report.

For the worked example, 2625 × 3375 became 7680 × 9874.

## The audit checklist

Write down, before proceeding:

- [ ] number of pages
- [ ] per page: number of image objects
- [ ] per image: width, height, kind
- [ ] whether a text layer exists
- [ ] whether vector paths exist
- [ ] original file size
- [ ] the colour/luminance character of each page (dark poster? light text page?)

## What if the PDF has live text?

Then the job changes. Use `pdfjs.getTextContent()` to extract glyphs with positions, and use the operator list to recover vector paths. You may not need tiling or OCR at all. The rest of this book still applies to the data model and export layers, but layer 1 becomes a parsing problem instead of a reading problem.

## What if the PDF is a scan of many pages?

The same procedure applies page by page. Treat each page as its own image and its own `PageDefinition`. Keep a single coordinate convention across the whole project.

Continue to [03 — Step 2: Tile and Read](03-STEP-2-TILE-AND-READ.md).

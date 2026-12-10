# 07 — Step 6: Export

## Goal

Produce PNG, SVG and PDF at the requested size, from either mode.

## The export tool — `code/export.ts`

### Vector PNG with resvg

```ts
import { Resvg } from '@resvg/resvg-js';

const svg = render(page, 'vector');
const resvg = new Resvg(svg, {
  fitTo: { mode: 'width', value: opts.width },
  font: { loadSystemFonts: true, defaultFontFamily: 'Arial' },
  imageRendering: 1,
  shapeRendering: 2,
  textRendering: 1,
});
const png = Buffer.from(resvg.render().asPng());
```

`fitTo: { mode: 'width' }` scales the whole `viewBox` proportionally. At 7680 px from a 2625 × 3375 viewBox, the height becomes 9874.

### Fidelity PNG with sharp

```ts
const source = path.resolve(process.cwd(), `assets/out/page-${n}-8k.png`);
const bytes = await fs.readFile(source);
if (opts.width === page.width) return bytes;
return sharp(bytes)
  .resize({ width: opts.width, kernel: 'lanczos3' })
  .png()
  .toBuffer();
```

The 8K master was already produced in step 1. If the requested width equals the master width, no further work is needed.

### PDF with pdf-lib

```ts
import { PDFDocument } from 'pdf-lib';

const pdf = await PDFDocument.create();
for (const png of buffers) {
  const image = await pdf.embedPng(png);
  const p = pdf.addPage([image.width, image.height]);
  p.drawImage(image, { x: 0, y: 0, width: image.width, height: image.height });
}
await fs.writeFile(target, await pdf.save({ useObjectStreams: true }));
```

A page in PDF is measured in points (72 per inch), not pixels. Passing the pixel dimensions directly gives a very large page — which is what you want for an 8K print master. If you need a conventional Letter-size PDF, scale the page dimensions while leaving the image pixels intact.

## The CLI — `code/index.ts`

```ts
function arg(name: string, fallback: string): string {
  const flag = `--${name}`;
  const i = process.argv.indexOf(flag);
  return i >= 0 && process.argv[i + 1] ? process.argv[i + 1] : fallback;
}

const options: ExportOptions = {
  width: Number(arg('width', '7680')),
  format: arg('format', 'png') as ExportOptions['format'],
  page: arg('page', 'all') === '1' ? 1 : arg('page', 'all') === '2' ? 2 : 'all',
  mode: arg('mode', 'fidelity') as ExportOptions['mode'],
  outDir: path.resolve(process.cwd(), arg('out', 'assets/out')),
};
```

Commands used in the worked example:

```bash
# proof at 1024 px, vector mode
npx tsx src/index.ts export --width 1024 --format png --mode vector --page 2 --out assets/test

# 8K fidelity PDF, both pages
npx tsx src/index.ts export --width 7680 --format pdf --mode fidelity --page all --out assets/out

# 8K vector PNG
npx tsx src/index.ts export --width 7680 --format png --mode vector --page 2 --out assets/out
```

## What the outputs looked like

| Output | Size |
|---|---|
| 8K fidelity PNG, page 1 | 101 MB |
| 8K fidelity PNG, page 2 | 48.6 MB |
| 8K vector PNG, page 2 | 5.3 MB |
| 8K two-page fidelity PDF | 145.9 MB |

The vector PNG is far smaller because flat colours and paths compress well. The fidelity PNGs are large because they are photographic-style upscales.

## Choosing export settings

| Need | Settings |
|---|---|
| Exact visual match | `--mode fidelity` |
| Editable artwork | `--mode vector` |
| Print master | `--width 7680 --format pdf` |
| Web preview | `--width 1024 --format png` |
| Self-contained deliverable | `--format svg` |

## Export checklist

- [ ] Output dimensions are what you intended.
- [ ] Mode is stated in the filename or report.
- [ ] Both pages present when the job asked for all pages.
- [ ] PDF opens and shows correct page order.
- [ ] File sizes are plausible for the mode.
- [ ] A proof render was inspected before the 8K run.

Continue to [08 — Restore and Redesign](08-STEP-7-RESTORE-AND-REDESIGN.md).

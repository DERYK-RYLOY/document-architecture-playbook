# 12 — Appendix: Commands

## Packages used in the worked example

| Package | Purpose |
|---|---|
| `typescript` | strict type checking |
| `tsx` | run TypeScript directly in Node |
| `sharp` | image extraction helpers, resize, upscale, masks, contact sheets |
| `pdfjs-dist` | inspect PDF operator lists, extract embedded images |
| `pdf-to-img` | alternative page renderer (`const { pdf } = require(...)`) |
| `potrace` | bitmap-to-SVG tracing |
| `svgo` | SVG optimisation |
| `@resvg/resvg-js` | SVG to PNG at arbitrary width |
| `pdf-lib` | assemble PNG pages into a PDF |
| `@types/node` | Node types for TypeScript |

Install:

```bash
npm install typescript tsx sharp pdf-to-img pdfjs-dist potrace @resvg/resvg-js svgo pdf-lib
npm install -D @types/node
```

## npm scripts

```json
{
  "assets": "tsx src/tools/extract-assets.ts",
  "export": "tsx src/index.ts export",
  "check": "tsc --noEmit",
  "build": "npm run assets && npm run export -- --width 7680 --format pdf --mode fidelity"
}
```

## Full command reference

```bash
npm run check
npm run assets
npm run export -- --width 1024 --format png --mode vector --page 1 --out assets/test
npm run export -- --width 7680 --format png --mode fidelity --page all --out assets/out
npm run export -- --width 7680 --format svg --mode vector --page 2 --out assets/out
npm run export -- --width 7680 --format pdf --mode fidelity --page all --out assets/out
npm run build
```

Flags:

| Flag | Values |
|---|---|
| `--width` | integer, e.g. `7680` |
| `--height` | optional integer; otherwise proportional |
| `--format` | `png`, `svg`, `pdf` |
| `--page` | `all`, `1`, `2`, … |
| `--mode` | `fidelity`, `vector` |
| `--out` | output directory |

## File layout

```
project/
├── src/
│   ├── index.ts
│   ├── types.ts
│   ├── core/svg.ts
│   ├── core/render.ts
│   ├── data/page1.ts
│   ├── data/page2.ts
│   ├── data/icons.json
│   └── tools/extract-assets.ts
│   └── tools/export.ts
├── assets/
│   ├── source/
│   ├── masks/
│   ├── icons/vector/
│   ├── out/
│   ├── grid-page-1.png
│   └── icon-contact-sheet.png
├── package.json
├── tsconfig.json
└── README.md
```

## Rule of thumb

Proof small, export large, report honestly.

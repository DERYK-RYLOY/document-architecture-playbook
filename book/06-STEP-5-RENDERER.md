# 06 — Step 5: The Renderer

## Goal

Turn typed data back into a picture: one SVG document per page, with two modes.

## The SVG primitives — `code/svg.ts`

Escaping is not optional. Text from a document can contain `&`, `<`, `>`, quotes, and apostrophes.

```ts
export const esc = (s: string): string => s
  .replace(/&/g, '&amp;')
  .replace(/</g, '&lt;')
  .replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;')
  .replace(/'/g, '&apos;');
```

Font stacks keyed by the `family` field:

```ts
const FAMILIES: Record<string, string> = {
  display: "'Arial Narrow','Helvetica Neue',Arial,sans-serif",
  body: "Georgia,'Times New Roman',serif",
  mono: "'Courier New',monospace",
};
```

Word wrapping is approximate. It estimates a character width from font size and splits words into lines that fit the box:

```ts
function charWidth(size: number, family: string): number {
  return size * (family === 'body' ? 0.48 : 0.56);
}
```

This is deliberately simple. It keeps every line inside its box. It is not a typographic engine; if the original used precise kerning, vector mode will not match it exactly.

Text nodes become `<text>` with one `<tspan>` per line:

```ts
const lines = wrap(node.text, w, node.size, node.family ?? 'body');
const lineHeight = node.size * 1.16;
const totalHeight = lines.length * lineHeight;
const startY = y + h / 2 - totalHeight / 2 + node.size * 0.86;
```

Centring a multi-line block inside its box is what makes the reconstruction look settled rather than scattered.

Rotation uses an SVG transform around the box centre:

```ts
const transform = node.rotate
  ? ` transform="rotate(${node.rotate} ${(x + w/2).toFixed(2)} ${(y + h/2).toFixed(2)})"`
  : '';
```

The document wrapper:

```ts
export const svgDoc = (width: number, height: number, body: string): string =>
  `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" `
  + `width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">${body}</svg>`;
```

## The page composition — `code/render.ts`

### Geometry

A trapezoid helper builds pyramid steps:

```ts
function tier(x, y, w, h, inset, fill, stroke = '#2a1a12') {
  const points = [`${x},${y}`, `${x+w},${y}`,
                  `${x+w-inset},${y+h}`, `${x+inset},${y+h}`].join(' ');
  return `<polygon points="${points}" fill="${fill}" stroke="${stroke}" stroke-width="2"/>`;
}
```

Patterns handle the checkerboard and page frame:

```svg
<pattern id="check" width="120" height="120" patternUnits="userSpaceOnUse"
         patternTransform="rotate(45)">
  <rect width="120" height="120" fill="#151515"/>
  <rect width="60" height="60" fill="#e8e8e8"/>
  <rect x="60" y="60" width="60" height="60" fill="#e8e8e8"/>
</pattern>
```

The worked example used seven stacked trapezoids for the pyramid and a radial set of 36 lines for page 2's sunburst.

### The icon layer

Each SVG icon is embedded as a base64 data URI, so the output SVG is self-contained:

```ts
const b64 = fs.readFileSync(file).toString('base64');
return `<image x="${x}" y="${y}" width="${w}" height="${h}" `
  + `href="data:image/svg+xml;base64,${b64}" preserveAspectRatio="xMidYMid meet"/>`;
```

The renderer checks a small lookup table first, preferring hand-authored vector icons over traced ones where available.

### The two render functions

```ts
export function renderVector(page: PageDefinition): string {
  const geometry = page.number === 1 ? page1Geometry() : page2Geometry();
  const body = geometry + page.nodes.map(textNode).join('') + iconLayer(page);
  return svgDoc(page.width, page.height, body);
}

export function renderFidelity(page: PageDefinition): string {
  const abs = path.resolve(process.cwd(), page.raster);
  const href = `data:image/png;base64,${fs.readFileSync(abs).toString('base64')}`;
  return svgDoc(page.width, page.height,
    `<image x="0" y="0" width="${page.width}" height="${page.height}" href="${href}"/>`);
}
```

Fidelity mode produces a valid SVG wrapper, but the actual artwork is a bitmap. For large images this SVG will be big; that is fine, and it is why the export tool also supports direct raster output.

## Font availability

`resvg` loads system fonts. On the machine used for the worked example, Arial, Helvetica and Georgia were available. If a font is missing, resvg substitutes silently. For exact typography you would need to embed the original font files, which is outside the scope of this pipeline and may not be licensable.

## The renderer checklist

- [ ] Every `TextNode` appears in the output.
- [ ] No text overflows its box at proof size.
- [ ] Rotated labels rotate around their box centre.
- [ ] Icons are placed with the manifest boxes.
- [ ] Hand-authored SVGs override failed traces.
- [ ] Both fidelity and vector SVGs parse cleanly.

Continue to [07 — Step 6: Export](07-STEP-6-EXPORT.md).

# 04 — Step 3: The Data Model

## Goal

Turn the reading inventory into a typed structure that a renderer can consume without guessing.

## The complete type file

This is `code/types.ts` from the worked example.

```ts
export type PageNumber = 1 | 2;

export interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface TextNode {
  id: string;
  text: string;
  box: Box;
  size: number;
  align?: 'start' | 'middle' | 'end';
  fill?: string;
  family?: 'display' | 'body' | 'mono';
  tracking?: number;
  italic?: boolean;
  weight?: number;
  rotate?: number;
}

export interface TierDefinition {
  id: string;
  name: string;
  subtitle: string;
  colour: string;
  box: Box;
  lines: string[];
}

export interface IconDefinition {
  id: string;
  label: string;
  box: Box;
  source: 'traced' | 'vector';
  file: string;
}

export interface DiagramNode {
  id: string;
  label: string;
  box: Box;
}

export interface DiagramEdge {
  from: string;
  to: string;
  dashed?: boolean;
}

export interface DiagramDefinition {
  id: string;
  nodes: DiagramNode[];
  edges: DiagramEdge[];
}

export interface PageDefinition {
  number: PageNumber;
  width: number;
  height: number;
  nodes: TextNode[];
  diagrams: DiagramDefinition[];
  icons: IconDefinition[];
  raster: string;
}

export interface ExportOptions {
  width: number;
  height?: number;
  format: 'png' | 'svg' | 'pdf';
  page: PageNumber | 'all';
  mode: 'fidelity' | 'vector';
  outDir: string;
}
```

## Why each field exists

| Field | Why |
|---|---|
| `id` | Gives every label a stable name. Corrections and discussions refer to ids. |
| `text` | The literal string, exactly as printed. |
| `box` | Position and dimensions in native source pixels. |
| `size` | Approximate font size in those same pixels. |
| `align` | Where the text is anchored inside its box. |
| `fill` | Colour, as a CSS hex string. |
| `family` | Which of three font stacks to use. |
| `tracking` | Letter spacing, used for spaced-out headings. |
| `italic`, `weight` | Style flags. |
| `rotate` | Degrees for vertical or diagonal labels. |
| `raster` | Path to the source image for fidelity mode. |
| `diagrams` | Holds node/edge structures for trees and wheels. |

## Coordinate discipline

All positions use the native image coordinate space. In the worked example that is 2625 × 3375, with the origin at the top-left.

Benefits:

- One number system for text, icons and shapes.
- The SVG `viewBox` is simply `0 0 2625 3375`.
- Export at 1024 px for proofing and at 7680 px for delivery uses the same data.
- Crop boxes for icons are comparable to text boxes.

Do not normalise to 0–1. Floating-point percentages are harder to debug and make icon crops awkward.

## Grouping strategy

Do not use one flat array with no organisation. Give each node an id prefix by region:

```
apex-*, t5-*, t4-*, t3-*, t2-*, t1-*, q-*, p2-*
```

In the worked example this made it possible to find every quotation (`q-*`), every Tier 2 label (`t2-*`), and every page-2 block (`p2-*`) instantly.

## Paragraph text versus label text

Long essay paragraphs need a different treatment from short labels. Two options:

1. Store the whole paragraph in one `text` string with `\n` breaks and let the renderer wrap it.
2. Store each line as its own node.

The worked example used option 1 for page 2, with boxes sized to hold each section. The renderer's `wrap()` function then produced `<tspan>` lines.

If exact line breaks matter for fidelity, use option 1 with fidelity mode; do not expect vector mode to match line-for-line.

## Icons in the data model

Icons are stored in a separate JSON manifest, not in TypeScript, so the extraction script and the renderer can both read it:

```json
{
  "id": "apex-eye",
  "page": 1,
  "box": [1205, 85, 155, 180],
  "label": "all-seeing eye sunburst"
}
```

The box is `[left, top, width, height]` in native pixels. The extraction script uses it to crop; the renderer uses it to place.

## Adding a new label

1. Find an unused id following the region prefix scheme.
2. Copy the literal string.
3. Give it a box in native pixels.
4. Choose size, family, fill and alignment.
5. Render at 1024 px and check it visually.
6. Adjust once, then stop.

## The data-model checklist

- [ ] Every inventory string appears exactly once as a node.
- [ ] All boxes are in native source pixels.
- [ ] Ids are unique and region-prefixed.
- [ ] Multi-line strings use `\n`, not a fake space.
- [ ] Quotes preserve punctuation.
- [ ] The icon manifest covers every emblem you intend to rebuild.

Continue to [05 — Step 4: Icons and Assets](05-STEP-4-ICONS-AND-ASSETS.md).

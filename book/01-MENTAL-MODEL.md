# 01 — The Mental Model

## Three layers, three jobs

| Layer | Name | Question it answers | Artefact |
|---|---|---|---|
| 1 | Source truth | What is actually in the file? | Extracted native image(s) |
| 2 | Data model | What does the content mean and where does it sit? | Typed text nodes, icon definitions, geometry definitions |
| 3 | Render and export | How do we present it at the requested size? | SVG, PNG, PDF |

Never let a layer skip ahead. If you start designing layer 3 before layer 1 is audited, you will design for a document you do not understand.

## Layer 1 in detail

A PDF is a container. It can contain:

- vector paths (lines, curves, filled shapes);
- font programs and glyph placements (live text);
- raster images (flat pictures);
- annotations, metadata, and form fields.

A document made in a word processor usually has live text. A document made by scanning a poster, or by exporting a design app to "flatten" the page, has only a raster image.

Your first job is to find out which case you have. Do not assume. A PDF that looks like a poster is very often one giant image.

The decisive test is the operator list: if the page contains a single `paintImageXObject` operator and nothing else of substance, you have an image-only page.

## Layer 2 in detail

Once you have the image, you must decide what is *data*. For an infographic, data means:

- every literal string;
- the box where it sits;
- its size, colour, alignment and rotation;
- every icon, with a name and a crop box;
- every structural shape, such as a pyramid step or a circular diagram.

Store all of this in one coordinate space — the native pixel space of the extracted image. Do not store positions in percentages, points, or screen pixels. Native pixels are unambiguous and survive every later resize.

A typical type:

```ts
interface TextNode {
  id: string;
  text: string;
  box: { x: number; y: number; w: number; h: number };
  size: number;
  align?: 'start' | 'middle' | 'end';
  fill?: string;
  family?: 'display' | 'body' | 'mono';
  tracking?: number;
  italic?: boolean;
  weight?: number;
  rotate?: number;
}
```

An id is essential. It lets you find, correct and discuss one label without ambiguity.

## Layer 3 in detail

Layer 3 has two modes.

### Fidelity mode

The original raster is the artwork. You upscale it and package it. Layout, typography and colour are exactly the source's. This mode is honest and simple. It is the right answer when the request is "identical".

### Vector mode

You rebuild the document as SVG: polygons for shapes, `<text>` with `<tspan>` for text, embedded SVGs for icons. The output is editable and infinitely scalable. But it is a reconstruction — your font is not the original font, your line breaks may differ, and your geometry is an approximation unless you measured it precisely.

## The trade-off table

| Question | Fidelity | Vector |
|---|---|---|
| Looks like the original? | Exactly | Approximately |
| Editable text? | No | Yes |
| Scales without blur? | No, it is a raster | Yes |
| Needs transcription? | No | Yes |
| Needs icon tracing? | No | Yes |
| Best for archiving? | Yes | No |
| Best for redesign? | No | Yes |

## The workflow diagram

```mermaid
flowchart TD
    A[Receive document] --> B{Audit: image-only?}
    B -->|yes| C[Extract embedded image]
    B -->|no| D[Extract text + vector paths directly]
    C --> E[Tile with overlap and read every region]
    E --> F[Build typed data model]
    C --> G[Grid overlay -> icon crop boxes]
    G --> H[Otsu mask -> potrace -> svgo]
    H --> I[SVG icon library]
    F --> J[SVG renderer]
    I --> J
    J --> K[Vector output via resvg]
    C --> L[8K upscale via sharp]
    L --> M[Fidelity output via pdf-lib]
    K --> N[Verify]
    M --> N
```

## The three rules that prevent disaster

**Rule 1 — No invented text.** If you cannot read a label, leave a marker and go back with a higher-resolution crop. Never guess a word to make a sentence look complete.

**Rule 2 — No invented detail.** Upscaling does not create information. Report the native resolution.

**Rule 3 — No mode confusion.** When you show a result, say which mode produced it.

Continue to [02 — Step 1: Acquire and Audit](02-STEP-1-ACQUIRE-AND-AUDIT.md).

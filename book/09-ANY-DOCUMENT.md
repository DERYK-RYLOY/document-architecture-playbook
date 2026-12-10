# 09 — Any Document

The pipeline is not tied to posters. Here is how to adapt it.

## Document-type patterns

| Document type | What changes | What stays |
|---|---|---|
| **Book / scanned pages** | One `PageDefinition` per page; chapter metadata in the data model | Extraction, tiling, text nodes, export |
| **Poster / infographic** | Heavy icon pipeline; geometry is diagrams and bands | Native-coordinate text nodes, two modes |
| **Form / invoice** | Field structure matters more than prose; preserve boxes precisely | Typed boxes, export |
| **Certificate** | Decorative borders as SVG patterns; names as data | Vector mode useful for personalisation |
| **Comic / graphic novel** | Panel cropping becomes a separate step; speech balloons are text nodes | Tiling, icon layer |
| **Manual** | Heading hierarchy, numbered steps, tables | Paragraph nodes, PDF export |
| **Slide deck** | One page per slide; 16:9 dimensions | Full pipeline |
| **Handwritten notes** | OCR needs a different tool; treat recognition as uncertain | Source extraction, honesty markers |

## Adaptation checklist

For any new document, answer these before writing code:

1. What is the native image size?
2. Is there a text layer?
3. How many pages?
4. What is the reading order?
5. Are there decorative elements that must become SVGs?
6. Is the goal fidelity, vector, or both?
7. What is the delivery format and size?

## When the source is not a PDF

- **JPEG / PNG scan:** skip step 1's PDF parsing; start from the image file directly. Set the native width and height from the image metadata.
- **Photograph of a page:** deskew and perspective-correct first. Native coordinates then refer to the corrected image.
- **Web page:** save as PDF or capture a full-page screenshot, then treat it as an image-only document.
- **Vector PDF:** skip reading-by-eye. Extract live text and paths with pdfjs, then build the data model from the parsed content.

## Language and script issues

| Problem | Approach |
|---|---|
| CJK or RTL text | The simple `wrap()` function is not adequate; use a proper shaping library or store pre-broken lines. |
| Missing fonts | Embed licensed font files, or accept substitution in vector mode. |
| Ligatures | Store the literal characters; let the renderer handle shaping. |
| Vertical text | Use `rotate` on the box, as the worked example did for the vertical website label. |

## Scaling the project

For a multi-page document:

- one data file per page, or one file with a `pages` array;
- one icon manifest with a `page` field;
- one export run that iterates pages;
- a shared geometry module if pages repeat structures.

For a large document, generate the text inventory as a CSV first, review it, then convert to TypeScript. It is faster to correct a spreadsheet than a code file.

## Reusing the skill without rewriting it

Keep these files stable across projects:

```
code/types.ts
code/svg.ts
code/render.ts
code/extract-assets.ts
code/export.ts
code/index.ts
```

Only the page data and the icon manifest change. That is the point of the architecture: the machinery is generic, the content is data.

Continue to [10 — Quality Gates](10-QUALITY-GATES.md).

# 10 — Quality Gates

A gate is a check you run before moving on. If a gate fails, stop and fix it.

## Gate 1 — After audit

- `tsc --noEmit` passes.
- Page count and image dimensions recorded.
- No assumptions about text layer left untested.

## Gate 2 — After reading

- Every tile from both grids has been read.
- Dense regions re-cropped at higher resolution.
- Text inventory exists as a plain list before the data model.
- No unmarked guesses.

## Gate 3 — After data model

- Every inventory string appears exactly once.
- All ids unique and prefixed by region.
- All boxes in native source pixels.
- Multi-line strings use `\n`.

## Gate 4 — After icons

- Contact sheet generated and visually inspected.
- No icon with an empty path (a trace around 250–320 bytes is usually an empty result).
- Failed traces replaced with hand-authored SVGs.
- Renderer prefers vector versions where available.

## Gate 5 — After vector proof

Render at 1024 px and inspect:

- no text overflowing its box;
- no missing labels;
- pyramid/tier geometry reads as a stack;
- icons in the right places;
- both pages present.

In the worked example, the first proof at 1024 px showed page-2 text far too small. Body font size was raised from 13.5 to 26 in native pixels, and a dark plaque was added behind the white title. That is exactly what a proof is for.

## Gate 6 — After export

- Output dimensions match the request.
- Mode is identified in the report.
- PDF page order correct.
- File sizes plausible: vector files much smaller than fidelity files.
- One page visually reopened and checked.

## Gate 7 — Honesty

Before delivery, state plainly:

- the native resolution of the source;
- that 8K is an upscale if it is;
- which outputs are fidelity and which are vector;
- that vector mode uses substitute fonts unless originals were embedded;
- any label that remains unreadable.

## Common fail signals

| Signal | Likely cause | Fix |
|---|---|---|
| SVG icon renders as a solid block | `background: undefined` in potrace | pass literal `'transparent'` |
| Icon SVG is ~300 bytes | empty trace | check mask polarity |
| `sharp` extract seems ignored | extracting from a Buffer incorrectly | read raw pixels manually or re-read from file |
| Text invisible | fill matches background, or missing glyphs | check colour and font availability |
| Text clipped | box too small for wrap | widen box or reduce size |
| PDF pages blank | PNG buffers empty | check export loop |

Continue to [11 — Troubleshooting](11-TROUBLESHOOTING.md).

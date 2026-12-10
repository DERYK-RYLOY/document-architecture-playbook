# The Document Architecture Playbook

*A professional book on rebuilding, restoring, redesigning, and exporting any image-based document — written from a real, completed 8K reconstruction.*

<div align="center">

[![Support this work — MTN MoMo 256780344722](https://img.shields.io/badge/%F0%9F%92%9B_Support_this_work-MTN_MoMo_256780344722-FFCC00?style=for-the-badge&labelColor=1a1a1a)](SUPPORT.md)
[![Star this repository](https://img.shields.io/badge/%E2%AD%90_Star-this_repository-181717?style=for-the-badge&logo=github&logoColor=white)](https://github.com/DERYK-RYLOY/document-architecture-playbook/stargazers)

</div>

## What this book is

This is a working manual. It teaches you a complete pipeline for taking a document that exists only as a flat image — an image-only PDF, a scan, a poster, a page of a book — and turning it into a structured, typed, editable project that can be exported at any size, including 8K.

It is not theory. Every chapter comes from a job that was actually done: rebuilding a two-page, image-only PDF called *World Hierarchy Letter 3.15.23.pdf* into a TypeScript project with 8K PNG and PDF outputs, typed text data, and an SVG icon library.

## Who it is for

- A developer who has never touched a PDF and needs to start today.
- An AI agent that has been handed a document and asked to "recreate it perfectly".
- A designer who wants to restore or redesign an old document without losing its content.
- Anyone who needs to understand why "just upscale it" is not the whole answer.

## The central idea

Every document reconstruction has three layers. Keep them separate and the job becomes manageable:

```mermaid
graph LR
    A["LAYER 1<br/>SOURCE TRUTH<br/>embedded image, native pixels"] --> B["LAYER 2<br/>DATA MODEL<br/>typed text + icons + geometry"]
    B --> C["LAYER 3<br/>RENDER + EXPORT<br/>SVG, PNG, PDF at any size"]
```

Layer 1 is what the file actually contains. Layer 2 is what you decide the content *means* and where it sits. Layer 3 is how you present it. Most failures come from mixing these layers.

## The two honest modes

Every reconstruction has two possible outputs, and you must never confuse them:

| Mode | What it is | When to use it |
|---|---|---|
| **Fidelity** | The original raster, upscaled with a good filter. Exact layout and artwork. | When the request is "100% identical". |
| **Vector** | Live text and geometry rebuilt from typed data. Fully editable. | When the request is "rebuild it so I can edit it". |

An 8K upscale of a 2625 × 3375 source has more pixels but no new information. Say that out loud to whoever asked. It is not a limitation of your skill; it is a property of the source.

## Table of contents

| # | Chapter |
|---|---|
| 00 | [Introduction](book/00-INTRODUCTION.md) |
| 01 | [The Mental Model](book/01-MENTAL-MODEL.md) |
| 02 | [Step 1 — Acquire and Audit](book/02-STEP-1-ACQUIRE-AND-AUDIT.md) |
| 03 | [Step 2 — Tile and Read](book/03-STEP-2-TILE-AND-READ.md) |
| 04 | [Step 3 — The Data Model](book/04-STEP-3-DATA-MODEL.md) |
| 05 | [Step 4 — Icons and Assets](book/05-STEP-4-ICONS-AND-ASSETS.md) |
| 06 | [Step 5 — The Renderer](book/06-STEP-5-RENDERER.md) |
| 07 | [Step 6 — Export](book/07-STEP-6-EXPORT.md) |
| 08 | [Restore and Redesign](book/08-STEP-7-RESTORE-AND-REDESIGN.md) |
| 09 | [Any Document](book/09-ANY-DOCUMENT.md) |
| 10 | [Quality Gates](book/10-QUALITY-GATES.md) |
| 11 | [Troubleshooting](book/11-TROUBLESHOOTING.md) |
| 12 | [Appendix: Commands](book/12-APPENDIX-COMMANDS.md) |

## Code in this repository

The `code/` folder holds the actual TypeScript files used in the reconstruction:

- `types.ts` — the data model
- `svg.ts` — SVG primitives and text wrapping
- `render.ts` — page composition, fidelity and vector modes
- `extract-assets.ts` — PDF image extraction, 8K masters, Otsu/potrace icon pipeline
- `export.ts` — resvg + sharp + pdf-lib export
- `index.ts` — CLI

The `templates/` folder holds `package.json`, `tsconfig.json`, and an example `icons.json`.

## License

MIT — see [LICENSE](LICENSE).

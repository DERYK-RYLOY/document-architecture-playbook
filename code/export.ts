/**
 * 8K export pipeline.
 * - fidelity: source raster upscaled with Lanczos3, then packaged as PNG/SVG/PDF.
 * - vector:   typed geometry + text + SVG icons rendered by resvg at any size.
 */
import fs from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';
import { Resvg } from '@resvg/resvg-js';
import { PDFDocument } from 'pdf-lib';
import type { ExportOptions } from '../types';
import { page1 } from '../data/page1';
import { page2 } from '../data/page2';
import { render } from '../core/render';

const PAGES = { 1: page1, 2: page2 };

async function renderPng(page: typeof page1, opts: ExportOptions): Promise<Buffer> {
  if (opts.mode === 'fidelity') {
    const source = path.resolve(process.cwd(), `assets/out/page-${page.number}-8k.png`);
    const bytes = await fs.readFile(source);
    if (opts.width === page.width) return bytes;
    return sharp(bytes).resize({ width: opts.width, kernel: 'lanczos3' }).png().toBuffer();
  }
  const svg = render(page, 'vector');
  const resvg = new Resvg(svg, {
    fitTo: { mode: 'width', value: opts.width },
    font: { loadSystemFonts: true, defaultFontFamily: 'Arial' },
    imageRendering: 1,
    shapeRendering: 2,
    textRendering: 1,
  });
  return Buffer.from(resvg.render().asPng());
}

async function writePdf(buffers: Buffer[], target: string): Promise<void> {
  const pdf = await PDFDocument.create();
  for (const png of buffers) {
    const image = await pdf.embedPng(png);
    const p = pdf.addPage([image.width, image.height]);
    p.drawImage(image, { x: 0, y: 0, width: image.width, height: image.height });
  }
  await fs.writeFile(target, await pdf.save({ useObjectStreams: true }));
}

export async function runExport(opts: ExportOptions): Promise<string[]> {
  await fs.mkdir(opts.outDir, { recursive: true });
  const numbers = opts.page === 'all' ? [1, 2] as const : [opts.page] as const;
  const written: string[] = [];
  const pngs: Buffer[] = [];

  for (const n of numbers) {
    const page = PAGES[n];
    const height = opts.height ?? Math.round((page.height / page.width) * opts.width);
    const png = await renderPng(page, { ...opts, height });
    pngs.push(png);

    if (opts.format === 'png' || opts.format === 'pdf') {
      const file = path.join(opts.outDir, `world-hierarchy-page-${n}-${opts.width}px.png`);
      await fs.writeFile(file, png);
      written.push(file);
      console.log(`PNG  ${n}: ${file} (${opts.width}x${height})`);
    }
    if (opts.format === 'svg') {
      const file = path.join(opts.outDir, `world-hierarchy-page-${n}-${opts.mode}.svg`);
      await fs.writeFile(file, render(page, opts.mode));
      written.push(file);
      console.log(`SVG  ${n}: ${file}`);
    }
  }

  if (opts.format === 'pdf') {
    const file = path.join(opts.outDir, `world-hierarchy-${opts.width}px.pdf`);
    await writePdf(pngs, file);
    written.push(file);
    console.log(`PDF     : ${file}`);
  }
  return written;
}

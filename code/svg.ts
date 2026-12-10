import type { TextNode } from '../types';

export const esc = (s: string): string => s
  .replace(/&/g, '&amp;')
  .replace(/</g, '&lt;')
  .replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;')
  .replace(/'/g, '&apos;');

const FAMILIES: Record<string, string> = {
  display: "'Arial Narrow','Helvetica Neue',Arial,sans-serif",
  body: "Georgia,'Times New Roman',serif",
  mono: "'Courier New',monospace",
};

/** Approximate character width used only for wrapping; not a layout engine. */
function charWidth(size: number, family: string): number {
  return size * (family === 'body' ? 0.48 : 0.56);
}

function wrap(text: string, maxWidth: number, size: number, family: string): string[] {
  const out: string[] = [];
  const limit = Math.max(8, Math.floor(maxWidth / charWidth(size, family)));
  for (const paragraph of text.split('\n')) {
    const words = paragraph.split(/\s+/);
    let line = '';
    for (const word of words) {
      const candidate = line ? `${line} ${word}` : word;
      if (candidate.length > limit && line) {
        out.push(line);
        line = word;
      } else {
        line = candidate;
      }
    }
    out.push(line);
  }
  return out;
}

export function textNode(node: TextNode): string {
  const { x, y, w, h } = node.box;
  const family = FAMILIES[node.family ?? 'body'];
  const align = node.align ?? 'start';
  const anchor = align === 'middle' ? 'middle' : align === 'end' ? 'end' : 'start';
  const anchorX = anchor === 'middle' ? x + w / 2 : anchor === 'end' ? x + w : x;
  const lines = wrap(node.text, w, node.size, node.family ?? 'body');
  const lineHeight = node.size * 1.16;
  const totalHeight = lines.length * lineHeight;
  const startY = y + h / 2 - totalHeight / 2 + node.size * 0.86;
  const tspans = lines.map((line, i) =>
    `<tspan x="${anchorX.toFixed(2)}" y="${(startY + i * lineHeight).toFixed(2)}">${esc(line)}</tspan>`
  ).join('');
  const transform = node.rotate
    ? ` transform="rotate(${node.rotate} ${(x + w / 2).toFixed(2)} ${(y + h / 2).toFixed(2)})"`
    : '';
  return `<text font-family="${family}" font-size="${node.size}" fill="${node.fill ?? '#111111'}"`
    + ` font-style="${node.italic ? 'italic' : 'normal'}" font-weight="${node.weight ?? 400}"`
    + ` letter-spacing="${node.tracking ?? 0}" text-anchor="${anchor}"${transform}>${tspans}</text>`;
}

export const svgDoc = (width: number, height: number, body: string): string =>
  `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" `
  + `width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">${body}</svg>`;

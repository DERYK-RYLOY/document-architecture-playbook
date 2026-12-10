import fs from 'node:fs';
import path from 'node:path';
import type { PageDefinition } from '../types';
import { esc, svgDoc, textNode } from './svg';

const ROW = 2625;

interface ManifestIcon { id: string; page: 1 | 2; box: [number, number, number, number]; label: string }

function iconManifest(): ManifestIcon[] {
  const file = path.join(process.cwd(), 'src', 'data', 'icons.json');
  return (JSON.parse(fs.readFileSync(file, 'utf8')) as { icons: ManifestIcon[] }).icons;
}

/** Trapezoid used for every step of the pyramid. */
function tier(x: number, y: number, w: number, h: number, inset: number, fill: string, stroke = '#2a1a12'): string {
  const points = [
    `${x},${y}`, `${x + w},${y}`,
    `${x + w - inset},${y + h}`, `${x + inset},${y + h}`,
  ].join(' ');
  return `<polygon points="${points}" fill="${fill}" stroke="${stroke}" stroke-width="2"/>`;
}

function page1Geometry(): string {
  let g = '';
  g += `<defs>
    <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#101820"/><stop offset="0.30" stop-color="#5b3a2e"/>
      <stop offset="0.55" stop-color="#c25a1e"/><stop offset="0.78" stop-color="#e0903a"/>
      <stop offset="1" stop-color="#8a3c18"/>
    </linearGradient>
    <linearGradient id="gold" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#d8b25a"/><stop offset="0.5" stop-color="#f0d98a"/>
      <stop offset="1" stop-color="#a87c2c"/>
    </linearGradient>
    <pattern id="check" width="120" height="120" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
      <rect width="120" height="120" fill="#151515"/><rect width="60" height="60" fill="#e8e8e8"/>
      <rect x="60" y="60" width="60" height="60" fill="#e8e8e8"/>
    </pattern>
  </defs>`;
  g += `<rect width="${ROW}" height="3375" fill="url(#sky)"/>`;
  g += `<path d="M0 0 H2625 V1180 H0 Z" fill="url(#check)" opacity="0.85"/>`;
  // pyramid steps, top to bottom
  const steps: Array<[number, number, number, number, number, string]> = [
    [1180, 235, 280, 110, 30, '#f2f6f4'],
    [1120, 345, 400, 180, 40, '#7fd6d2'],
    [1000, 525, 640, 300, 55, '#d3a94a'],
    [860, 825, 920, 480, 70, '#c99636'],
    [700, 1305, 1240, 690, 95, '#b68432'],
    [560, 1995, 1520, 640, 120, '#d9b48b'],
    [420, 2635, 1800, 720, 140, '#b3541e'],
  ];
  for (const [x, y, w, h, inset, fill] of steps) g += tier(x, y, w, h, inset, fill);
  return g;
}

function page2Geometry(): string {
  const rays: string[] = [];
  for (let i = 0; i < 36; i++) {
    const a = (i * Math.PI * 2) / 36;
    const x1 = 1312 + Math.cos(a) * 180;
    const y1 = 1740 + Math.sin(a) * 180;
    const x2 = 1312 + Math.cos(a) * 2600;
    const y2 = 1740 + Math.sin(a) * 2600;
    rays.push(`<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="#bdbdbd" stroke-width="2" opacity="0.45"/>`);
  }
  return `<defs><pattern id="frame" width="18" height="18" patternUnits="userSpaceOnUse">
    <rect width="18" height="18" fill="#f2f2f2"/><rect width="9" height="9" fill="#181818"/>
    <rect x="9" y="9" width="9" height="9" fill="#181818"/></pattern></defs>
    <rect width="2625" height="3375" fill="#e6e6e6"/>${rays.join('')}
    <rect x="95" y="95" width="2435" height="3185" fill="none" stroke="url(#frame)" stroke-width="16"/>
    <path d="M880 240 L1730 240 L1670 350 L940 350 Z" fill="#101010" stroke="#e8e8e8" stroke-width="4"/>`;
}

function iconLayer(page: PageDefinition): string {
  const icons = iconManifest().filter((i) => i.page === page.number);
  return icons.map((icon) => {
    const [x, y, w, h] = icon.box;
    const vectorNames: Record<string, string> = {
      'star-of-david': 'star-of-david',
      'cross-pattee': 'cross-pattee',
      'fleur-de-lis': 'fleur-de-lis',
      'yin-yang': 'yin-yang',
      'dice': 'dice',
      'chess-knight': 'chess-knight',
      'masonic-compass': 'compass-square',
    };
    const vector = vectorNames[icon.id];
    const vectorFile = path.join(process.cwd(), 'assets', 'icons', 'vector', `${vector}.svg`);
    const tracedFile = path.join(process.cwd(), 'assets', 'icons', `${icon.id}.svg`);
    const file = vector && fs.existsSync(vectorFile) ? vectorFile : tracedFile;
    if (!fs.existsSync(file)) return '';
    const b64 = fs.readFileSync(file).toString('base64');
    return `<image x="${x}" y="${y}" width="${w}" height="${h}" `
      + `href="data:image/svg+xml;base64,${b64}" preserveAspectRatio="xMidYMid meet"/>`;
  }).join('');
}

/** Full vector reconstruction: every literal string, all geometry, all icons. */
export function renderVector(page: PageDefinition): string {
  const geometry = page.number === 1 ? page1Geometry() : page2Geometry();
  const body = geometry + page.nodes.map(textNode).join('') + iconLayer(page);
  return svgDoc(page.width, page.height, body);
}

/** Fidelity master: the original page raster referenced from a minimal SVG. */
export function renderFidelity(page: PageDefinition): string {
  const abs = path.resolve(process.cwd(), page.raster);
  const href = `data:image/png;base64,${fs.readFileSync(abs).toString('base64')}`;
  return svgDoc(page.width, page.height,
    `<image x="0" y="0" width="${page.width}" height="${page.height}" href="${href}"/>`);
}

export const render = (page: PageDefinition, mode: 'fidelity' | 'vector'): string =>
  mode === 'fidelity' ? renderFidelity(page) : renderVector(page);

export { esc };

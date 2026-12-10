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

export interface PyramidDefinition {
  tiers: TierDefinition[];
  apex: TextNode[];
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

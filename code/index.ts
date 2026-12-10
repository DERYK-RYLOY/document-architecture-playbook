import path from 'node:path';
import type { ExportOptions } from './types';
import { runExport } from './tools/export';

function arg(name: string, fallback: string): string {
  const flag = `--${name}`;
  const i = process.argv.indexOf(flag);
  return i >= 0 && process.argv[i + 1] ? process.argv[i + 1] : fallback;
}

const options: ExportOptions = {
  width: Number(arg('width', '7680')),
  height: arg('height', '') ? Number(arg('height', '')) : undefined,
  format: arg('format', 'png') as ExportOptions['format'],
  page: (arg('page', 'all') === '1' ? 1 : arg('page', 'all') === '2' ? 2 : 'all'),
  mode: arg('mode', 'fidelity') as ExportOptions['mode'],
  outDir: path.resolve(process.cwd(), arg('out', 'assets/out')),
};

const command = process.argv[2] ?? 'export';

if (command === 'export') {
  await runExport(options);
} else {
  console.log('commands: export');
  console.log('flags: --width 7680 --height <n> --format png|svg|pdf --page all|1|2 --mode fidelity|vector --out <dir>');
}

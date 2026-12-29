import { build } from 'esbuild';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const rendererDir = fileURLToPath(new URL('../', import.meta.url));

export async function buildBrowser(): Promise<void> {
  await build({
    absWorkingDir: rendererDir,
    entryPoints: {
      map: 'src/browser/map-entry.ts',
      'figure-metadata': 'src/browser/figure-metadata-entry.ts',
      'editor/editor': 'editor/main.ts',
    },
    outdir: 'static',
    bundle: true,
    format: 'iife',
    platform: 'browser',
    target: ['es2022'],
    loader: {
      '.css': 'css',
    },
    logLevel: 'info',
  });
}

const entryPath = process.argv[1] ? resolve(process.argv[1]) : undefined;
if (entryPath === fileURLToPath(import.meta.url)) {
  await buildBrowser();
}

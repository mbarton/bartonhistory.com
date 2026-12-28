import { existsSync, mkdtempSync, readdirSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { buildSite } from '../src/render/site-build.js';

const rootDir = fileURLToPath(new URL('../../', import.meta.url));

function countFiles(directory: string): number {
  let count = 0;
  for (const entry of readdirSync(directory, { withFileTypes: true })) {
    const path = join(directory, entry.name);
    if (entry.isDirectory()) {
      count += countFiles(path);
    } else if (entry.isFile()) {
      count += 1;
    }
  }
  return count;
}

describe('full corpus build', () => {
  it('renders every source page and copies every asset', () => {
    const temporaryDir = mkdtempSync(join(tmpdir(), 'barton-corpus-'));
    try {
      const outputDir = join(temporaryDir, 'dist');
      const report = buildSite({
        rootDir,
        outputDir,
        reportPath: join(temporaryDir, 'render-report.json'),
      });
      const sourceNames = readdirSync(join(rootDir, 'markdown'))
        .filter((name) => name.endsWith('.md'))
        .sort();
      expect(report.pages.map((page) => page.source)).toEqual(sourceNames);
      expect(report.assets).toBe(countFiles(join(rootDir, 'files')));
      for (const page of report.pages) {
        expect(existsSync(join(outputDir, page.output))).toBe(true);
      }
      expect(report.diagnostics.filter((diagnostic) => diagnostic.category === 'missing-media')).toHaveLength(0);
      expect(report.staticAssets).toBe(countFiles(join(rootDir, 'renderer', 'static')));
      expect(readFileSync(join(outputDir, 'static/matcha.css'), 'utf8')).toContain('matcha.css — 3.0.1');
      expect(existsSync(join(outputDir, 'static/matcha.LICENSE'))).toBe(true);
      expect(readFileSync(join(outputDir, 'static/site.css'), 'utf8')).toContain('@media (max-width: 40rem)');
      expect(existsSync(join(outputDir, 'static/figure-metadata.js'))).toBe(true);
      expect(existsSync(join(outputDir, 'static/leaflet.js'))).toBe(true);
      expect(existsSync(join(outputDir, 'static/leaflet.css'))).toBe(true);
      expect(existsSync(join(outputDir, 'static/leaflet.LICENSE'))).toBe(true);
      expect(existsSync(join(outputDir, 'static/map.js'))).toBe(true);
      expect(existsSync(join(outputDir, 'static/images/marker-icon.png'))).toBe(true);
      const home = readFileSync(join(outputDir, 'index.html'), 'utf8');
      expect(home).toContain('href="Living%20connections.html"');
      expect(home).toContain('class="map-placeholder"');
      expect(home).toContain('Maps require JavaScript');
      expect(home).toContain('data-src="files/geo-json/');
      const imagePage = readFileSync(join(outputDir, 'Baptismal water from the Jordan.html'), 'utf8');
      expect(imagePage).toContain('src="files/Baptismal%20water%20from%20the%20Jordan%20with%20case.JPG"');
      expect(imagePage).not.toContain('<strong>Licence:</strong>');
      expect(imagePage).not.toContain('data-metadata-toggle');
    } finally {
      rmSync(temporaryDir, { recursive: true, force: true });
    }
  }, 120_000);
});

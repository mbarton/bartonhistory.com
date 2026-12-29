import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { buildSite } from '../src/render/site-build.js';

function write(root: string, relative: string, content: string): void {
  const path = join(root, relative);
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, content);
}

describe('static site build', () => {
  it('writes pages, copies assets, adds legacy aliases, and keeps the report private', () => {
    const root = mkdtempSync(join(tmpdir(), 'barton-renderer-'));
    try {
      write(root, 'markdown/index.md', `---
title: home
type: page
---

# Welcome

[Child](Child.md#Children) [Missing](Missing.md) [Absent](Child.md#Absent)

![Image](../files/image.jpg)
`);
      write(root, 'markdown/Child.md', `---
title: Child
type: page
---

# Children
`);
      write(root, 'Child.html', '<h1 id="toc0"><a name="Children"></a>Children</h1>');
      write(root, 'files/image.jpg', 'image bytes');
      write(root, 'renderer/static/site.css', 'body { color: black; }');
      write(root, 'renderer/static/figure-metadata.js', 'document.querySelectorAll("[data-metadata-toggle]");');
      write(root, 'renderer/static/map.js', 'map bytes');
      write(root, 'renderer/static/editor/editor.js', 'editor bytes');
      write(root, 'renderer/static/editor/editor.css', 'editor styles');

      const outputDir = join(root, 'dist');
      const reportPath = join(root, 'render-report.json');
      const report = buildSite({ rootDir: root, outputDir, reportPath });

      expect(report.pages).toHaveLength(2);
      expect(report.assets).toBe(1);
      expect(report.staticAssets).toBe(5);
      expect(existsSync(join(outputDir, 'index.html'))).toBe(true);
      expect(existsSync(join(outputDir, 'Child.html'))).toBe(true);
      expect(existsSync(join(outputDir, 'editor.html'))).toBe(true);
      expect(readFileSync(join(outputDir, 'editor.html'), 'utf8')).toContain('static/editor/editor.js');
      expect(readFileSync(join(outputDir, 'static/editor/editor.js'), 'utf8')).toBe('editor bytes');
      expect(readFileSync(join(outputDir, 'static/editor/editor.css'), 'utf8')).toBe('editor styles');
      expect(readFileSync(join(outputDir, 'files/image.jpg'), 'utf8')).toBe('image bytes');
      expect(readFileSync(join(outputDir, 'static/site.css'), 'utf8')).toBe('body { color: black; }');
      expect(readFileSync(join(outputDir, 'static/figure-metadata.js'), 'utf8')).toContain('data-metadata-toggle');
      expect(readFileSync(join(outputDir, 'static/map.js'), 'utf8')).toBe('map bytes');
      expect(readFileSync(join(outputDir, 'Child.html'), 'utf8')).toContain('id="Children"');
      expect(readFileSync(join(outputDir, 'Child.html'), 'utf8')).toContain('name="Children"');
      expect(readFileSync(join(outputDir, 'index.html'), 'utf8')).toContain('href="Child.html#Children"');
      expect(readFileSync(join(outputDir, 'index.html'), 'utf8')).toContain('class="red-link"');
      expect(report.diagnostics).toEqual(expect.arrayContaining([
        expect.objectContaining({ category: 'missing-page', target: 'Missing.md' }),
        expect.objectContaining({ category: 'unresolved-fragment', fragment: 'Absent' }),
      ]));
      expect(report.diagnostics.filter((diagnostic) => diagnostic.category === 'missing-media')).toHaveLength(0);
      expect(existsSync(reportPath)).toBe(true);
      expect(existsSync(join(outputDir, 'render-report.json'))).toBe(false);
    } finally {
      rmSync(root, { recursive: true, force: true });
    }
  });

  it('rejects case-insensitive output collisions', () => {
    const root = mkdtempSync(join(tmpdir(), 'barton-renderer-'));
    try {
      write(root, 'markdown/A.md', '---\ntitle: A\ntype: page\n---\nA');
      write(root, 'markdown/a.md', '---\ntitle: a\ntype: page\n---\na');
      mkdirSync(join(root, 'files'), { recursive: true });
      expect(() => buildSite({ rootDir: root, outputDir: join(root, 'dist'), reportPath: join(root, 'report.json') }))
        .toThrow(/Output collision/);
    } finally {
      rmSync(root, { recursive: true, force: true });
    }
  });
});

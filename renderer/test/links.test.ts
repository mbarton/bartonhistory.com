import { describe, expect, it } from 'vitest';
import { diagnoseUnresolvedFragments } from '../src/render/links.js';
import { inspectRenderedPage } from '../src/render/link-inspection.js';
import { renderMarkdown } from '../src/render/markdown.js';
import type { RenderContext, RenderDiagnostic } from '../src/render/types.js';

function makeContext(pages: string[], assets: string[] = []): { context: RenderContext; diagnostics: RenderDiagnostic[] } {
  const diagnostics: RenderDiagnostic[] = [];
  const context: RenderContext = {
    sourceName: 'Source.md',
    corpus: { pages: new Set(pages), assets: new Set(assets) },
    diagnostics,
  };
  return { context, diagnostics };
}

describe('corpus links and assets', () => {
  it('rewrites page URLs while preserving encoding, queries, and fragments', () => {
    const { context, diagnostics } = makeContext(['Existing page.md', 'Unicode café.md']);
    const html = renderMarkdown([
      '[Existing](Existing%20page.md?view=full#Part)',
      '[Unicode](Unicode%20caf%C3%A9.md)',
      '[Legacy casing](existing%20page.md)',
      '[HTML](Existing%20page.html)',
    ].join('\n'), context);
    expect(html).toContain('href="Existing%20page.html?view=full#Part"');
    expect(html).toContain('href="Unicode%20caf%C3%A9.html"');
    expect(html.match(/Existing%20page\.html/g)).toHaveLength(3);
    expect(html).not.toContain('red-link');
    expect(diagnostics).toHaveLength(0);
  });

  it('marks missing pages red and records diagnostics', () => {
    const { context, diagnostics } = makeContext(['Existing page.md']);
    const html = renderMarkdown('[Missing](Missing%20page.md#Part)', context);
    expect(html).toContain('href="Missing%20page.html#Part"');
    expect(html).toContain('class="red-link"');
    expect(diagnostics).toEqual([
      expect.objectContaining({ category: 'missing-page', target: 'Missing page.md' }),
    ]);
  });

  it('rewrites local media paths and reports missing assets', () => {
    const { context, diagnostics } = makeContext([], ['image.jpg', 'other.jpg']);
    const html = renderMarkdown([
      '![one](../files/image.jpg)',
      '![two](files/other.jpg)',
      '![three](/files/missing.jpg)',
    ].join('\n'), context);
    expect(html).toContain('src="files/image.jpg"');
    expect(html).toContain('src="files/other.jpg"');
    expect(html).toContain('src="files/missing.jpg"');
    expect(diagnostics).toEqual([
      expect.objectContaining({ category: 'missing-media', target: 'missing.jpg' }),
    ]);
  });

  it('leaves external links alone and removes unsafe URLs and paths', () => {
    const { context, diagnostics } = makeContext([]);
    const html = renderMarkdown([
      '[external](https://example.com/a.md)',
      '[mail](mailto:a@example.com)',
      '<a href="javascript:alert(1)">bad</a>',
      '<img src="../../files/secret.jpg">',
    ].join('\n'), context);
    expect(html).toContain('href="https://example.com/a.md"');
    expect(html).toContain('href="mailto:a@example.com"');
    expect(html).not.toContain('javascript:');
    expect(html).not.toContain('../../files');
    expect(diagnostics.filter((diagnostic) => diagnostic.category === 'unsafe-url')).toHaveLength(2);
  });

  it('reports unresolved fragments against rendered IDs', () => {
    const pages = new Set(['Source.md', 'Target.md']);
    const { context } = makeContext(['Source.md', 'Target.md']);
    const source = renderMarkdown('# Local\n\n[ok](Target.md#target) [bad](Target.md#missing) [#local](#local)', context);
    const target = renderMarkdown('# Target');
    const diagnostics = diagnoseUnresolvedFragments([
      inspectRenderedPage(source, 'Source.md', pages),
      inspectRenderedPage(target, 'Target.md', pages),
    ]);
    expect(diagnostics).toEqual([
      expect.objectContaining({ category: 'unresolved-fragment', target: 'Target.md', fragment: 'missing' }),
    ]);
  });

  it('preserves heading IDs that DOMPurify considers DOM-clobbering names', () => {
    expect(renderMarkdown('# Children')).toContain('<h1 id="children">Children</h1>');
  });
});

import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { editorSchema, parseMarkdown, serializeMarkdown } from '../editor/markdown.js';
import { splitEditorSource } from '../editor/frontmatter.js';

const fixture = readFileSync(new URL('./fixtures/representative.md', import.meta.url), 'utf8');

describe('editor Markdown adapter', () => {
  it('round-trips the representative site fixture', () => {
    const source = splitEditorSource(fixture).body;
    const output = serializeMarkdown(parseMarkdown(source));
    expect(output).toContain('| Name | Value |');
    expect(output).toContain('first line\\\nsecond line');
    expect(output).toContain('<u>underlined</u>');
    expect(output).toContain('<sup>sup</sup>');
    expect(output).toContain('<sub>sub</sub>');
    expect(output).toContain('{source="https://example.com/photo?a=1&b=2" license="TODO" credit="A & B"}');
    expect(output).toContain(':::location lat=54.893450 lon=-2.937414');
    expect(output).toContain(':::geojson src="../files/geo-json/map.geojson"');
    expect(output).toContain('<a name="Legacy"></a>');
    expect(serializeMarkdown(parseMarkdown(output))).toBe(output);
  });

  it('uses normal ProseMirror nodes and marks for standard Markdown', () => {
    const document = parseMarkdown('# Title\n\n**bold** and *emphasis* and ~~gone~~\n\n- one\n- two');
    expect(document.firstChild?.type).toBe(editorSchema.nodes.heading);
    expect(document.textContent).toContain('Title');
    expect(document.textContent).toContain('bold');
    const output = serializeMarkdown(document);
    expect(output).toContain('# Title');
    expect(output).toContain('**bold**');
    expect(output).toContain('*emphasis*');
    expect(output).toContain('~~gone~~');
    expect(output).toContain('* one');
  });

  it('preserves raw figure blocks and unsupported HTML', () => {
    const source = [
      ':::figure credit="A"',
      '',
      '![image](image.jpg)',
      '',
      'Caption.',
      ':::',
      '',
      '<div class="raw">',
      'raw HTML',
      '</div>',
    ].join('\n');
    const output = serializeMarkdown(parseMarkdown(source));
    expect(output).toContain(':::figure credit="A"');
    expect(output).toContain('Caption.');
    expect(output).toContain('<div class="raw">');
    expect(output).toContain('</div>');
  });

  it('creates an editable empty document for empty input', () => {
    const document = parseMarkdown('');
    expect(document.childCount).toBe(1);
    expect(document.firstChild?.type).toBe(editorSchema.nodes.paragraph);
  });
});

describe('editor source splitting', () => {
  it('preserves front matter and returns the body separately', () => {
    const parsed = splitEditorSource('---\ntitle: "A page"\ntype: page\n---\n\n# Body\n');
    expect(parsed.title).toBe('A page');
    expect(parsed.frontMatter).toBe('---\ntitle: "A page"\ntype: page\n---\n');
    expect(parsed.body).toBe('\n# Body\n');
  });

  it('leaves source without front matter untouched', () => {
    expect(splitEditorSource('# Body')).toEqual({ frontMatter: '', body: '# Body', title: '' });
  });
});

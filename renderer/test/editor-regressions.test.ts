import { describe, expect, it } from 'vitest';
import { parseMarkdown, serializeMarkdown } from '../editor/markdown.js';
import { preserveFigureDirectives, renderMapDirectives } from '../src/render/directives.js';
import { renderMarkdown } from '../src/render/markdown.js';
import { normalizeLinkDestinations } from '../src/render/markdown-links.js';

describe('editor regression coverage', () => {
  it('does not rewrite image-like syntax in code, tables, or raw HTML', () => {
    const sources = [
      '`![x](x.jpg){credit="A"}`',
      '```\n![x](x.jpg){credit="A"}\n```',
      '| A | B |\n| --- | --- |\n| ![x](x.jpg){credit="A"} | x |',
      '<div data-x="![x](x.jpg){credit="A"}">x</div>',
    ];
    for (const source of sources) {
      const output = serializeMarkdown(parseMarkdown(source));
      expect(output).toContain('![x](x.jpg){credit="A"}');
      expect(output).not.toContain('BARTONHISTORY_IMAGE_');
    }
  });

  it('does not confuse literal metadata tokens with generated tokens', () => {
    const source = 'BARTONHISTORY_IMAGE_0_TOKEN\n\n![x](x.jpg){credit="A"}';
    const output = serializeMarkdown(parseMarkdown(source));
    expect(output).toContain('BARTONHISTORY_IMAGE_0_TOKEN\n\n![x](x.jpg){credit="A"}');
  });

  it('normalizes literal-space link destinations before lexing', () => {
    expect(serializeMarkdown(parseMarkdown('[x](Foo.md#A B)'))).toBe('[x](Foo.md#A%20B)');
  });

  it('preserves empty links and ordered-list zero and fills empty blockquotes', () => {
    expect(serializeMarkdown(parseMarkdown('[](https://e.test)'))).toBe('[](https://e.test)');
    expect(serializeMarkdown(parseMarkdown('0. item'))).toContain('0. item');
    expect(() => serializeMarkdown(parseMarkdown('>'))).not.toThrow();
  });

  it('keeps fenced code unchanged during link and map normalization', () => {
    const source = '```md\n:::location lat=1 lon=2\n[x](Foo.md#A B)\n```\n\n:::location lat=1 lon=2\n\n[x](Foo.md#A B)';
    const normalized = normalizeLinkDestinations(source);
    expect(normalized).toContain('[x](Foo.md#A B)\n```');
    expect(normalized).toContain('[x](Foo.md#A%20B)');
    const transformed = renderMapDirectives(source);
    expect(transformed).toContain('```md\n:::location lat=1 lon=2');
    expect(transformed.match(/class="map-placeholder"/g)).toHaveLength(1);
  });

  it('handles triple-backtick code spans without hiding later links', () => {
    const source = '```code```\n\n[x](Foo.md#A B)';
    const normalized = normalizeLinkDestinations(source);
    expect(normalized).toContain('```code```');
    expect(normalized).toContain('[x](Foo.md#A%20B)');
  });

  it('keeps metadata-like code out of the shared renderer token map', () => {
    const html = renderMarkdown('`![x](x.jpg){credit="A"}`');
    expect(html).toContain('![x](x.jpg)');
    expect(html).not.toContain('BARTONHISTORY_IMAGE_');
  });

  it('still renders image metadata inside tables', () => {
    const html = renderMarkdown('| A |\n| --- |\n| ![x](x.jpg){credit="A"} |');
    expect(html).toContain('<figure class="image-with-metadata">');
    expect(html).toContain('Credit:</strong> A');
    const codeHtml = renderMarkdown('| A |\n| --- |\n| `![x](x.jpg){credit="A"}` |');
    expect(codeHtml).not.toContain('BARTONHISTORY_IMAGE_');
  });

  it('reserves literal tokens across nested figure rendering', () => {
    const html = renderMarkdown([
      ':::figure',
      '',
      'BARTONHISTORY_IMAGE_0_TOKEN',
      '',
      ':::',
      '',
      '![outside](outside.jpg){credit="Outside"}',
    ].join('\n'));
    expect(html).toContain('BARTONHISTORY_IMAGE_0_TOKEN');
    expect(html).toContain('Credit:</strong> Outside');
  });

  it('normalizes CRLF before protecting code and rendering', () => {
    const source = '```\r\n![x](x.jpg){credit="A"}\r\n```\r\n';
    const output = serializeMarkdown(parseMarkdown(source));
    expect(output).toContain('![x](x.jpg){credit="A"}');
    expect(output).not.toContain('BARTONHISTORY_IMAGE_');
    expect(renderMarkdown(source)).not.toContain('BARTONHISTORY_IMAGE_');
    expect(renderMapDirectives('```\r\n:::location lat=1 lon=2\r\n```\r\n')).toContain(':::location');
  });

  it('does not transform directives inside multiline code spans', () => {
    const source = '`start\n:::location lat=1 lon=2\n:::figure\nend`';
    expect(renderMapDirectives(source)).toBe(source);
    expect(preserveFigureDirectives(source).figures.size).toBe(0);
    expect(serializeMarkdown(parseMarkdown(source))).toContain(':::location lat=1 lon=2');
  });

  it('protects link titles without blocking linked-image metadata', () => {
    const title = '[x](https://e.test "![a](b){credit=\'A\'}")';
    expect(serializeMarkdown(parseMarkdown(title))).toBe(title);
    expect(renderMarkdown(title)).not.toContain('BARTONHISTORY_IMAGE_');
    const linked = '[![a](img.jpg){credit="A"}](https://e.test)';
    expect(serializeMarkdown(parseMarkdown(linked))).toContain('{credit="A"}');
    expect(renderMarkdown(linked)).toContain('Credit:</strong> A');
  });
});

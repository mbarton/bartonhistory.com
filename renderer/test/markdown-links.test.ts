import { describe, expect, it } from 'vitest';
import { normalizeLinkDestinations } from '../src/render/markdown-links.js';
import { renderMarkdown } from '../src/render/markdown.js';

describe('Markdown link destination normalization', () => {
  it('renders links with literal spaces in their fragments', () => {
    const source = '[William Roscoe](Famous%20connections.md#William Roscoe)';
    expect(normalizeLinkDestinations(source)).toBe('[William Roscoe](Famous%20connections.md#William%20Roscoe)');
    expect(renderMarkdown(source)).toContain(
      '<a href="Famous%20connections.html#William%20Roscoe">William Roscoe</a>',
    );
  });

  it('preserves optional titles and existing encoding', () => {
    expect(normalizeLinkDestinations('[x](Foo.md#A B "A title")')).toBe('[x](Foo.md#A%20B "A title")');
    expect(normalizeLinkDestinations('[x](Foo%20Bar.md#Already%20Encoded)')).toBe('[x](Foo%20Bar.md#Already%20Encoded)');
    expect(normalizeLinkDestinations('![alt](../files/image.jpg "A title")')).toBe('![alt](../files/image.jpg "A title")');
  });

  it('does not rewrite code spans or fenced code blocks', () => {
    const source = '`[x](Foo.md#A B)`\n\n```md\n[x](Foo.md#A B)\n```\n\n[x](Foo.md#A B)';
    const normalized = normalizeLinkDestinations(source);
    expect(normalized).toContain('`[x](Foo.md#A B)`');
    expect(normalized).toContain('```md\n[x](Foo.md#A B)\n```');
    expect(normalized).toContain('[x](Foo.md#A%20B)');
  });
});

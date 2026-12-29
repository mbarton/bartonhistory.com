import { JSDOM } from 'jsdom';
import { describe, expect, it } from 'vitest';
import { updatePreview } from '../editor/preview.js';
import { renderMarkdown } from '../src/render/markdown.js';

describe('editor preview', () => {
  it('matches the Node renderer and sanitizes unsafe HTML', () => {
    const dom = new JSDOM('<article id="preview"></article>');
    const root = dom.window.document.getElementById('preview') as HTMLElement;
    const markdown = '# Hello\n\n[Page](Page.md)\n\n<u>underlined</u>\n\n<script>alert(1)</script>';
    const error = updatePreview(root, markdown, dom.window.document);
    expect(error).toBeUndefined();
    expect(root.innerHTML).toBe(renderMarkdown(markdown));
    expect(root.innerHTML).not.toContain('<script');
    dom.window.close();
  });

  it('keeps the previous preview when rendering fails', () => {
    const dom = new JSDOM('<article id="preview"><p>Previous</p></article>');
    const root = dom.window.document.getElementById('preview') as HTMLElement;
    const previous = root.innerHTML;
    const error = updatePreview(root, [
      ':::figure',
      '',
      '![one](one.jpg){credit="A"}',
      '![two](two.jpg){credit="B"}',
      ':::',
    ].join('\n'), dom.window.document);
    expect(error).toBeInstanceOf(Error);
    expect(root.innerHTML).toBe(previous);
    dom.window.close();
  });
});

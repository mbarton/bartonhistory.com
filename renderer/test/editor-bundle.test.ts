import { readFileSync } from 'node:fs';
import { JSDOM } from 'jsdom';
import { describe, expect, it } from 'vitest';
import { renderEditorTemplate } from '../src/render/editor-template.js';

describe('generated editor bundle', () => {
  it('initializes the editor and renders the sample preview', () => {
    const dom = new JSDOM(renderEditorTemplate(), {
      runScripts: 'outside-only',
      url: 'https://example.test/renderer/dist/editor.html',
    });
    try {
      const script = readFileSync(new URL('../static/editor/editor.js', import.meta.url), 'utf8');
      dom.window.eval(script);
      expect(dom.window.document.querySelector('#editor-surface .ProseMirror')).not.toBeNull();
      expect(dom.window.document.querySelector('#editor-preview h1')?.textContent).toBe('Welcome to the editor');
      expect(dom.window.document.querySelector('#editor-error')?.hasAttribute('hidden')).toBe(true);
    } finally {
      dom.window.close();
    }
  });
});

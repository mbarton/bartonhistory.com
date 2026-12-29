import { JSDOM } from 'jsdom';
import { renderMarkdownWithDocument } from './markdown-core.js';
import type { RenderContext } from './types.js';

export function renderMarkdown(markdown: string, context?: RenderContext): string {
  const dom = new JSDOM('<!doctype html><html><body></body></html>');
  try {
    return renderMarkdownWithDocument(markdown, dom.window.document, context);
  } finally {
    dom.window.close();
  }
}

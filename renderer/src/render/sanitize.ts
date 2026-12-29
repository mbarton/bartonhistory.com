import { JSDOM } from 'jsdom';
import { sanitizeHtmlWithDocument } from './sanitize-core.js';

export function sanitizeHtml(html: string): string {
  const dom = new JSDOM('');
  try {
    return sanitizeHtmlWithDocument(html, dom.window.document);
  } finally {
    dom.window.close();
  }
}

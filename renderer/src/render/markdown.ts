import GithubSlugger from 'github-slugger';
import { JSDOM } from 'jsdom';
import { marked } from 'marked';
import { renderMapDirectives } from './directives.js';
import { applyImageMetadata, preserveImageMetadata } from './image-metadata.js';
import { sanitizeHtml } from './sanitize.js';

export function renderMarkdown(markdown: string): string {
  const withDirectives = renderMapDirectives(markdown);
  const preserved = preserveImageMetadata(withDirectives);
  const rendered = marked.parse(preserved.markdown, { gfm: true, async: false }) as string;
  const dom = new JSDOM(`<!doctype html><html><body>${rendered}</body></html>`);
  const { document } = dom.window;

  applyImageMetadata(document, preserved);

  const slugger = new GithubSlugger();
  for (const heading of Array.from(document.querySelectorAll('h1, h2, h3, h4, h5, h6'))) {
    if (!heading.id) {
      heading.id = slugger.slug(heading.textContent?.trim() ?? '');
    }
  }

  for (const anchor of Array.from(document.querySelectorAll('a[name], a[id]'))) {
    const id = anchor.getAttribute('id');
    const name = anchor.getAttribute('name');
    if (!id && name) {
      anchor.setAttribute('id', name);
    } else if (id && !name) {
      anchor.setAttribute('name', id);
    }
  }

  for (const anchor of Array.from(document.querySelectorAll('a[target="_blank"]'))) {
    const href = anchor.getAttribute('href') ?? '';
    if (/^https?:\/\//i.test(href)) {
      anchor.setAttribute('rel', 'noopener noreferrer');
    }
  }

  return sanitizeHtml(document.body.innerHTML);
}

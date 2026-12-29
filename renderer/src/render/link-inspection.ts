import { JSDOM } from 'jsdom';
import { internalPageReference } from './links.js';
import type { InternalReference, PageInspection } from './types.js';

export function inspectRenderedPage(html: string, sourceName: string, pages: ReadonlySet<string>): PageInspection {
  const dom = new JSDOM(`<body>${html}</body>`);
  const { document } = dom.window;
  const ids = new Set<string>();
  for (const element of Array.from(document.querySelectorAll('[id]'))) {
    const id = element.getAttribute('id');
    if (id) {
      ids.add(id);
    }
  }
  for (const anchor of Array.from(document.querySelectorAll('a[name]'))) {
    const name = anchor.getAttribute('name');
    if (name) {
      ids.add(name);
    }
  }
  const headings = Array.from(document.querySelectorAll('h1, h2, h3, h4, h5, h6')).map((heading) => ({
    id: heading.id,
    text: heading.textContent?.trim() ?? '',
  }));
  const references: InternalReference[] = [];
  for (const anchor of Array.from(document.querySelectorAll('a[href]'))) {
    const href = anchor.getAttribute('href');
    if (href === null) {
      continue;
    }
    const reference = internalPageReference(href, sourceName, pages);
    if (reference) {
      references.push(reference);
    }
  }
  const inspection = { name: sourceName, ids, headings, references };
  dom.window.close();
  return inspection;
}

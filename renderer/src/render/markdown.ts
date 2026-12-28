import GithubSlugger from 'github-slugger';
import { JSDOM } from 'jsdom';
import { marked } from 'marked';
import { addLegacyAliases } from './anchors.js';
import { renderFigureDirectives, renderMapDirectives, preserveFigureDirectives } from './directives.js';
import { applyImageMetadata, ensureMetadataDisclosureIds, preserveImageMetadata } from './image-metadata.js';
import { transformUrls } from './links.js';
import { normalizeLinkDestinations } from './markdown-links.js';
import { sanitizeHtml } from './sanitize.js';
import type { RenderContext } from './types.js';

interface AnchorAttributes {
  id: string | null;
  name: string | null;
}

function restoreSanitizedAttributes(document: Document, headingIds: readonly string[], anchors: readonly AnchorAttributes[]): void {
  const headings = Array.from(document.querySelectorAll('h1, h2, h3, h4, h5, h6'));
  if (headings.length === headingIds.length) {
    headings.forEach((heading, index) => {
      const id = headingIds[index];
      if (id) {
        heading.id = id;
      }
    });
  }

  const sanitizedAnchors = Array.from(document.querySelectorAll('a'));
  if (sanitizedAnchors.length === anchors.length) {
    sanitizedAnchors.forEach((anchor, index) => {
      const original = anchors[index];
      if (!original) {
        return;
      }
      if (original.id && !anchor.hasAttribute('id')) {
        anchor.setAttribute('id', original.id);
      }
      if (original.name && !anchor.hasAttribute('name')) {
        anchor.setAttribute('name', original.name);
      }
    });
  }
}

export function renderMarkdown(markdown: string, context?: RenderContext): string {
  const withDirectives = renderMapDirectives(normalizeLinkDestinations(markdown));
  const figures = preserveFigureDirectives(withDirectives);
  const preserved = preserveImageMetadata(figures.markdown);
  const rendered = marked.parse(preserved.markdown, { gfm: true, async: false }) as string;
  const dom = new JSDOM(`<!doctype html><html><body>${rendered}</body></html>`);
  const { document } = dom.window;

  renderFigureDirectives(document, figures);
  applyImageMetadata(document, preserved);

  const slugger = new GithubSlugger();
  const headingIds: string[] = [];
  for (const heading of Array.from(document.querySelectorAll('h1, h2, h3, h4, h5, h6'))) {
    if (!heading.id) {
      heading.id = slugger.slug(heading.textContent?.trim() ?? '');
    }
    headingIds.push(heading.id);
  }

  ensureMetadataDisclosureIds(document);

  for (const anchor of Array.from(document.querySelectorAll('a[name], a[id]'))) {
    const id = anchor.getAttribute('id');
    const name = anchor.getAttribute('name');
    if (!id && name) {
      anchor.setAttribute('id', name);
    } else if (id && !name) {
      anchor.setAttribute('name', id);
    }
  }

  transformUrls(document, context);

  const anchors = Array.from(document.querySelectorAll('a')).map((anchor): AnchorAttributes => ({
    id: anchor.getAttribute('id'),
    name: anchor.getAttribute('name'),
  }));
  const sanitized = sanitizeHtml(document.body.innerHTML);
  dom.window.close();
  const sanitizedDom = new JSDOM(`<!doctype html><html><body>${sanitized}</body></html>`);
  try {
    const sanitizedDocument = sanitizedDom.window.document;
    restoreSanitizedAttributes(sanitizedDocument, headingIds, anchors);
    addLegacyAliases(sanitizedDocument, context?.aliases);

    for (const anchor of Array.from(sanitizedDocument.querySelectorAll('a[target="_blank"]'))) {
      const href = anchor.getAttribute('href') ?? '';
      if (/^https?:\/\//i.test(href)) {
        anchor.setAttribute('rel', 'noopener noreferrer');
      }
    }

    return sanitizedDocument.body.innerHTML;
  } finally {
    sanitizedDom.window.close();
  }
}

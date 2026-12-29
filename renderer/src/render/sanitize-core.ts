import createDOMPurify from 'dompurify';

const ALLOWED_TAGS = [
  'a', 'abbr', 'b', 'blockquote', 'br', 'button', 'caption', 'code', 'dd', 'del', 'div', 'dl',
  'dt', 'em', 'figcaption', 'figure', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'hr', 'i',
  'img', 'li', 'ol', 'p', 'pre', 's', 'span', 'strong', 'sub', 'sup', 'table', 'tbody',
  'td', 'tfoot', 'th', 'thead', 'tr', 'u', 'ul',
];

const ALLOWED_ATTR = [
  'align', 'alt', 'aria-controls', 'aria-expanded', 'aria-label', 'aria-hidden', 'checked',
  'class', 'colspan', 'disabled', 'hidden', 'height', 'href', 'id', 'loading', 'name', 'rel',
  'rowspan', 'scope', 'src', 'start', 'target', 'title', 'type', 'value', 'width',
];

export function sanitizeHtmlWithDocument(html: string, document: Document): string {
  const window = document.defaultView;
  if (!window) {
    throw new Error('Sanitization requires a document with a window');
  }
  const purify = createDOMPurify(window);
  return purify.sanitize(html, {
    ALLOWED_TAGS,
    ALLOWED_ATTR,
    ALLOW_DATA_ATTR: true,
  }) as string;
}

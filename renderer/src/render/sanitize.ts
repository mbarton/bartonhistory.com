import createDOMPurify from 'dompurify';
import { JSDOM } from 'jsdom';

const ALLOWED_TAGS = [
  'a', 'abbr', 'b', 'blockquote', 'br', 'caption', 'code', 'dd', 'del', 'div', 'dl',
  'dt', 'em', 'figcaption', 'figure', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'hr', 'i',
  'img', 'li', 'ol', 'p', 'pre', 's', 'span', 'strong', 'sub', 'sup', 'table', 'tbody',
  'td', 'tfoot', 'th', 'thead', 'tr', 'u', 'ul',
];

const ALLOWED_ATTR = [
  'align', 'alt', 'checked', 'class', 'colspan', 'disabled', 'height', 'href', 'id',
  'loading', 'name', 'rel', 'rowspan', 'scope', 'src', 'start', 'target', 'title', 'type',
  'value', 'width',
];

export function sanitizeHtml(html: string): string {
  const { window } = new JSDOM('');
  const purify = createDOMPurify(window);
  try {
    return purify.sanitize(html, {
      ALLOWED_TAGS,
      ALLOWED_ATTR,
      ALLOW_DATA_ATTR: true,
    }) as string;
  } finally {
    window.close();
  }
}

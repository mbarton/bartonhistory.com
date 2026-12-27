import { escapeHtml, parseAttributes } from './html.js';

const DIRECTIVE_PATTERN = /^:::(location|geojson)(?:[ \t]+(.*?))?[ \t]*\r?$/gm;

export function renderMapDirectives(markdown: string): string {
  return markdown.replace(
    DIRECTIVE_PATTERN,
    (match: string, directive: string, attributeText: string | undefined) => {
      try {
        const attributes = parseAttributes(attributeText ?? '');
        const dataAttributes = Object.entries(attributes)
          .filter(([key]) => key !== 'directive')
          .map(([key, value]) => ` data-${escapeHtml(key)}="${escapeHtml(value)}"`)
          .join('');
        return `<div class="map-placeholder" data-directive="${directive}"${dataAttributes}>\n`
          + '<span class="map-placeholder-text">Map coming soon</span>\n</div>';
      } catch {
        return match;
      }
    },
  );
}

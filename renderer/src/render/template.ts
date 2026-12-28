import { parseFrontMatter } from './frontmatter.js';
import { escapeHtml } from './html.js';
import { renderMarkdown } from './markdown.js';
import type { PageFrontMatter, RenderPageOptions } from './types.js';

interface TemplateInput extends PageFrontMatter {
  body: string;
  isHome: boolean;
}

function lifeDates(data: PageFrontMatter): string {
  if (data.type !== 'person') {
    return '';
  }
  if (data.birth_year !== undefined && data.death_year !== undefined) {
    return `<p class="life-dates">${data.birth_year}–${data.death_year}</p>`;
  }
  if (data.birth_year !== undefined) {
    return `<p class="life-dates">b. ${data.birth_year}</p>`;
  }
  if (data.death_year !== undefined) {
    return `<p class="life-dates">d. ${data.death_year}</p>`;
  }
  return '';
}

export function renderTemplate(data: TemplateInput): string {
  const documentTitle = data.isHome ? 'Barton History' : `${data.title} | Barton History`;
  const pageClass = `page page-${data.type}`;
  const heading = data.isHome ? '' : `<h1>${escapeHtml(data.title)}</h1>`;
  const dates = lifeDates(data);

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${escapeHtml(documentTitle)}</title>
  <link rel="stylesheet" href="static/matcha.css">
  <link rel="stylesheet" href="static/leaflet.css">
  <link rel="stylesheet" href="static/site.css">
</head>
<body class="${escapeHtml(pageClass)}" data-page-type="${escapeHtml(data.type)}">
  <header class="site-header">
    <a class="site-title" href="index.html">Barton History</a>
    <nav class="site-nav" aria-label="Main navigation">
      <a href="index.html">Home</a>
      <a href="Living%20connections.html">Living connections</a>
      <a href="Places.html">Places</a>
    </nav>
  </header>
  <main>
    <article class="page-content">
      ${heading}
      ${dates}
      ${data.body}
    </article>
  </main>
  <footer class="site-footer"><p>Barton History</p></footer>
  <script src="static/figure-metadata.js" defer></script>
  <script src="static/leaflet.js" defer></script>
  <script src="static/map.js" defer></script>
</body>
</html>
`;
}

export function renderPage(source: string, options: RenderPageOptions = {}): string {
  const parsed = parseFrontMatter(source, options.sourceName ?? options.context?.sourceName);
  const body = renderMarkdown(parsed.content, options.context);
  return renderTemplate({
    ...parsed.data,
    body,
    isHome: options.isHome ?? false,
  });
}

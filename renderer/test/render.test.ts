import { readFileSync } from 'node:fs';
import { JSDOM } from 'jsdom';
import { describe, expect, it } from 'vitest';
import { renderMarkdown } from '../src/render/markdown.js';
import { renderPage } from '../src/render/template.js';

const fixture = readFileSync(new URL('./fixtures/representative.md', import.meta.url), 'utf8');

describe('Markdown rendering', () => {
  it('renders GFM, hard breaks, raw formatting, and deterministic heading IDs', () => {
    const html = renderPage(fixture);
    expect(html).toContain('<table>');
    expect(html).toContain('<br>');
    expect(html).toContain('<u>underlined</u>');
    expect(html).toContain('<sup>sup</sup>');
    expect(html).toContain('<sub>sub</sub>');
    expect(html).toContain('<h1 id="hello-world">Hello, world!</h1>');
    expect(html).toContain('id="Legacy"');
    expect(html).toContain('name="Legacy"');
  });

  it('renders image metadata in any order with safe source links', () => {
    const html = renderPage(fixture);
    expect(html).toContain('<figure class="image-with-metadata">');
    expect(html).toContain('<figcaption class="image-metadata ');
    expect(html).toContain('<strong>Credit:</strong> A &amp; B');
    expect(html).toContain('<strong>Licence:</strong> Not yet recorded');
    expect(html).toContain('href="https://example.com/photo?a=1&amp;b=2"');
    expect(html).toContain('rel="noopener noreferrer"');
    expect(html).not.toContain('{source=');
  });

  it('supports every metadata subset, whitespace, and linked images', () => {
    const html = renderMarkdown([
      '![one](one.jpg){credit="C"}',
      '',
      '![two](two.jpg) {license="L"}',
      '',
      '![three](three.jpg){source="https://example.com/three"}',
      '',
      '![four](four.jpg){license="L" credit="C" source="https://example.com/four"}',
      '',
      '[![linked](linked.jpg){credit="Linked"}](https://example.com)',
      '',
      '![plain](plain.jpg)',
    ].join('\n'));
    expect(html.match(/<figure class="image-with-metadata">/g)).toHaveLength(5);
    expect(html.match(/<figcaption class="image-metadata /g)).toHaveLength(5);
    expect(html).toContain('<strong>Credit:</strong> C');
    expect(html).toContain('<strong>Licence:</strong> L');
    expect(html).toContain('<strong>Credit:</strong> Linked');
    expect(html).toContain('<img src="plain.jpg" alt="plain">');
    expect(html).not.toContain('<a href="https://example.com"><figure');
    expect(html.match(/href="https:\/\/example.com"/g)).toHaveLength(1);
    expect(html).not.toContain('BARTONHISTORY_IMAGE_');
  });

  it('renders figure directives with shared images and Markdown caption paragraphs', () => {
    const html = renderMarkdown([
      ':::figure credit="A & B" license="CC0" source="https://example.com/source"',
      '',
      '![first](first.jpg)',
      '[![second](second.jpg)](https://example.com/second)',
      '',
      'First **caption** paragraph.',
      '',
      'Second caption paragraph.',
      ':::',
    ].join('\n'));

    expect(html.match(/<figure class="image-with-metadata"/g)).toHaveLength(1);
    expect(html.match(/<img /g)).toHaveLength(2);
    expect(html).toContain('<a href="https://example.com/second"><img src="second.jpg" alt="second"></a>');
    expect(html).toContain('First <strong>caption</strong> paragraph.');
    expect(html).toContain('Second caption paragraph.');
    expect(html).toContain('<strong>Credit:</strong> A &amp; B');
    expect(html).toContain('<strong>Licence:</strong> CC0');
    expect(html).toContain('href="https://example.com/source"');
    expect(html).toContain('aria-controls="image-metadata-1"');
    expect(html).toContain('id="image-metadata-1"');
    expect(html).toContain('hidden=""');
    expect(html).not.toContain('BARTONHISTORY_');
    expect(html).not.toContain(':::figure');
  });

  it('keeps captions without disclosure noise for unknown metadata', () => {
    const html = renderMarkdown([
      ':::figure license="TODO"',
      '',
      '![captioned](captioned.jpg)',
      '',
      'Caption remains visible.',
      ':::',
      '',
      ':::figure license="unknown"',
      '',
      '![uncaptioned](uncaptioned.jpg)',
      ':::',
    ].join('\n'));

    expect(html.match(/<figure class="image-with-metadata"/g)).toHaveLength(2);
    expect(html.match(/<figcaption /g)).toHaveLength(1);
    expect(html).toContain('Caption remains visible.');
    expect(html).not.toContain('data-metadata-toggle');
    expect(html).not.toContain('<strong>Licence:</strong>');
  });

  it('preserves formatted and inline images outside the caption', () => {
    const html = renderMarkdown([
      ':::figure',
      '',
      '*![formatted](formatted.jpg)*',
      ':::',
      '',
      ':::figure',
      '',
      '![inline](inline.jpg) Inline caption.',
      ':::',
      '',
      ':::figure',
      '',
      '[![linked](linked.jpg) Linked caption](https://example.com)',
      ':::',
    ].join('\n'));
    const dom = new JSDOM(`<body>${html}</body>`);
    const figures = dom.window.document.querySelectorAll('figure');

    expect(figures).toHaveLength(3);
    for (const figure of figures) {
      expect(figure.querySelector('img')).not.toBeNull();
      expect(figure.querySelector('figcaption img')).toBeNull();
    }
    expect(figures[0]?.querySelector('em img')).not.toBeNull();
    expect(figures[1]?.querySelector('figcaption')?.textContent).toContain('Inline caption.');
    expect(figures[2]?.querySelector('a[href="https://example.com"] img')).not.toBeNull();
    expect(figures[2]?.querySelector('figcaption')?.textContent).toContain('Linked caption');
    dom.window.close();
  });

  it('keeps disclosure IDs distinct from heading IDs', () => {
    const html = renderMarkdown([
      '# Image metadata 1',
      '',
      ':::figure credit="A"',
      '',
      '![image](image.jpg)',
      '',
      'Caption.',
      ':::',
    ].join('\n'));
    const dom = new JSDOM(`<body>${html}</body>`);
    const document = dom.window.document;
    const ids = Array.from(document.querySelectorAll('[id]')).map((element) => element.id);
    const button = document.querySelector('[data-metadata-toggle]');
    const controls = button?.getAttribute('aria-controls');

    expect(new Set(ids).size).toBe(ids.length);
    expect(document.querySelector('h1')?.id).toBe('image-metadata-1');
    expect(controls).toBeTruthy();
    expect(document.getElementById(controls ?? '')?.classList.contains('image-metadata-details')).toBe(true);
    dom.window.close();
  });

  it('does not confuse literal tokens or inline code fences with directives', () => {
    const html = renderMarkdown([
      'BARTONHISTORY_FIGURE_0_TOKEN',
      '',
      '```code```',
      '',
      ':::figure',
      '',
      '![image](image.jpg)',
      '',
      'Caption.',
      ':::',
    ].join('\n'));

    expect(html).toContain('BARTONHISTORY_FIGURE_0_TOKEN');
    expect(html.match(/<figure class="image-with-metadata"/g)).toHaveLength(1);
    expect(html).not.toContain(':::figure');
  });

  it('rejects conflicting inline metadata on shared figures', () => {
    expect(() => renderMarkdown([
      ':::figure',
      '',
      '![one](one.jpg){credit="A"}',
      '![two](two.jpg){credit="B"}',
      '',
      'Caption.',
      ':::',
    ].join('\n'))).toThrow(/Multiple images in a figure/);
  });

  it('renders map directives as placeholders with stored data attributes', () => {
    const html = renderPage(fixture);
    expect(html).toContain('class="map-placeholder"');
    expect(html).toContain('data-directive="location"');
    expect(html).toContain('data-lat="54.893450"');
    expect(html).toContain('data-lon="-2.937414"');
    expect(html).toContain('data-directive="geojson"');
    expect(html).toContain('data-src="files/geo-json/map.geojson"');
    expect(html).toContain('data-pin="Pin &amp; name"');
    expect(html.match(/Maps require JavaScript/g)).toHaveLength(2);
    expect(html).toContain('static/leaflet.css');
    expect(html).toContain('static/leaflet.js');
    expect(html).toContain('static/map.js');
    expect(html).not.toContain(':::location');
    expect(html).not.toContain(':::geojson');
  });

  it('uses the semantic shell, life dates, and a distinct home heading', () => {
    const person = renderPage(fixture);
    expect(person).toContain('<header class="site-header">');
    expect(person).toContain('<nav class="site-nav" aria-label="Main navigation">');
    expect(person).toContain('<main>');
    expect(person).toContain('<article class="page-content">');
    expect(person).toContain('<footer class="site-footer">');
    expect(person).toContain('class="site-title"');
    expect(person).toContain('href="Living%20connections.html"');
    expect(person.indexOf('static/matcha.css')).toBeLessThan(person.indexOf('static/site.css'));
    expect(person).toContain('<h1>Representative page</h1>');
    expect(person).toContain('<p class="life-dates">1861–1932</p>');
    expect(person).toContain('href="static/matcha.css"');
    expect(person).toContain('href="static/site.css"');
    expect(person).toContain('<script src="static/figure-metadata.js" defer></script>');

    const home = renderPage('---\ntitle: home\ntype: page\n---\n\n# Welcome!', { isHome: true });
    expect(home).toContain('<title>Barton History</title>');
    expect(home).not.toContain('<h1>home</h1>');
    expect(home).toContain('<h1 id="welcome">Welcome!</h1>');
  });

  it('escapes front matter used by the template', () => {
    const html = renderPage('---\ntitle: "<script>alert(1)</script>"\ntype: page\n---\n\nBody');
    expect(html).not.toContain('<script>alert(1)</script>');
    expect(html).toContain('&lt;script&gt;alert(1)&lt;/script&gt;');
  });
});

import { readFileSync } from 'node:fs';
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
    expect(html).toContain('<figcaption class="image-metadata">');
    expect(html).toContain('Credit: A &amp; B');
    expect(html).toContain('License: TODO');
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
    expect(html.match(/<figcaption class="image-metadata">/g)).toHaveLength(5);
    expect(html).toContain('Credit: C');
    expect(html).toContain('License: L');
    expect(html).toContain('Credit: Linked');
    expect(html).toContain('<img src="plain.jpg" alt="plain">');
    expect(html).not.toContain('<a href="https://example.com"><figure');
    expect(html.match(/href="https:\/\/example.com"/g)).toHaveLength(1);
    expect(html).not.toContain('BARTONHISTORY_IMAGE_');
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
    expect(html.match(/Map coming soon/g)).toHaveLength(2);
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

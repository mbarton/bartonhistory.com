import { describe, expect, it } from 'vitest';
import { renderMarkdown } from '../src/render/markdown.js';
import { sanitizeHtml } from '../src/render/sanitize.js';

describe('sanitization', () => {
  it('removes scripts, event handlers, unsafe URLs, embeds, forms, and inline styles', () => {
    const html = sanitizeHtml(`
      <script>alert(1)</script>
      <img src="safe.jpg" onerror="alert(1)">
      <a href="javascript:alert(1)">unsafe</a>
      <iframe src="https://example.com"></iframe>
      <object data="x"></object><embed src="x">
      <form><input value="x"></form>
      <div style="color: red">safe</div>
    `);
    expect(html).not.toContain('<script');
    expect(html).not.toContain('onerror');
    expect(html).not.toContain('javascript:');
    expect(html).not.toContain('<iframe');
    expect(html).not.toContain('<object');
    expect(html).not.toContain('<embed');
    expect(html).not.toContain('<form');
    expect(html).not.toContain('style=');
    expect(html).toContain('<img src="safe.jpg">');
    expect(html).toContain('safe');
  });

  it('preserves required legacy formatting, anchors, figures, and map data', () => {
    const html = sanitizeHtml(`
      <u>underlined</u><sup>sup</sup><sub>sub</sub>
      <a name="legacy" id="legacy">anchor</a>
      <figure class="image-with-metadata"><img src="image.jpg" alt="alt"><figcaption class="image-metadata"><span class="credit">Credit: A</span></figcaption></figure>
      <div class="map-placeholder" data-directive="location" data-lat="54.1"><span class="map-placeholder-text">Maps require JavaScript</span></div>
    `);
    expect(html).toContain('<u>underlined</u>');
    expect(html).toContain('<sup>sup</sup>');
    expect(html).toContain('<sub>sub</sub>');
    expect(html).toContain('name="legacy"');
    expect(html).toContain('id="legacy"');
    expect(html).toContain('<figure class="image-with-metadata">');
    expect(html).toContain('<figcaption class="image-metadata">');
    expect(html).toContain('data-directive="location"');
    expect(html).toContain('data-lat="54.1"');
  });

  it('preserves accessible metadata disclosures and removes event handlers', () => {
    const html = sanitizeHtml(`
      <figure class="image-with-metadata"><figcaption class="image-metadata">
        <button type="button" data-metadata-toggle aria-expanded="false" aria-controls="details" aria-label="Show details" onclick="alert(1)"><span aria-hidden="true">i</span></button>
        <div id="details" hidden><p>Credit: A</p></div>
      </figcaption></figure>
    `);
    expect(html).toContain('data-metadata-toggle=""');
    expect(html).toContain('aria-expanded="false"');
    expect(html).toContain('aria-controls="details"');
    expect(html).toContain('aria-label="Show details"');
    expect(html).toContain('aria-hidden="true"');
    expect(html).toContain('id="details"');
    expect(html).toContain('hidden=""');
    expect(html).not.toContain('onclick');
  });

  it('adds rel to external links that open in a new tab', () => {
    const html = renderMarkdown('<a href="https://example.com" target="_blank">external</a>');
    expect(html).toContain('rel="noopener noreferrer"');
  });
});

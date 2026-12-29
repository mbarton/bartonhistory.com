import { JSDOM } from 'jsdom';
import { describe, expect, it } from 'vitest';
import { enhanceFigureMetadata } from '../src/browser/figure-metadata.js';

describe('figure metadata disclosure', () => {
  it('toggles only the controlled details and updates accessibility state', () => {
    const dom = new JSDOM(`
      <button type="button" data-metadata-toggle aria-expanded="false" aria-controls="first-details" aria-label="Show image credit and licence details">i</button>
      <div id="first-details" hidden>First</div>
      <button type="button" data-metadata-toggle aria-expanded="false" aria-controls="second-details" aria-label="Show image credit and licence details">i</button>
      <div id="second-details" hidden>Second</div>
    `);
    enhanceFigureMetadata(dom.window.document);
    enhanceFigureMetadata(dom.window.document);
    const first = dom.window.document.querySelector<HTMLButtonElement>('[aria-controls="first-details"]')!;
    const second = dom.window.document.querySelector<HTMLButtonElement>('[aria-controls="second-details"]')!;
    const firstDetails = dom.window.document.getElementById('first-details')!;
    const secondDetails = dom.window.document.getElementById('second-details')!;

    first.click();
    expect(first.getAttribute('aria-expanded')).toBe('true');
    expect(first.getAttribute('aria-label')).toBe('Hide image credit and licence details');
    expect(firstDetails.hidden).toBe(false);
    expect(second.getAttribute('aria-expanded')).toBe('false');
    expect(secondDetails.hidden).toBe(true);

    first.click();
    expect(first.getAttribute('aria-expanded')).toBe('false');
    expect(first.getAttribute('aria-label')).toBe('Show image credit and licence details');
    expect(firstDetails.hidden).toBe(true);
    dom.window.close();
  });
});

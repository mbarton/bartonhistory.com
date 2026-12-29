import { JSDOM } from 'jsdom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { destroyMaps, enhanceMaps } from '../src/browser/map.js';

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('map progressive enhancement', () => {
  it('cleans up maps before a root can be re-enhanced', () => {
    const map = {
      setView: vi.fn().mockReturnThis(),
      remove: vi.fn(),
    };
    const layer = {
      addTo: vi.fn().mockReturnThis(),
      on: vi.fn().mockReturnThis(),
    };
    vi.stubGlobal('L', {
      map: vi.fn(() => map),
      tileLayer: vi.fn(() => layer),
      marker: vi.fn(() => ({ addTo: vi.fn() })),
    });
    const dom = new JSDOM('<div class="map-placeholder" data-directive="location" data-lat="54" data-lon="-2"></div>');
    const root = dom.window.document;
    enhanceMaps(root);
    expect(map.setView).toHaveBeenCalledOnce();
    destroyMaps(root);
    expect(map.remove).toHaveBeenCalledOnce();
    enhanceMaps(root);
    expect(map.setView).toHaveBeenCalledTimes(2);
    dom.window.close();
  });
});

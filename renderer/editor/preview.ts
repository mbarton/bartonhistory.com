import { enhanceFigureMetadata } from '../src/browser/figure-metadata.js';
import { destroyMaps, enhanceMaps } from '../src/browser/map.js';
import { renderMarkdownWithDocument } from '../src/render/markdown-core.js';

export function updatePreview(root: HTMLElement, markdown: string, sourceDocument: Document = document): Error | undefined {
  try {
    const html = renderMarkdownWithDocument(markdown, sourceDocument);
    destroyMaps(root);
    root.innerHTML = html;
    enhanceFigureMetadata(root);
    enhanceMaps(root);
    return undefined;
  } catch (error) {
    return error instanceof Error ? error : new Error(String(error));
  }
}

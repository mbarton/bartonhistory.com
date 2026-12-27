import type { ImageMetadata } from './types.js';
import { parseAttributes } from './html.js';

const TOKEN_PATTERN = /^BARTONHISTORY_IMAGE_(\d+)_TOKEN$/;
const METADATA_KEYS = ['credit', 'license', 'source'] as const;

export interface PreservedImageMetadata {
  markdown: string;
  metadata: Map<string, ImageMetadata>;
  raw: Map<string, string>;
}

export function findClosingDelimiter(
  source: string,
  start: number,
  open: string,
  close: string,
  honorQuotes: boolean,
): number {
  let depth = 0;
  let quote: string | undefined;
  let escaped = false;

  for (let index = start; index < source.length; index += 1) {
    const character = source[index];
    if (escaped) {
      escaped = false;
      continue;
    }
    if (character === '\\') {
      escaped = true;
      continue;
    }
    if (quote) {
      if (character === quote) {
        quote = undefined;
      }
      continue;
    }
    if (honorQuotes && (character === '"' || character === "'")) {
      const previous = source[index - 1];
      if (character === '"' || previous === undefined || previous === '(' || /\s/.test(previous)) {
        quote = character;
        continue;
      }
    }
    if (character === open) {
      depth += 1;
    } else if (character === close) {
      depth -= 1;
      if (depth === 0) {
        return index;
      }
    }
  }
  return -1;
}

function findAttributeBlockEnd(source: string, start: number): number {
  let quote: string | undefined;
  let escaped = false;
  for (let index = start + 1; index < source.length; index += 1) {
    const character = source[index];
    if (escaped) {
      escaped = false;
      continue;
    }
    if (character === '\\') {
      escaped = true;
      continue;
    }
    if (quote) {
      if (character === quote) {
        quote = undefined;
      }
      continue;
    }
    if (character === '"' || character === "'") {
      quote = character;
    } else if (character === '}') {
      return index;
    }
  }
  return -1;
}

function readMetadata(attributes: Record<string, string>): ImageMetadata | undefined {
  const metadata: ImageMetadata = {};
  for (const key of METADATA_KEYS) {
    const value = attributes[key];
    if (value !== undefined) {
      metadata[key] = value;
    }
  }
  return METADATA_KEYS.some((key) => metadata[key] !== undefined) ? metadata : undefined;
}

export function preserveImageMetadata(markdown: string): PreservedImageMetadata {
  const metadata = new Map<string, ImageMetadata>();
  const raw = new Map<string, string>();
  let result = '';
  let cursor = 0;
  let searchFrom = 0;
  let counter = 0;

  while (searchFrom < markdown.length) {
    const imageStart = markdown.indexOf('![', searchFrom);
    if (imageStart === -1) {
      break;
    }
    const altEnd = findClosingDelimiter(markdown, imageStart + 1, '[', ']', false);
    if (altEnd === -1 || markdown[altEnd + 1] !== '(') {
      searchFrom = imageStart + 2;
      continue;
    }
    const imageEnd = findClosingDelimiter(markdown, altEnd + 1, '(', ')', true);
    if (imageEnd === -1) {
      searchFrom = imageStart + 2;
      continue;
    }

    let attributesStart = imageEnd + 1;
    while (markdown[attributesStart] === ' ' || markdown[attributesStart] === '\t') {
      attributesStart += 1;
    }
    if (markdown[attributesStart] !== '{') {
      searchFrom = imageStart + 2;
      continue;
    }
    const attributesEnd = findAttributeBlockEnd(markdown, attributesStart);
    if (attributesEnd === -1) {
      searchFrom = imageStart + 2;
      continue;
    }

    let imageMetadata: ImageMetadata | undefined;
    try {
      imageMetadata = readMetadata(parseAttributes(markdown.slice(attributesStart + 1, attributesEnd)));
    } catch {
      imageMetadata = undefined;
    }
    if (!imageMetadata) {
      searchFrom = imageStart + 2;
      continue;
    }

    const token = `BARTONHISTORY_IMAGE_${counter}_TOKEN`;
    counter += 1;
    result += markdown.slice(cursor, imageEnd + 1) + token;
    cursor = attributesEnd + 1;
    metadata.set(token, imageMetadata);
    raw.set(token, markdown.slice(imageEnd + 1, attributesEnd + 1));
    searchFrom = attributesEnd + 1;
  }

  result += markdown.slice(cursor);
  return { markdown: result, metadata, raw };
}

function appendTextSpan(document: Document, caption: HTMLElement, className: string, label: string, value: string): void {
  const span = document.createElement('span');
  span.className = className;
  span.textContent = `${label}: ${value}`;
  caption.appendChild(span);
}

export function applyImageMetadata(document: Document, preserved: PreservedImageMetadata): void {
  const walker = document.createTreeWalker(document.body, 4);
  const textNodes: Text[] = [];
  let current = walker.nextNode();
  while (current) {
    if (current.nodeType === 3) {
      textNodes.push(current as Text);
    }
    current = walker.nextNode();
  }

  for (const node of textNodes) {
    const match = /^(\s*)(BARTONHISTORY_IMAGE_\d+_TOKEN)/.exec(node.data);
    if (!match) {
      continue;
    }
    const token = match[2];
    const imageMetadata = token ? preserved.metadata.get(token) : undefined;
    const image = node.previousSibling;
    if (!imageMetadata || !token || !image || image.nodeName !== 'IMG' || !image.parentNode) {
      continue;
    }

    const figure = document.createElement('figure');
    figure.className = 'image-with-metadata';
    const parent = image.parentNode;
    if (parent.nodeName === 'A' && parent.parentNode) {
      parent.parentNode.insertBefore(figure, parent);
      figure.appendChild(parent);
    } else {
      parent.insertBefore(figure, image);
      figure.appendChild(image);
    }

    const caption = document.createElement('figcaption');
    caption.className = 'image-metadata';
    if (imageMetadata.credit !== undefined) {
      appendTextSpan(document, caption, 'credit', 'Credit', imageMetadata.credit);
    }
    if (imageMetadata.license !== undefined) {
      appendTextSpan(document, caption, 'license', 'License', imageMetadata.license);
    }
    if (imageMetadata.source !== undefined) {
      const source = document.createElement('a');
      source.className = 'source';
      source.href = imageMetadata.source;
      source.rel = 'noopener noreferrer';
      source.textContent = 'Source';
      caption.appendChild(source);
    }
    figure.appendChild(caption);
    node.data = node.data.slice(match[0].length);
  }

  for (const node of textNodes) {
    let value = node.data;
    for (const [token, raw] of preserved.raw) {
      if (value.includes(token)) {
        value = value.split(token).join(raw);
      }
    }
    if (value !== node.data) {
      node.data = value;
    }
  }
}

export function isMetadataToken(value: string): boolean {
  return TOKEN_PATTERN.test(value);
}

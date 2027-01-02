import type { ImageMetadata } from './types.js';
import { parseAttributes } from './html.js';

const TOKEN_PATTERN = /^BARTONHISTORY_IMAGE_(\d+)_TOKEN$/;
const METADATA_KEYS = ['credit', 'license', 'source'] as const;

export interface PreservedImageMetadata {
  markdown: string;
  metadata: Map<string, ImageMetadata>;
  raw: Map<string, string>;
}

export interface ApplyImageMetadataOptions {
  wrap?: boolean;
  onMetadata?: (metadata: ImageMetadata) => void;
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

export function metadataFromAttributes(attributes: Record<string, string>): ImageMetadata | undefined {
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
      imageMetadata = metadataFromAttributes(parseAttributes(markdown.slice(attributesStart + 1, attributesEnd)));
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

function isKnownValue(value: string | undefined): value is string {
  if (value === undefined) {
    return false;
  }
  const normalized = value.trim().toLowerCase();
  return normalized !== '' && normalized !== 'todo' && normalized !== 'unknown';
}

function hasUsableMetadata(metadata: ImageMetadata): boolean {
  return isKnownValue(metadata.credit) || isKnownValue(metadata.license) || isKnownValue(metadata.source);
}

function appendDetail(document: Document, details: HTMLElement, label: string, value: string): void {
  const paragraph = document.createElement('p');
  paragraph.className = 'm-0';
  const strong = document.createElement('strong');
  strong.textContent = `${label}:`;
  paragraph.appendChild(strong);
  paragraph.appendChild(document.createTextNode(` ${value}`));
  details.appendChild(paragraph);
}

function appendSourceDetail(document: Document, details: HTMLElement, value: string): void {
  const paragraph = document.createElement('p');
  paragraph.className = 'm-0';
  const strong = document.createElement('strong');
  strong.textContent = 'Source:';
  paragraph.appendChild(strong);
  paragraph.appendChild(document.createTextNode(' '));
  const source = document.createElement('a');
  source.href = value;
  source.rel = 'noopener noreferrer';
  source.textContent = value;
  paragraph.appendChild(source);
  details.appendChild(paragraph);
}

export function createFigureCaption(
  document: Document,
  metadata: ImageMetadata,
  captionNodes: readonly Node[] = [],
  id?: string,
): HTMLElement | undefined {
  const hasCaption = captionNodes.some((node) => (
    node.nodeType === 1 || Boolean(node.textContent?.trim())
  ));
  const usableMetadata = hasUsableMetadata(metadata);
  if (!hasCaption && !usableMetadata) {
    return undefined;
  }

  const caption = document.createElement('figcaption');
  caption.className = 'image-metadata border-box bg-muted rounded p-1 smaller muted';
  const row = document.createElement('div');
  row.className = 'flex row wrap space-between align-start width';
  const content = document.createElement('div');
  content.className = 'grow image-caption';
  for (const node of captionNodes) {
    content.appendChild(node);
  }
  row.appendChild(content);

  if (usableMetadata) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'image-metadata-toggle m-0 p-0 shrink';
    button.setAttribute('data-metadata-toggle', '');
    button.setAttribute('aria-expanded', 'false');
    button.setAttribute('aria-controls', id ?? '');
    button.setAttribute('aria-label', 'Show image credit and licence details');
    const icon = document.createElement('span');
    icon.setAttribute('aria-hidden', 'true');
    icon.textContent = 'ℹ️';
    button.appendChild(icon);
    row.appendChild(button);
  }
  caption.appendChild(row);

  if (usableMetadata) {
    const details = document.createElement('div');
    details.className = 'image-metadata-details border-box p-1 bg-default rounded mt-1';
    if (id) {
      details.id = id;
    }
    details.hidden = true;
    if (isKnownValue(metadata.credit)) {
      appendDetail(document, details, 'Credit', metadata.credit);
    }
    if (isKnownValue(metadata.license)) {
      appendDetail(document, details, 'Licence', metadata.license);
    } else {
      appendDetail(document, details, 'Licence', 'Not yet recorded');
    }
    if (isKnownValue(metadata.source)) {
      appendSourceDetail(document, details, metadata.source);
    }
    caption.appendChild(details);
  }

  return caption;
}

export function ensureMetadataDisclosureIds(document: Document): void {
  const buttons = Array.from(document.querySelectorAll('[data-metadata-toggle]'));
  const usedIds = new Set(
    Array.from(document.querySelectorAll('[id]'))
      .map((element) => element.getAttribute('id'))
      .filter((id): id is string => Boolean(id)),
  );
  buttons.forEach((button, index) => {
    const details = button.closest('figcaption')?.querySelector('.image-metadata-details');
    if (details?.nodeType !== 1) {
      return;
    }
    const detailsElement = details as HTMLElement;
    let id = `image-metadata-${index + 1}`;
    let suffix = index + 1;
    while (usedIds.has(id)) {
      suffix += 1;
      id = `image-metadata-${suffix}`;
    }
    detailsElement.id = id;
    usedIds.add(id);
    button.setAttribute('aria-controls', id);
  });
}

export function applyImageMetadata(
  document: Document,
  preserved: PreservedImageMetadata,
  options: ApplyImageMetadataOptions = {},
): void {
  const wrap = options.wrap ?? true;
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
    const sibling = node.previousSibling;
    const siblingElement = sibling?.nodeType === 1 ? sibling as Element : undefined;
    const image = siblingElement?.nodeName === 'IMG'
      ? siblingElement
      : siblingElement?.nodeName === 'A' ? siblingElement.querySelector('img') : undefined;
    if (!imageMetadata || !token || !image) {
      continue;
    }

    if (!wrap) {
      options.onMetadata?.(imageMetadata);
      node.data = node.data.slice(match[0].length);
      continue;
    }
    if (image.closest('figure[data-figure-directive="true"]')) {
      node.data = node.data.slice(match[0].length);
      continue;
    }

    const figure = document.createElement('figure');
    figure.className = 'image-with-metadata';
    const parent = image.parentNode;
    if (!parent) {
      continue;
    }

    // Find the nearest block-level ancestor that can contain a <figure>.
    // <figure> is flow content and cannot be inside <p>, so if the image
    // is wrapped in a <p>, we insert the figure before the <p> instead.
    let container = parent;
    let blockAncestor: Element | null = null;
    let ancestorNode: Node | null = parent;
    while (ancestorNode && ancestorNode.nodeType === 1 && ancestorNode.nodeName !== 'BODY') {
      const tagName = (ancestorNode as Element).tagName;
      if (tagName === 'P' || tagName === 'LI' || tagName === 'TD' || tagName === 'TH') {
        blockAncestor = ancestorNode as Element;
        break;
      }
      ancestorNode = ancestorNode.parentNode;
    }

    if (blockAncestor) {
      // Image is inside a block element that cannot contain <figure>.
      // Move the image (and its link wrapper) into the figure, insert the
      // figure before the block ancestor, then clean up the now-empty block.
      const linkWrapper = parent.nodeName === 'A' ? parent : image;
      blockAncestor.parentNode?.insertBefore(figure, blockAncestor);
      figure.appendChild(linkWrapper);

      // Remove the token from the text node before checking if the block
      // ancestor is now empty.
      node.data = node.data.slice(match[0].length);

      // If the block ancestor only contained the image (now moved), remove it.
      // Otherwise keep it with the remaining content.
      const remaining = Array.from(blockAncestor.childNodes).filter((n) => {
        if (n.nodeType === 3) {
          return n.textContent?.trim();
        }
        return n.nodeType === 1;
      });
      if (remaining.length === 0) {
        blockAncestor.remove();
      }
    } else if (parent.nodeName === 'A' && parent.parentNode) {
      parent.parentNode.insertBefore(figure, parent);
      figure.appendChild(parent);
      node.data = node.data.slice(match[0].length);
    } else {
      parent.insertBefore(figure, image);
      figure.appendChild(image);
      node.data = node.data.slice(match[0].length);
    }

    const caption = createFigureCaption(document, imageMetadata);
    if (caption) {
      figure.appendChild(caption);
    }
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

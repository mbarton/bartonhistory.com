import { marked } from 'marked';
import { escapeHtml, parseAttributes } from './html.js';
import { findProtectedRanges, isProtected } from './protected.js';
import type { ImageMetadata } from './types.js';
import {
  applyImageMetadata,
  createFigureCaption,
  metadataFromAttributes,
  preserveImageMetadata,
} from './image-metadata.js';

const DIRECTIVE_PATTERN = /^:::(location|geojson)(?:[ \t]+(.*?))?[ \t]*\r?$/gm;
const FIGURE_OPENING_PATTERN = /^:::figure(?:[ \t]+(.*?))?[ \t]*\r?$/;
const FIGURE_CLOSING_PATTERN = /^:::[ \t]*\r?$/;
const FIGURE_TOKEN_PATTERN = /^BARTONHISTORY_FIGURE_(\d+)_TOKEN$/;

interface FigureDirective {
  attributes: Record<string, string>;
  markdown: string;
}

export interface PreservedFigureDirectives {
  markdown: string;
  figures: Map<string, FigureDirective>;
}

function nextLineEnd(source: string, start: number): number {
  const newline = source.indexOf('\n', start);
  return newline === -1 ? source.length : newline + 1;
}

function openingFence(source: string, start: number): { marker: string; end: number } | undefined {
  if (start !== 0 && source[start - 1] !== '\n') {
    return undefined;
  }
  const line = source.slice(start, nextLineEnd(source, start)).replace(/\r?\n$/, '');
  const match = /^ {0,3}(`{3,}|~{3,})(.*)$/.exec(line);
  const marker = match?.[1];
  if (marker && match && marker[0] === '`' && match[2]?.includes('`')) {
    return undefined;
  }
  return marker ? { marker, end: nextLineEnd(source, start) } : undefined;
}

function closingFence(source: string, start: number, marker: string): number {
  const character = marker[0];
  let cursor = start;
  while (cursor < source.length) {
    const end = nextLineEnd(source, cursor);
    const line = source.slice(cursor, end).replace(/\r?\n$/, '').trimEnd();
    const match = /^ {0,3}(`+|~+)$/.exec(line);
    const closingMarker = match?.[1];
    if (closingMarker && closingMarker[0] === character && closingMarker.length >= marker.length) {
      return end;
    }
    cursor = end;
  }
  return source.length;
}

function transformMapDirectives(markdown: string, protectedRanges: ReturnType<typeof findProtectedRanges>): string {
  return markdown.replace(
    DIRECTIVE_PATTERN,
    (match: string, directive: string, attributeText: string | undefined, offset: number) => {
      if (isProtected(protectedRanges, offset)) {
        return match;
      }
      try {
        const attributes = parseAttributes(attributeText ?? '');
        const dataAttributes = Object.entries(attributes)
          .filter(([key]) => key !== 'directive')
          .map(([key, value]) => ` data-${escapeHtml(key)}="${escapeHtml(value)}"`)
          .join('');
        return `<div class="map-placeholder" data-directive="${directive}"${dataAttributes}>\n`
          + '<span class="map-placeholder-text">Maps require JavaScript</span>\n</div>';
      } catch {
        return match;
      }
    },
  );
}

export function renderMapDirectives(markdown: string): string {
  const normalized = markdown.replace(/\r\n?/g, '\n');
  return transformMapDirectives(normalized, findProtectedRanges(normalized));
}

export function preserveFigureDirectives(markdown: string): PreservedFigureDirectives {
  markdown = markdown.replace(/\r\n?/g, '\n');
  const figures = new Map<string, FigureDirective>();
  let result = '';
  let cursor = 0;
  let index = 0;
  let counter = 0;
  const protectedRanges = findProtectedRanges(markdown);

  while (index < markdown.length) {
    const fence = openingFence(markdown, index);
    if (fence) {
      index = closingFence(markdown, fence.end, fence.marker);
      continue;
    }
    if (isProtected(protectedRanges, index)) {
      index = nextLineEnd(markdown, index);
      continue;
    }

    const lineEnd = nextLineEnd(markdown, index);
    const line = markdown.slice(index, lineEnd).replace(/\r?\n$/, '');
    const opening = FIGURE_OPENING_PATTERN.exec(line);
    if (!opening) {
      index = lineEnd;
      continue;
    }

    let attributes: Record<string, string>;
    try {
      attributes = parseAttributes(opening[1] ?? '');
    } catch {
      index = lineEnd;
      continue;
    }

    let contentStart = lineEnd;
    let closingStart = -1;
    let closingEnd = -1;
    while (contentStart < markdown.length) {
      if (isProtected(protectedRanges, contentStart)) {
        contentStart = nextLineEnd(markdown, contentStart);
        continue;
      }
      const candidateFence = openingFence(markdown, contentStart);
      if (candidateFence) {
        contentStart = closingFence(markdown, candidateFence.end, candidateFence.marker);
        continue;
      }
      const candidateEnd = nextLineEnd(markdown, contentStart);
      const candidate = markdown.slice(contentStart, candidateEnd).replace(/\r?\n$/, '');
      if (FIGURE_CLOSING_PATTERN.test(candidate) && !isProtected(protectedRanges, contentStart)) {
        closingStart = contentStart;
        closingEnd = candidateEnd;
        break;
      }
      contentStart = candidateEnd;
    }

    if (closingStart === -1) {
      index = lineEnd;
      continue;
    }

    let token: string;
    do {
      token = `BARTONHISTORY_FIGURE_${counter}_TOKEN`;
      counter += 1;
    } while (markdown.includes(token));
    result += markdown.slice(cursor, index) + `\n\n${token}\n\n`;
    figures.set(token, {
      attributes,
      markdown: markdown.slice(lineEnd, closingStart),
    });
    cursor = closingEnd;
    index = closingEnd;
  }

  result += markdown.slice(cursor);
  return { markdown: result, figures };
}

function isElement(node: Node): node is Element {
  return node.nodeType === 1;
}

function moveImageContent(source: ParentNode, figure: HTMLElement): void {
  for (const node of Array.from(source.childNodes)) {
    if (!isElement(node)) {
      continue;
    }
    if (node.nodeName === 'IMG') {
      figure.appendChild(node);
      continue;
    }
    if (!node.querySelector('img')) {
      continue;
    }
    if (node.nodeName === 'A' && node.textContent?.trim()) {
      for (const image of Array.from(node.querySelectorAll('img'))) {
        const link = figure.ownerDocument.createElement('a');
        for (const attribute of Array.from(node.attributes)) {
          if (attribute.name !== 'id' && attribute.name !== 'name') {
            link.setAttribute(attribute.name, attribute.value);
          }
        }
        link.appendChild(image);
        figure.appendChild(link);
      }
      continue;
    }
    if (!node.textContent?.trim()) {
      if (node.nodeName === 'P') {
        moveImageContent(node, figure);
        node.remove();
      } else {
        figure.appendChild(node);
      }
      continue;
    }
    moveImageContent(node, figure);
    if (!node.textContent?.trim() && !node.querySelector('img')) {
      node.remove();
    }
  }
}

function renderFigure(document: Document, directive: FigureDirective): HTMLElement {
  const source = directive.markdown.replace(/\r\n?/g, '\n');
  const protectedRanges = findProtectedRanges(source, false);
  const preserved = preserveImageMetadata(source, {
    isProtected: (index) => isProtected(protectedRanges, index),
    reservedSource: source,
  });
  const rendered = marked.parse(preserved.markdown, { gfm: true, async: false }) as string;
  const innerDocument = document.implementation.createHTMLDocument('');
  innerDocument.body.innerHTML = rendered;
  const figure = innerDocument.createElement('figure');
  figure.className = 'image-with-metadata';
  figure.setAttribute('data-figure-directive', 'true');

  const metadata = metadataFromAttributes(directive.attributes) ?? {};
  const inlineMetadata: ImageMetadata[] = [];
  const imageCount = innerDocument.querySelectorAll('img').length;
  applyImageMetadata(innerDocument, preserved, {
    wrap: false,
    onMetadata: (imageMetadata) => {
      inlineMetadata.push(imageMetadata);
    },
  });
  if (inlineMetadata.length > 0) {
    const first = inlineMetadata[0]!;
    const compatible = inlineMetadata.length === imageCount && (
      imageCount === 1
      || inlineMetadata.every((item) => JSON.stringify(item) === JSON.stringify(first))
    );
    if (!compatible) {
      throw new Error('Multiple images in a figure must have identical inline metadata or use directive-level attributes.');
    }
    Object.assign(metadata, first);
  }
  moveImageContent(innerDocument.body, figure);

  const captionNodes = Array.from(innerDocument.body.childNodes).filter((node) => (
    isElement(node) || (node.nodeType === 3 && Boolean(node.textContent?.trim()))
  ));
  const caption = createFigureCaption(innerDocument, metadata, captionNodes);
  if (caption) {
    figure.appendChild(caption);
  }

  return document.importNode(figure, true);
}

export function renderFigureDirectives(document: Document, preserved: PreservedFigureDirectives): void {
  if (preserved.figures.size === 0) {
    return;
  }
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
    const match = FIGURE_TOKEN_PATTERN.exec(node.data.trim());
    if (!match) {
      continue;
    }
    const directive = preserved.figures.get(node.data.trim());
    if (!directive) {
      continue;
    }
    const figure = renderFigure(document, directive);
    const paragraph = node.parentElement;
    if (paragraph?.nodeName === 'P' && paragraph.textContent?.trim() === node.data.trim()) {
      paragraph.replaceWith(figure);
    } else {
      node.replaceWith(figure);
    }
  }
}

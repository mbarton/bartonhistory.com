import { findClosingDelimiter } from './image-metadata.js';

const TITLE_PATTERN = /\s+("([^"\\]|\\.)*"|'([^'\\]|\\.)*')\s*$/;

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

function codeSpanEnd(source: string, start: number): number {
  let count = 0;
  while (source[start + count] === '`') {
    count += 1;
  }
  const marker = '`'.repeat(count);
  const close = source.indexOf(marker, start + count);
  return close === -1 ? -1 : close + count;
}

function splitTitle(value: string): { destination: string; suffix: string } {
  const match = TITLE_PATTERN.exec(value);
  if (!match || match.index === undefined) {
    return { destination: value, suffix: '' };
  }
  return { destination: value.slice(0, match.index), suffix: value.slice(match.index) };
}

function normalizePlainText(plain: string): string {
  let result = '';
  let cursor = 0;
  let searchFrom = 0;

  while (searchFrom < plain.length) {
    const start = plain.indexOf('](', searchFrom);
    if (start === -1) {
      break;
    }
    const end = findClosingDelimiter(plain, start + 1, '(', ')', true);
    if (end === -1) {
      searchFrom = start + 2;
      continue;
    }
    const rawDestination = plain.slice(start + 2, end);
    if (/[\r\n]/.test(rawDestination)) {
      searchFrom = end + 1;
      continue;
    }
    const { destination, suffix } = splitTitle(rawDestination);
    if (!/\s/.test(destination)) {
      searchFrom = end + 1;
      continue;
    }
    result += plain.slice(cursor, start + 2) + destination.replace(/\s/g, '%20') + suffix;
    cursor = end;
    searchFrom = end + 1;
  }

  return result + plain.slice(cursor);
}

export function normalizeLinkDestinations(markdown: string): string {
  let result = '';
  let plainStart = 0;
  let index = 0;

  while (index < markdown.length) {
    const fence = openingFence(markdown, index);
    if (fence) {
      result += normalizePlainText(markdown.slice(plainStart, index));
      const end = closingFence(markdown, fence.end, fence.marker);
      result += markdown.slice(index, end);
      index = end;
      plainStart = end;
      continue;
    }
    if (markdown[index] === '`') {
      const end = codeSpanEnd(markdown, index);
      if (end !== -1) {
        result += normalizePlainText(markdown.slice(plainStart, index));
        result += markdown.slice(index, end);
        index = end;
        plainStart = end;
        continue;
      }
    }
    index += 1;
  }

  return result + normalizePlainText(markdown.slice(plainStart));
}

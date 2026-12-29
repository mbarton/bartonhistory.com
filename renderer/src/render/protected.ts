import { marked, type Token, type Tokens } from 'marked';

export interface SourceRange {
  start: number;
  end: number;
}

function childTokens(token: Token): Token[] {
  const candidate = token as Tokens.Generic;
  if (Array.isArray(candidate.tokens)) {
    return candidate.tokens as Token[];
  }
  if (Array.isArray(candidate.items)) {
    return candidate.items as Token[];
  }
  if (token.type === 'table') {
    const table = token as Tokens.Table;
    return [...table.header, ...table.rows.flat()].flatMap((cell) => cell.tokens ?? []) as Token[];
  }
  return [];
}

function destinationStart(raw: string): number {
  let depth = 0;
  for (let index = 0; index < raw.length - 1; index += 1) {
    if (raw[index] === '\\') {
      index += 1;
      continue;
    }
    if (raw[index] === '[') {
      depth += 1;
    } else if (raw[index] === ']') {
      depth -= 1;
      if (depth === 0 && raw[index + 1] === '(') {
        return index + 2;
      }
    }
  }
  return -1;
}

function collectProtectedRanges(
  token: Token,
  source: string,
  start: number,
  end: number,
  ranges: SourceRange[],
  includeTables: boolean,
): void {
  if (token.type === 'code' || (token.type === 'table' && includeTables) || token.type === 'html' || token.type === 'codespan' || token.type === 'def') {
    ranges.push({ start, end: start + token.raw.length });
    return;
  }
  if (token.type === 'link' || token.type === 'image') {
    const destination = destinationStart(token.raw);
    if (destination !== -1) {
      ranges.push({ start: start + destination, end: start + token.raw.length });
    }
  }
  let cursor = start;
  for (const child of childTokens(token)) {
    const index = source.indexOf(child.raw, cursor);
    if (index < 0 || index + child.raw.length > end) {
      continue;
    }
    collectProtectedRanges(child, source, index, index + child.raw.length, ranges, includeTables);
    cursor = index + child.raw.length;
  }
}

export function findProtectedRanges(source: string, includeTables = true): SourceRange[] {
  const ranges: SourceRange[] = [];
  const tokens = marked.lexer(source, { gfm: true });
  let cursor = 0;
  for (const token of tokens) {
    const index = source.indexOf(token.raw, cursor);
    if (index < 0) {
      continue;
    }
    collectProtectedRanges(token, source, index, index + token.raw.length, ranges, includeTables);
    cursor = index + token.raw.length;
  }
  return ranges;
}

export function isProtected(ranges: readonly SourceRange[], index: number): boolean {
  return ranges.some((range) => range.start <= index && index < range.end);
}

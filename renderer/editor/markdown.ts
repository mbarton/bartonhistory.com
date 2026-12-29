import { marked, type Token, type Tokens } from 'marked';
import {
  MarkdownSerializer,
  defaultMarkdownSerializer,
  schema as markdownSchema,
} from 'prosemirror-markdown';
import { Schema, type Mark, type Node as ProseMirrorNode } from 'prosemirror-model';
import { preserveImageMetadata } from '../src/render/image-metadata.js';
import { normalizeLinkDestinations } from '../src/render/markdown-links.js';
import { findProtectedRanges, isProtected } from '../src/render/protected.js';

interface Fence {
  character: string;
  length: number;
}

interface ProtectedDirectives {
  markdown: string;
  raw: Map<string, string>;
}

interface AdapterContext {
  directives: ReadonlyMap<string, string>;
  metadata: ReadonlyMap<string, string>;
}

function nextLineEnd(source: string, start: number): number {
  const newline = source.indexOf('\n', start);
  return newline === -1 ? source.length : newline + 1;
}

function openingFence(line: string): Fence | undefined {
  const match = /^ {0,3}(`{3,}|~{3,})(.*)$/.exec(line);
  const marker = match?.[1];
  if (!match || !marker || (marker[0] === '`' && match[2]?.includes('`'))) {
    return undefined;
  }
  return { character: marker[0] ?? '`', length: marker.length };
}

function isClosingFence(line: string, fence: Fence): boolean {
  const match = /^ {0,3}(`+|~+)[ \t]*\r?$/.exec(line);
  const marker = match?.[1];
  return Boolean(marker && marker[0] === fence.character && marker.length >= fence.length);
}

function figureEnd(
  source: string,
  start: number,
  protectedRanges: ReturnType<typeof findProtectedRanges>,
): number | undefined {
  let fence: Fence | undefined;
  let cursor = start;
  while (cursor < source.length) {
    if (isProtected(protectedRanges, cursor)) {
      cursor = nextLineEnd(source, cursor);
      continue;
    }
    const end = nextLineEnd(source, cursor);
    const line = source.slice(cursor, end).replace(/\r?\n$/, '');
    if (fence) {
      if (isClosingFence(line, fence)) {
        fence = undefined;
      }
      cursor = end;
      continue;
    }
    const candidateFence = openingFence(line);
    if (candidateFence) {
      fence = candidateFence;
      cursor = end;
      continue;
    }
    if (/^ {0,3}:::[ \t]*\r?$/.test(line) && !isProtected(protectedRanges, cursor)) {
      return end;
    }
    cursor = end;
  }
  return undefined;
}

function protectDirectives(source: string): ProtectedDirectives {
  const raw = new Map<string, string>();
  let result = '';
  let cursor = 0;
  let index = 0;
  let counter = 0;
  let fence: Fence | undefined;
  const protectedRanges = findProtectedRanges(source);

  const token = (): string => {
    let value: string;
    do {
      value = `BARTONHISTORY_EDITOR_DIRECTIVE_${counter}_TOKEN`;
      counter += 1;
    } while (source.includes(value));
    return value;
  };

  while (index < source.length) {
    const end = nextLineEnd(source, index);
    const line = source.slice(index, end).replace(/\r?\n$/, '');
    if (fence) {
      if (isClosingFence(line, fence)) {
        fence = undefined;
      }
      index = end;
      continue;
    }
    const candidateFence = openingFence(line);
    if (candidateFence) {
      fence = candidateFence;
      index = end;
      continue;
    }
    if (isProtected(protectedRanges, index)) {
      index = end;
      continue;
    }

    const singleLine = /^ {0,3}:::(?:location|geojson)(?:[ \t]|$)/.test(line);
    const figure = /^ {0,3}:::figure(?:[ \t]|$)/.test(line);
    const directiveEnd = figure ? figureEnd(source, end, protectedRanges) : singleLine ? end : undefined;
    if (directiveEnd !== undefined) {
      const value = token();
      raw.set(value, source.slice(index, directiveEnd));
      result += `${source.slice(cursor, index)}\n\n${value}\n\n`;
      cursor = directiveEnd;
      index = directiveEnd;
      continue;
    }
    index = end;
  }

  result += source.slice(cursor);
  return { markdown: result, raw };
}

function restoreMetadataTokens(source: string, metadata: ReadonlyMap<string, string>): string {
  let result = source;
  for (const [token, raw] of metadata) {
    if (result.includes(token)) {
      result = result.split(token).join(raw);
    }
  }
  return result;
}

const headingSpec = markdownSchema.spec.nodes.get('heading');
if (!headingSpec) {
  throw new Error('The base Markdown schema has no heading node');
}

const nodes = markdownSchema.spec.nodes
  .update('heading', { ...headingSpec, content: 'inline*' })
  .append({
    raw_block: {
      content: 'text*',
      group: 'block',
      code: true,
      defining: true,
      marks: '',
      parseDOM: [{ tag: 'pre.raw-block', preserveWhitespace: 'full' }],
      toDOM: () => ['pre', { class: 'raw-block' }, ['code', 0]],
    },
  });

const marks = markdownSchema.spec.marks.append({
  strike: {
    parseDOM: [{ tag: 's' }, { tag: 'strike' }, { tag: 'del' }],
    toDOM: () => ['s', 0],
  },
  raw: {
    parseDOM: [{ tag: 'span.raw-inline' }],
    toDOM: () => ['span', { class: 'raw-inline' }, 0],
  },
});

export const editorSchema = new Schema({ nodes, marks });

const serializer = new MarkdownSerializer({
  ...defaultMarkdownSerializer.nodes,
  raw_block(state, node) {
    state.text(node.textContent.replace(/\n+$/, ''), false);
    state.closeBlock(node);
  },
}, {
  ...defaultMarkdownSerializer.marks,
  strike: { open: '~~', close: '~~', mixable: true, expelEnclosingWhitespace: true },
  raw: { open: '', close: '', escape: false },
});

function rawBlock(source: string, context: AdapterContext): ProseMirrorNode {
  const text = restoreMetadataTokens(source, context.metadata).replace(/\n+$/, '');
  return editorSchema.nodes.raw_block!.create(null, text ? editorSchema.text(text) : []);
}

function rawInline(source: string, marks: readonly Mark[], context: AdapterContext): ProseMirrorNode {
  const restored = restoreMetadataTokens(source, context.metadata);
  return editorSchema.text(restored, editorSchema.marks.raw!.create().addToSet(marks));
}

function textNodes(text: string, marks: readonly Mark[], context: AdapterContext): ProseMirrorNode[] {
  const result: ProseMirrorNode[] = [];
  const pattern = /BARTONHISTORY_IMAGE_\d+_TOKEN/g;
  let cursor = 0;
  let match: RegExpExecArray | null;
  while ((match = pattern.exec(text)) !== null) {
    const token = match[0];
    const raw = context.metadata.get(token);
    if (raw === undefined) {
      continue;
    }
    if (match.index > cursor) {
      result.push(editorSchema.text(text.slice(cursor, match.index), marks.slice()));
    }
    result.push(rawInline(raw, marks, context));
    cursor = match.index + token.length;
  }
  if (cursor < text.length) {
    result.push(editorSchema.text(text.slice(cursor), marks.slice()));
  }
  return result;
}

function inlineNodes(tokens: readonly Token[], marks: readonly Mark[], context: AdapterContext): ProseMirrorNode[] {
  const result: ProseMirrorNode[] = [];
  for (const token of tokens) {
    switch (token.type) {
      case 'text':
        if (token.tokens) {
          result.push(...inlineNodes(token.tokens ?? [], marks, context));
        } else {
          result.push(...textNodes(token.text, marks, context));
        }
        break;
      case 'escape':
        result.push(...textNodes(token.text, marks, context));
        break;
      case 'strong':
      case 'em':
      case 'del': {
        const mark = token.type === 'strong'
          ? editorSchema.marks.strong!
          : token.type === 'em' ? editorSchema.marks.em! : editorSchema.marks.strike!;
        result.push(...inlineNodes(token.tokens ?? [], mark.create().addToSet(marks), context));
        break;
      }
      case 'codespan':
        result.push(editorSchema.text(
          restoreMetadataTokens(token.text, context.metadata),
          editorSchema.marks.code!.create().addToSet(marks),
        ));
        break;
      case 'link': {
        if (!token.tokens || token.tokens.length === 0) {
          result.push(rawInline(token.raw, marks, context));
          break;
        }
        const link = editorSchema.marks.link!.create({ href: token.href, title: token.title ?? null });
        result.push(...inlineNodes(token.tokens, link.addToSet(marks), context));
        break;
      }
      case 'image':
        result.push(editorSchema.nodes.image!.create({
          src: token.href,
          title: token.title,
          alt: token.text,
        }, [], marks.slice()));
        break;
      case 'br':
        result.push(editorSchema.nodes.hard_break!.create(null, [], marks.slice()));
        break;
      case 'html':
        result.push(rawInline(token.raw, marks, context));
        break;
      default:
        result.push(rawInline(token.raw, marks, context));
        break;
    }
  }
  return result;
}

function isListToken(token: Token): token is Tokens.List {
  return token.type === 'list' && Array.isArray((token as Tokens.List).items);
}

function listNodes(token: Tokens.List, context: AdapterContext): ProseMirrorNode {
  if (token.items.some((item) => item.task)) {
    return rawBlock(token.raw, context);
  }
  const tight = !token.loose;
  const items = token.items.map((item) => {
    const content = blockNodes(item.tokens, context);
    return editorSchema.nodes.list_item!.create(null, content.length > 0 ? content : [editorSchema.nodes.paragraph!.create()]);
  });
  if (token.ordered) {
    return editorSchema.nodes.ordered_list!.create({ order: token.start === '' ? 1 : token.start, tight }, items);
  }
  return editorSchema.nodes.bullet_list!.create({ tight }, items);
}

function blockNodes(tokens: readonly Token[], context: AdapterContext): ProseMirrorNode[] {
  const result: ProseMirrorNode[] = [];
  for (const token of tokens) {
    switch (token.type) {
      case 'space':
        break;
      case 'paragraph': {
        const directive = context.directives.get(token.text.trim());
        if (directive !== undefined) {
          result.push(rawBlock(directive, context));
        } else {
          result.push(editorSchema.nodes.paragraph!.create(null, inlineNodes(token.tokens ?? [], [], context)));
        }
        break;
      }
      case 'text': {
        const directive = context.directives.get(token.text.trim());
        if (directive !== undefined) {
          result.push(rawBlock(directive, context));
        } else {
          result.push(editorSchema.nodes.paragraph!.create(null, inlineNodes(token.tokens ?? [token], [], context)));
        }
        break;
      }
      case 'heading':
        result.push(editorSchema.nodes.heading!.create(
          { level: token.depth },
          inlineNodes(token.tokens ?? [], [], context),
        ));
        break;
      case 'code':
        result.push(editorSchema.nodes.code_block!.create(
          { params: token.lang ? ` ${token.lang}` : '' },
          token.text ? editorSchema.text(token.text) : [],
        ));
        break;
      case 'blockquote': {
        const content = blockNodes(token.tokens ?? [], context);
        result.push(editorSchema.nodes.blockquote!.create(
          null,
          content.length > 0 ? content : [editorSchema.nodes.paragraph!.create()],
        ));
        break;
      }
      case 'list':
        if (isListToken(token)) {
          result.push(listNodes(token, context));
        } else {
          result.push(rawBlock(token.raw, context));
        }
        break;
      case 'hr':
        result.push(editorSchema.nodes.horizontal_rule!.create());
        break;
      case 'table':
      case 'html':
      case 'def':
        result.push(rawBlock(token.raw, context));
        break;
      default:
        result.push(rawBlock(token.raw, context));
        break;
    }
  }
  return result;
}

export function parseMarkdown(source: string): ProseMirrorNode {
  const normalizedSource = source.replace(/\r\n?/g, '\n');
  const directives = protectDirectives(normalizedSource);
  const normalized = normalizeLinkDestinations(directives.markdown);
  const protectedRanges = findProtectedRanges(normalized);
  const preserved = preserveImageMetadata(normalized, {
    isProtected: (index) => isProtected(protectedRanges, index),
    reservedSource: normalizedSource,
  });
  const tokens = marked.lexer(preserved.markdown, { gfm: true });
  const content = blockNodes(tokens, { directives: directives.raw, metadata: preserved.raw });
  return editorSchema.nodes.doc!.create(null, content.length > 0 ? content : [editorSchema.nodes.paragraph!.create()]);
}

export function serializeMarkdown(document: ProseMirrorNode): string {
  return serializer.serialize(document);
}

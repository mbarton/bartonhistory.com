import { JSDOM } from 'jsdom';
import type {
  DiagnosticCategory,
  InternalReference,
  PageInspection,
  RenderContext,
  RenderDiagnostic,
} from './types.js';

interface UrlParts {
  path: string;
  suffix: string;
  fragment?: string;
}

interface PagePath {
  kind: 'page';
  path: string;
  decodedPath: string;
  targetName?: string;
  exists: boolean;
  outputPath: string;
}

interface MediaPath {
  kind: 'media';
  rawRest: string;
  decodedRest: string;
  targetName?: string;
  exists: boolean;
  outputPath: string;
}

type ParsedPath =
  | { kind: 'other' }
  | { kind: 'unsafe' }
  | PagePath
  | MediaPath;

function decode(value: string): string | undefined {
  try {
    return decodeURIComponent(value);
  } catch {
    return undefined;
  }
}

function splitUrl(value: string): UrlParts {
  const hashIndex = value.indexOf('#');
  const beforeFragment = hashIndex === -1 ? value : value.slice(0, hashIndex);
  const fragment = hashIndex === -1 ? undefined : value.slice(hashIndex + 1);
  const queryIndex = beforeFragment.indexOf('?');
  const path = queryIndex === -1 ? beforeFragment : beforeFragment.slice(0, queryIndex);
  return {
    path,
    suffix: value.slice(path.length),
    ...(fragment === undefined ? {} : { fragment }),
  };
}

function externalScheme(value: string): string | undefined {
  if (value.startsWith('//')) {
    return 'protocol-relative';
  }
  const match = /^([A-Za-z][A-Za-z0-9+.-]*):/.exec(value);
  return match?.[1]?.toLowerCase();
}

function canonicalName(names: ReadonlySet<string>, target: string): string | undefined {
  if (names.has(target)) {
    return target;
  }
  const lowerTarget = target.toLowerCase();
  for (const name of names) {
    if (name.toLowerCase() === lowerTarget) {
      return name;
    }
  }
  return undefined;
}

function encodePathname(value: string): string {
  return encodeURIComponent(value)
    .replace(/\(/g, '%28')
    .replace(/\)/g, '%29')
    .replace(/'/g, '%27');
}

function encodeAssetPath(value: string): string {
  return value.split('/').map(encodePathname).join('/');
}

function parsePagePath(path: string, pages?: ReadonlySet<string>): ParsedPath {
  if (!/\.(?:md|html)$/i.test(path)) {
    return { kind: 'other' };
  }

  let normalized = path;
  if (normalized.startsWith('/')) {
    normalized = normalized.slice(1);
  }
  while (normalized.startsWith('./')) {
    normalized = normalized.slice(2);
  }
  const decodedPath = decode(normalized);
  if (!normalized || normalized.startsWith('../') || normalized.includes('/') || normalized.includes('\\')
    || normalized.includes('\0') || !decodedPath || decodedPath.includes('/') || decodedPath.includes('\\')
    || decodedPath.split(/[\\/]/).includes('..')) {
    return { kind: 'unsafe' };
  }

  const rawBase = normalized.replace(/\.(?:md|html)$/i, '');
  const decodedBase = decode(rawBase) ?? rawBase;
  const sourceName = `${decodedBase}.md`;
  const targetName = pages ? canonicalName(pages, sourceName) : undefined;
  const canonicalBase = targetName?.replace(/\.md$/i, '');
  const outputBase = targetName && canonicalBase && decodedBase !== canonicalBase
    ? encodePathname(canonicalBase)
    : rawBase;
  return {
    kind: 'page',
    path: normalized,
    decodedPath: sourceName,
    ...(targetName ? { targetName } : {}),
    exists: Boolean(targetName),
    outputPath: `${outputBase}.html`,
  };
}

function parseMediaPath(path: string, assets?: ReadonlySet<string>): ParsedPath {
  const match = /^(?:(\.\.\/|\.\/|\/)?)files\/(.*)$/.exec(path);
  if (!match) {
    if (path.startsWith('../') || path.includes('/../') || path.startsWith('/') || path.includes('\\')) {
      return { kind: 'unsafe' };
    }
    return { kind: 'other' };
  }
  const rawRest = match[2] ?? '';
  const decodedRest = decode(rawRest);
  if (!rawRest || !decodedRest || rawRest.includes('\\') || rawRest.includes('\0')
    || decodedRest.startsWith('/') || decodedRest.includes('\\')
    || decodedRest.split('/').includes('..')) {
    return { kind: 'unsafe' };
  }
  const targetName = assets ? canonicalName(assets, decodedRest) : undefined;
  const outputRest = targetName && targetName !== decodedRest ? encodeAssetPath(targetName) : rawRest;
  return {
    kind: 'media',
    rawRest,
    decodedRest,
    ...(targetName ? { targetName } : {}),
    exists: Boolean(targetName),
    outputPath: `files/${outputRest}`,
  };
}

function recordDiagnostic(
  context: RenderContext,
  category: DiagnosticCategory,
  target: string,
  href: string,
  fragment?: string,
): void {
  const diagnostic: RenderDiagnostic = {
    category,
    source: context.sourceName,
    target,
    href,
  };
  if (fragment !== undefined) {
    diagnostic.fragment = fragment;
  }
  context.diagnostics.push(diagnostic);
}

function rejectUnsafe(element: Element, attribute: string, value: string, context?: RenderContext): void {
  element.removeAttribute(attribute);
  if (context) {
    recordDiagnostic(context, 'unsafe-url', value, value);
  }
}

function rewriteLink(element: Element, context?: RenderContext): void {
  const original = element.getAttribute('href');
  if (original === null) {
    return;
  }
  const scheme = externalScheme(original);
  if (scheme) {
    if (scheme === 'protocol-relative' || scheme === 'http' || scheme === 'https' || scheme === 'mailto') {
      return;
    }
    rejectUnsafe(element, 'href', original, context);
    return;
  }

  const parts = splitUrl(original);
  const parsed = parsePagePath(parts.path, context?.corpus.pages);
  if (parsed.kind === 'other') {
    return;
  }
  if (parsed.kind === 'unsafe') {
    rejectUnsafe(element, 'href', original, context);
    return;
  }
  if (parsed.kind !== 'page') {
    return;
  }

  element.setAttribute('href', `${parsed.outputPath}${parts.suffix}`);
  if (context && !parsed.exists) {
    element.classList.add('red-link');
    recordDiagnostic(context, 'missing-page', parsed.decodedPath, original);
  }
}

function rewriteMedia(element: Element, attribute: string, context?: RenderContext): void {
  const original = element.getAttribute(attribute);
  if (original === null) {
    return;
  }
  const scheme = externalScheme(original);
  if (scheme) {
    if (scheme === 'protocol-relative' || scheme === 'http' || scheme === 'https') {
      return;
    }
    rejectUnsafe(element, attribute, original, context);
    return;
  }

  const parts = splitUrl(original);
  const parsed = parseMediaPath(parts.path, context?.corpus.assets);
  if (parsed.kind === 'other') {
    return;
  }
  if (parsed.kind === 'unsafe') {
    rejectUnsafe(element, attribute, original, context);
    return;
  }
  if (parsed.kind !== 'media') {
    return;
  }

  element.setAttribute(attribute, `${parsed.outputPath}${parts.suffix}`);
  if (context && !parsed.exists) {
    recordDiagnostic(context, 'missing-media', parsed.decodedRest, original);
  }
}

export function transformUrls(document: Document, context?: RenderContext): void {
  for (const anchor of Array.from(document.querySelectorAll('a[href]'))) {
    rewriteLink(anchor, context);
  }
  for (const image of Array.from(document.querySelectorAll('img[src], source[src]'))) {
    const attribute = image.hasAttribute('src') ? 'src' : 'data-src';
    rewriteMedia(image, attribute, context);
  }
  for (const element of Array.from(document.querySelectorAll('[data-src]'))) {
    if (!element.hasAttribute('src')) {
      rewriteMedia(element, 'data-src', context);
    }
  }
}

export function internalPageReference(
  href: string,
  sourceName: string,
  pages: ReadonlySet<string>,
): InternalReference | undefined {
  if (externalScheme(href)) {
    return undefined;
  }
  const parts = splitUrl(href);
  if (!parts.path) {
    if (!parts.fragment) {
      return undefined;
    }
    return {
      source: sourceName,
      target: sourceName,
      fragment: decode(parts.fragment) ?? parts.fragment,
      href,
    };
  }
  const parsed = parsePagePath(parts.path, pages);
  if (parsed.kind !== 'page' || !parsed.targetName || !parts.fragment) {
    return undefined;
  }
  return {
    source: sourceName,
    target: parsed.targetName,
    fragment: decode(parts.fragment) ?? parts.fragment,
    href,
  };
}

export function inspectRenderedPage(html: string, sourceName: string, pages: ReadonlySet<string>): PageInspection {
  const dom = new JSDOM(`<body>${html}</body>`);
  const { document } = dom.window;
  const ids = new Set<string>();
  for (const element of Array.from(document.querySelectorAll('[id]'))) {
    const id = element.getAttribute('id');
    if (id) {
      ids.add(id);
    }
  }
  for (const anchor of Array.from(document.querySelectorAll('a[name]'))) {
    const name = anchor.getAttribute('name');
    if (name) {
      ids.add(name);
    }
  }
  const headings = Array.from(document.querySelectorAll('h1, h2, h3, h4, h5, h6')).map((heading) => ({
    id: heading.id,
    text: heading.textContent?.trim() ?? '',
  }));
  const references: InternalReference[] = [];
  for (const anchor of Array.from(document.querySelectorAll('a[href]'))) {
    const href = anchor.getAttribute('href');
    if (href === null) {
      continue;
    }
    const reference = internalPageReference(href, sourceName, pages);
    if (reference) {
      references.push(reference);
    }
  }
  const inspection = { name: sourceName, ids, headings, references };
  dom.window.close();
  return inspection;
}

export function diagnoseUnresolvedFragments(inspections: readonly PageInspection[]): RenderDiagnostic[] {
  const idsByPage = new Map(inspections.map((inspection) => [inspection.name, inspection.ids]));
  const diagnostics: RenderDiagnostic[] = [];
  for (const inspection of inspections) {
    for (const reference of inspection.references) {
      if (idsByPage.get(reference.target)?.has(reference.fragment)) {
        continue;
      }
      const diagnostic: RenderDiagnostic = {
        category: 'unresolved-fragment',
        source: reference.source,
        target: reference.target,
        href: reference.href,
        fragment: reference.fragment,
      };
      diagnostics.push(diagnostic);
    }
  }
  return diagnostics;
}

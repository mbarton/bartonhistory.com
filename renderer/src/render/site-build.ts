import {
  copyFileSync,
  existsSync,
  lstatSync,
  mkdirSync,
  readFileSync,
  readdirSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { basename, dirname, join, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { JSDOM } from 'jsdom';
import { addLegacyAliases, findLegacyAliases } from './anchors.js';
import type { LegacyPage } from './anchors.js';
import { parseFrontMatter } from './frontmatter.js';
import { diagnoseUnresolvedFragments } from './links.js';
import { inspectRenderedPage } from './link-inspection.js';
import { renderEditorTemplate } from './editor-template.js';
import { renderMarkdown } from './markdown.js';
import { renderTemplate } from './template.js';
import type { PageFrontMatter, RenderContext, RenderDiagnostic } from './types.js';

const rendererDir = fileURLToPath(new URL('../../', import.meta.url));
const defaultRootDir = resolve(rendererDir, '..');

export interface BuildOptions {
  rootDir?: string;
  outputDir?: string;
  reportPath?: string;
}

export interface BuildReport {
  manifest: string[];
  pages: Array<{ source: string; output: string }>;
  assets: number;
  staticAssets: number;
  diagnostics: RenderDiagnostic[];
  failures: string[];
  reportPath: string;
}

interface SourcePage {
  name: string;
  data: PageFrontMatter;
  body: string;
}

function compareNames(left: string, right: string): number {
  return left < right ? -1 : left > right ? 1 : 0;
}

function outputName(sourceName: string): string {
  if (sourceName !== basename(sourceName) || sourceName.includes('/') || sourceName.includes('\\')
    || sourceName.includes('\0') || sourceName === '.' || sourceName === '..') {
    throw new Error(`Unsafe Markdown output name: ${sourceName}`);
  }
  const base = sourceName.slice(0, -3);
  if (!base || base === '.' || base === '..') {
    throw new Error(`Unsafe Markdown output name: ${sourceName}`);
  }
  return `${base}.html`;
}

function manifestFor(markdownDir: string): string[] {
  const names = readdirSync(markdownDir, { withFileTypes: true })
    .filter((entry) => entry.isFile() && entry.name.endsWith('.md'))
    .map((entry) => entry.name)
    .sort(compareNames);
  const destinations = new Map<string, string>();
  for (const name of names) {
    const output = outputName(name).toLowerCase();
    const previous = destinations.get(output);
    if (previous) {
      throw new Error(`Output collision between ${previous} and ${name}`);
    }
    destinations.set(output, name);
  }
  return names;
}

function collectFiles(directory: string, prefix = ''): string[] {
  if (!existsSync(directory)) {
    return [];
  }
  const files: string[] = [];
  const entries = readdirSync(directory, { withFileTypes: true }).sort((left, right) => compareNames(left.name, right.name));
  for (const entry of entries) {
    const absolute = join(directory, entry.name);
    const relative = prefix ? `${prefix}/${entry.name}` : entry.name;
    const stat = lstatSync(absolute);
    if (stat.isSymbolicLink()) {
      throw new Error(`Symbolic links are not supported in static assets: ${absolute}`);
    }
    if (stat.isDirectory()) {
      files.push(...collectFiles(absolute, relative));
    } else if (stat.isFile()) {
      files.push(relative);
    }
  }
  return files.sort(compareNames);
}

function copyFiles(sourceDir: string, destinationDir: string, files: readonly string[]): number {
  for (const relative of files) {
    if (relative.startsWith('/') || relative.split('/').includes('..')) {
      throw new Error(`Unsafe asset path: ${relative}`);
    }
    const destination = join(destinationDir, ...relative.split('/'));
    if (!destination.startsWith(`${destinationDir}${sep}`)) {
      throw new Error(`Asset escapes output directory: ${relative}`);
    }
    mkdirSync(dirname(destination), { recursive: true });
    copyFileSync(join(sourceDir, ...relative.split('/')), destination);
  }
  return files.length;
}

function readLegacyPage(rootDir: string, sourceName: string): LegacyPage | undefined {
  const base = sourceName.slice(0, -3);
  for (const extension of ['.html', '.htm']) {
    const path = join(rootDir, `${base}${extension}`);
    if (!existsSync(path)) {
      continue;
    }
    const dom = new JSDOM(readFileSync(path, 'utf8'));
    const { document } = dom.window;
    const legacy: LegacyPage = {
      headings: Array.from(document.querySelectorAll('h1, h2, h3, h4, h5, h6')).map((heading) => ({
        id: heading.id,
        text: heading.textContent?.trim() ?? '',
        anchors: Array.from(heading.querySelectorAll('a[name]'))
          .map((anchor) => anchor.getAttribute('name'))
          .filter((name): name is string => Boolean(name)),
      })),
      anchors: Array.from(document.querySelectorAll('a[name], a[id]'))
        .map((anchor) => anchor.getAttribute('name') ?? anchor.getAttribute('id'))
        .filter((name): name is string => Boolean(name)),
    };
    dom.window.close();
    return legacy;
  }
  return undefined;
}

function writeReport(path: string, report: BuildReport): void {
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, `${JSON.stringify(report, null, 2)}\n`, 'utf8');
}

export function buildSite(options: BuildOptions = {}): BuildReport {
  const rootDir = resolve(options.rootDir ?? defaultRootDir);
  const outputDir = resolve(options.outputDir ?? join(rendererDir, 'dist'));
  const reportPath = resolve(options.reportPath ?? join(rendererDir, 'render-report.json'));
  if (reportPath === outputDir || reportPath.startsWith(`${outputDir}${sep}`)) {
    throw new Error('The render report must be written outside the deployed dist directory');
  }

  const markdownDir = join(rootDir, 'markdown');
  const filesDir = join(rootDir, 'files');
  const staticDir = join(rootDir, 'renderer', 'static');
  const manifest = manifestFor(markdownDir);
  for (const asset of ['editor/editor.js', 'editor/editor.css', 'map.js', 'figure-metadata.js']) {
    if (!existsSync(join(staticDir, ...asset.split('/')))) {
      throw new Error(`Missing browser asset ${asset}; run npm run build:browser`);
    }
  }
  const pageNames = new Set(manifest);
  const assetFiles = collectFiles(filesDir);
  const assetNames = new Set(assetFiles);
  const legacyPages = new Map<string, LegacyPage>();
  for (const name of manifest) {
    const legacy = readLegacyPage(rootDir, name);
    if (legacy) {
      legacyPages.set(name, legacy);
    }
  }

  const diagnostics: RenderDiagnostic[] = [];
  const initialPages: SourcePage[] = manifest.map((name) => {
    const parsed = parseFrontMatter(readFileSync(join(markdownDir, name), 'utf8'), name);
    const context: RenderContext = {
      sourceName: name,
      corpus: { pages: pageNames, assets: assetNames },
      diagnostics,
    };
    return { name, data: parsed.data, body: renderMarkdown(parsed.content, context) };
  });
  const initialInspections = initialPages.map((page) => inspectRenderedPage(page.body, page.name, pageNames));
  const referencedFragments = new Map<string, Set<string>>();
  for (const inspection of initialInspections) {
    for (const reference of inspection.references) {
      const fragments = referencedFragments.get(reference.target) ?? new Set<string>();
      fragments.add(reference.fragment);
      referencedFragments.set(reference.target, fragments);
    }
  }
  const aliases = new Map<string, Map<string, string[]>>();
  for (const inspection of initialInspections) {
    const pageAliases = findLegacyAliases(
      inspection.headings,
      legacyPages.get(inspection.name),
      referencedFragments.get(inspection.name) ?? new Set<string>(),
    );
    if (pageAliases.size > 0) {
      aliases.set(inspection.name, pageAliases);
    }
  }

  rmSync(outputDir, { recursive: true, force: true });
  mkdirSync(outputDir, { recursive: true });
  const finalBodies = new Map<string, string>();
  for (const page of initialPages) {
    const dom = new JSDOM(`<body>${page.body}</body>`);
    addLegacyAliases(dom.window.document, aliases.get(page.name));
    finalBodies.set(page.name, dom.window.document.body.innerHTML);
    dom.window.close();
  }
  const finalInspections = initialPages.map((page) => (
    inspectRenderedPage(finalBodies.get(page.name) ?? '', page.name, pageNames)
  ));
  diagnostics.push(...diagnoseUnresolvedFragments(finalInspections));

  const pages = initialPages.map((page) => {
    const output = outputName(page.name);
    const html = renderTemplate({
      ...page.data,
      body: finalBodies.get(page.name) ?? '',
      isHome: page.name === 'index.md',
    });
    writeFileSync(join(outputDir, output), html, 'utf8');
    return { source: page.name, output };
  });
  writeFileSync(join(outputDir, 'editor.html'), renderEditorTemplate(), 'utf8');

  const copiedAssets = copyFiles(filesDir, join(outputDir, 'files'), assetFiles);
  const staticFiles = collectFiles(staticDir);
  const copiedStaticAssets = staticFiles.length > 0
    ? copyFiles(staticDir, join(outputDir, 'static'), staticFiles)
    : 0;

  const report: BuildReport = {
    manifest,
    pages,
    assets: copiedAssets,
    staticAssets: copiedStaticAssets,
    diagnostics,
    failures: [],
    reportPath,
  };
  writeReport(reportPath, report);
  return report;
}

export interface LocationFrontMatter {
  lat: number;
  lon: number;
}

export interface PageFrontMatter {
  title: string;
  type: string;
  birth_year?: number;
  death_year?: number;
  location?: LocationFrontMatter;
}

export interface ParsedMarkdown {
  data: PageFrontMatter;
  content: string;
}

export interface ImageMetadata {
  credit?: string;
  license?: string;
  source?: string;
}

export type DiagnosticCategory = 'missing-page' | 'missing-media' | 'unresolved-fragment' | 'unsafe-url';

export interface RenderDiagnostic {
  category: DiagnosticCategory;
  source: string;
  target: string;
  href: string;
  fragment?: string;
}

export interface CorpusInfo {
  pages: ReadonlySet<string>;
  assets: ReadonlySet<string>;
}

export interface RenderContext {
  sourceName: string;
  corpus: CorpusInfo;
  diagnostics: RenderDiagnostic[];
  aliases?: ReadonlyMap<string, readonly string[]>;
}

export interface InternalReference {
  source: string;
  target: string;
  fragment: string;
  href: string;
}

export interface PageInspection {
  name: string;
  ids: Set<string>;
  headings: Array<{ id: string; text: string }>;
  references: InternalReference[];
}

export interface RenderPageOptions {
  isHome?: boolean;
  sourceName?: string;
  context?: RenderContext;
}

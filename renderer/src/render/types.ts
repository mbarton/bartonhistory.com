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

export interface RenderPageOptions {
  isHome?: boolean;
}

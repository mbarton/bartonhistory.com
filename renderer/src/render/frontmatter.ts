import matter from 'gray-matter';
import type { PageFrontMatter, ParsedMarkdown } from './types.js';

const ALLOWED_KEYS = new Set(['title', 'type', 'birth_year', 'death_year', 'location']);

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function fail(sourceName: string, message: string): Error {
  return new Error(`${sourceName}: ${message}`);
}

function readYear(value: unknown, key: string, sourceName: string): number | undefined {
  if (value === undefined) {
    return undefined;
  }
  if (typeof value !== 'number' || !Number.isInteger(value)) {
    throw fail(sourceName, `${key} must be an integer year`);
  }
  return value;
}

function readLocation(value: unknown, sourceName: string): PageFrontMatter['location'] {
  if (value === undefined) {
    return undefined;
  }
  if (!isRecord(value)) {
    throw fail(sourceName, 'location must contain lat and lon numbers');
  }
  if (Object.keys(value).some((key) => key !== 'lat' && key !== 'lon')) {
    throw fail(sourceName, 'location contains unknown fields');
  }
  if (typeof value.lat !== 'number' || !Number.isFinite(value.lat)
    || typeof value.lon !== 'number' || !Number.isFinite(value.lon)) {
    throw fail(sourceName, 'location lat and lon must be finite numbers');
  }
  return { lat: value.lat, lon: value.lon };
}

export function parseFrontMatter(source: string, sourceName = 'Markdown source'): ParsedMarkdown {
  let parsed: { data: Record<string, unknown>; content: string };
  try {
    parsed = matter(source) as { data: Record<string, unknown>; content: string };
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    throw fail(sourceName, `invalid front matter: ${message}`);
  }

  const data = parsed.data;
  const unknownKey = Object.keys(data).find((key) => !ALLOWED_KEYS.has(key));
  if (unknownKey) {
    throw fail(sourceName, `unknown front matter field: ${unknownKey}`);
  }
  if (typeof data.title !== 'string' || data.title.trim().length === 0) {
    throw fail(sourceName, 'title is required and must be a non-empty string');
  }
  if (typeof data.type !== 'string' || data.type.trim().length === 0) {
    throw fail(sourceName, 'type is required and must be a non-empty string');
  }

  const frontMatter: PageFrontMatter = { title: data.title, type: data.type };
  const birthYear = readYear(data.birth_year, 'birth_year', sourceName);
  const deathYear = readYear(data.death_year, 'death_year', sourceName);
  const location = readLocation(data.location, sourceName);
  if (birthYear !== undefined) {
    frontMatter.birth_year = birthYear;
  }
  if (deathYear !== undefined) {
    frontMatter.death_year = deathYear;
  }
  if (location !== undefined) {
    frontMatter.location = location;
  }

  return { data: frontMatter, content: parsed.content };
}

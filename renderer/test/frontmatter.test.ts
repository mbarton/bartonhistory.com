import { describe, expect, it } from 'vitest';
import { parseFrontMatter } from '../src/render/frontmatter.js';

describe('front matter', () => {
  it('parses required and optional person and place fields', () => {
    const person = parseFrontMatter(`---\ntitle: "Alice"\ntype: person\nbirth_year: 1862\ndeath_year: 1900\n---\nBody`);
    expect(person.data).toEqual({ title: 'Alice', type: 'person', birth_year: 1862, death_year: 1900 });
    expect(person.content).toBe('Body');

    const place = parseFrontMatter(`---\ntitle: "Ivegill"\ntype: place\nlocation:\n  lat: 54.778663\n  lon: -2.908394\n---\nBody`);
    expect(place.data.location).toEqual({ lat: 54.778663, lon: -2.908394 });
  });

  it('rejects missing required fields and malformed optional fields', () => {
    expect(() => parseFrontMatter('---\ntype: page\n---\nBody')).toThrow(/title is required/);
    expect(() => parseFrontMatter('---\ntitle: "Alice"\n---\nBody')).toThrow(/type is required/);
    expect(() => parseFrontMatter('---\ntitle: "Alice"\ntype: person\nbirth_year: soon\n---\nBody')).toThrow(/integer year/);
    expect(() => parseFrontMatter('---\ntitle: "Place"\ntype: place\nlocation:\n  lat: nope\n  lon: 2\n---\nBody')).toThrow(/finite numbers/);
  });

  it('rejects unknown fields instead of silently dropping them', () => {
    expect(() => parseFrontMatter('---\ntitle: "Page"\ntype: page\nunknown: value\n---\nBody')).toThrow(/unknown front matter field/);
  });
});

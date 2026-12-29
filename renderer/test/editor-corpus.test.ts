import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { splitEditorSource } from '../editor/frontmatter.js';
import { parseMarkdown, serializeMarkdown } from '../editor/markdown.js';

const corpusDir = fileURLToPath(new URL('../../markdown/', import.meta.url));

describe('editor corpus compatibility', () => {
  it('parses and serializes every Markdown source without leaking protection tokens', () => {
    const names = readdirSync(corpusDir).filter((name) => name.endsWith('.md'));
    expect(names.length).toBeGreaterThan(0);
    for (const name of names) {
      const source = splitEditorSource(readFileSync(join(corpusDir, name), 'utf8')).body;
      const output = serializeMarkdown(parseMarkdown(source));
      expect(output, name).not.toContain('BARTONHISTORY_EDITOR_DIRECTIVE_');
    }
  }, 30_000);
});

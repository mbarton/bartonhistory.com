export interface EditorSource {
  frontMatter: string;
  body: string;
  title: string;
}

function nextLineEnd(source: string, start: number): number {
  const newline = source.indexOf('\n', start);
  return newline === -1 ? source.length : newline + 1;
}

function titleFromFrontMatter(frontMatter: string): string {
  const match = /^title:[ \t]*(.*?)[ \t]*\r?$/m.exec(frontMatter);
  if (!match) {
    return '';
  }
  const value = match[1] ?? '';
  if (value.startsWith('"') && value.endsWith('"')) {
    try {
      return JSON.parse(value) as string;
    } catch {
      return value.slice(1, -1);
    }
  }
  if (value.startsWith("'") && value.endsWith("'")) {
    return value.slice(1, -1).replace(/''/g, "'");
  }
  return value;
}

export function splitEditorSource(source: string): EditorSource {
  const opening = /^---[ \t]*\r?\n/.exec(source);
  if (!opening) {
    return { frontMatter: '', body: source, title: '' };
  }

  let cursor = opening[0].length;
  while (cursor < source.length) {
    const end = nextLineEnd(source, cursor);
    const line = source.slice(cursor, end).replace(/\r?\n$/, '');
    if (/^(?:---|\.\.\.)[ \t]*\r?$/.test(line)) {
      const frontMatter = source.slice(0, end);
      return {
        frontMatter,
        body: source.slice(end),
        title: titleFromFrontMatter(frontMatter),
      };
    }
    cursor = end;
  }

  return { frontMatter: '', body: source, title: '' };
}

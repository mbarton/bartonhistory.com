const HTML_ESCAPES: Record<string, string> = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;',
};

export function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (character) => HTML_ESCAPES[character] ?? character);
}

export function parseAttributes(input: string): Record<string, string> {
  const attributes: Record<string, string> = {};
  let index = 0;

  while (index < input.length) {
    while (index < input.length && /\s/.test(input[index] ?? '')) {
      index += 1;
    }
    if (index >= input.length) {
      break;
    }

    const keyMatch = /^[A-Za-z_][A-Za-z0-9_.:-]*/.exec(input.slice(index));
    if (!keyMatch) {
      throw new Error(`Invalid attribute at position ${index}`);
    }
    const key = keyMatch[0];
    index += key.length;

    while (input[index] === ' ' || input[index] === '\t') {
      index += 1;
    }
    if (input[index] !== '=') {
      throw new Error(`Expected = after attribute ${key}`);
    }
    index += 1;
    while (input[index] === ' ' || input[index] === '\t') {
      index += 1;
    }

    const quote = input[index];
    if (quote === '"' || quote === "'") {
      index += 1;
      let value = '';
      let closed = false;
      while (index < input.length) {
        const character = input[index];
        if (character === '\\' && index + 1 < input.length) {
          value += input[index + 1];
          index += 2;
          continue;
        }
        if (character === quote) {
          closed = true;
          index += 1;
          break;
        }
        value += character;
        index += 1;
      }
      if (!closed) {
        throw new Error(`Unclosed value for attribute ${key}`);
      }
      attributes[key] = value;
      continue;
    }

    const valueStart = index;
    while (index < input.length && !/\s/.test(input[index] ?? '')) {
      index += 1;
    }
    if (valueStart === index) {
      throw new Error(`Missing value for attribute ${key}`);
    }
    attributes[key] = input.slice(valueStart, index);
  }

  return attributes;
}

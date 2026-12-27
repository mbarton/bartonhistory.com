export interface LegacyHeading {
  id: string;
  text: string;
  anchors: string[];
}

export interface LegacyPage {
  headings: LegacyHeading[];
  anchors: string[];
}

function normalizeText(value: string): string {
  return value.replace(/\s+/g, ' ').trim().toLowerCase();
}

export function findLegacyAliases(
  headings: readonly { id: string; text: string }[],
  legacy: LegacyPage | undefined,
  referencedFragments: ReadonlySet<string>,
): Map<string, string[]> {
  const aliases = new Map<string, string[]>();
  if (!legacy || referencedFragments.size === 0) {
    return aliases;
  }

  const usedLegacyHeadings = new Set<number>();
  for (let headingIndex = 0; headingIndex < headings.length; headingIndex += 1) {
    const heading = headings[headingIndex];
    if (!heading?.id) {
      continue;
    }
    let legacyIndex = legacy.headings.findIndex((candidate, index) => (
      !usedLegacyHeadings.has(index) && normalizeText(candidate.text) === normalizeText(heading.text)
    ));
    if (legacyIndex === -1 && legacy.headings.length === headings.length) {
      legacyIndex = headingIndex;
    }
    if (legacyIndex === -1) {
      continue;
    }
    usedLegacyHeadings.add(legacyIndex);
    const legacyHeading = legacy.headings[legacyIndex];
    if (!legacyHeading) {
      continue;
    }
    const candidates = [legacyHeading.id, legacyHeading.text, ...legacyHeading.anchors];
    const pageAliases = [...new Set(candidates.filter((candidate) => (
      candidate && candidate !== heading.id && referencedFragments.has(candidate)
    )))];
    if (pageAliases.length > 0) {
      aliases.set(heading.id, pageAliases);
    }
  }
  return aliases;
}

export function addLegacyAliases(
  document: Document,
  aliases: ReadonlyMap<string, readonly string[]> | undefined,
): void {
  if (!aliases || aliases.size === 0) {
    return;
  }
  const existing = new Set<string>();
  for (const element of Array.from(document.querySelectorAll('[id]'))) {
    const id = element.getAttribute('id');
    if (id) {
      existing.add(id);
    }
  }
  for (const anchor of Array.from(document.querySelectorAll('a[name]'))) {
    const name = anchor.getAttribute('name');
    if (name) {
      existing.add(name);
    }
  }

  for (const [headingId, pageAliases] of aliases) {
    const heading = Array.from(document.querySelectorAll('h1, h2, h3, h4, h5, h6'))
      .find((candidate) => candidate.id === headingId);
    if (!heading?.parentNode) {
      continue;
    }
    for (const alias of pageAliases) {
      if (existing.has(alias)) {
        continue;
      }
      const anchor = document.createElement('a');
      anchor.setAttribute('id', alias);
      anchor.setAttribute('name', alias);
      heading.parentNode.insertBefore(anchor, heading);
      existing.add(alias);
    }
  }
}

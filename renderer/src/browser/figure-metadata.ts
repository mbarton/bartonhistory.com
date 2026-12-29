const initializedButtons = new WeakSet<HTMLButtonElement>();

function findDetails(root: ParentNode, id: string): HTMLElement | undefined {
  return Array.from(root.querySelectorAll<HTMLElement>('[id]')).find((element) => element.id === id);
}

export function enhanceFigureMetadata(root: ParentNode = document): void {
  for (const button of Array.from(root.querySelectorAll<HTMLButtonElement>('[data-metadata-toggle]'))) {
    if (initializedButtons.has(button)) {
      continue;
    }
    initializedButtons.add(button);
    button.addEventListener('click', () => {
      const controls = button.getAttribute('aria-controls');
      const details = controls ? findDetails(root, controls) : undefined;
      if (!details) {
        return;
      }
      const expanded = button.getAttribute('aria-expanded') === 'true';
      button.setAttribute('aria-expanded', String(!expanded));
      button.setAttribute('aria-label', expanded ? 'Show image credit and licence details' : 'Hide image credit and licence details');
      details.hidden = expanded;
    });
  }
}

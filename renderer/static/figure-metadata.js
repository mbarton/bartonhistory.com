document.querySelectorAll('[data-metadata-toggle]').forEach((button) => {
  button.addEventListener('click', () => {
    const controls = button.getAttribute('aria-controls');
    const details = controls ? document.getElementById(controls) : null;
    if (!details) {
      return;
    }
    const expanded = button.getAttribute('aria-expanded') === 'true';
    button.setAttribute('aria-expanded', String(!expanded));
    button.setAttribute('aria-label', expanded ? 'Show image credit and licence details' : 'Hide image credit and licence details');
    details.hidden = expanded;
  });
});

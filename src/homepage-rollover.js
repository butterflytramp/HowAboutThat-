(() => {
  const stack = document.querySelector('.home-fold-stack');
  if (!stack) return;

  const folds = [...stack.querySelectorAll(':scope > main > section')];
  folds.forEach(fold => {
    const origin = document.createElement('div');
    origin.setAttribute('data-fold-origin', '');
    origin.setAttribute('aria-hidden', 'true');
    fold.before(origin);
  });
  let frame = 0;

  function measure() {
    frame = 0;
    folds.forEach((fold, index) => {
      const top = Math.min(0, window.innerHeight - fold.getBoundingClientRect().height);
      fold.style.setProperty('--fold-pin-top', `${top}px`);
      fold.style.setProperty('--fold-layer', index);
    });
    stack.setAttribute('data-rollover-ready', '');
  }

  function scheduleMeasure() {
    if (!frame) frame = requestAnimationFrame(measure);
  }

  const observer = new ResizeObserver(scheduleMeasure);
  folds.forEach(fold => observer.observe(fold));
  window.addEventListener('resize', scheduleMeasure, { passive: true });
  document.fonts.ready.then(scheduleMeasure);
  measure();
})();

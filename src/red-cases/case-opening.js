(() => {
  const opening = document.querySelector('.case-opening');
  const header = document.querySelector('.case-study .site-header');
  if (!opening || !header) return;

  const stage = opening.querySelector('.case-opening-stage');
  const hero = opening.querySelector('.case-opening-cover');
  const intro = opening.querySelector('.case-opening-intro');
  const layout = opening.querySelector('.case-opening-layout');
  const desktopMotion = matchMedia('(min-width: 741px) and (prefers-reduced-motion: no-preference)');
  let frame = null;

  function paint() {
    frame = null;
    let heroBottom = hero.getBoundingClientRect().bottom;

    if (opening.hasAttribute('data-rollover')) {
      const height = stage.offsetHeight;
      const distance = Math.max(1, opening.offsetHeight - height);
      const progress = Math.max(0, Math.min(1, -opening.getBoundingClientRect().top / distance));
      const remaining = 1 - progress;
      stage.style.setProperty('--case-opening-inset', `${remaining * 100}%`);
      heroBottom = Math.min(heroBottom, stage.getBoundingClientRect().top + height * remaining);
    } else {
      heroBottom = Math.min(heroBottom, intro.getBoundingClientRect().top);
    }

    header.classList.toggle('is-past-cover', heroBottom <= header.getBoundingClientRect().height);
    header.style.setProperty('--case-cover-scrim', `${Math.max(0, Math.min(158, heroBottom))}px`);
  }

  function queuePaint() {
    if (frame === null) frame = requestAnimationFrame(paint);
  }

  function measure() {
    const available = Math.min(hero.getBoundingClientRect().height, window.innerHeight);
    const fits = layout.getBoundingClientRect().height <= available;
    opening.toggleAttribute('data-rollover', desktopMotion.matches && fits && !document.body.hasAttribute('data-natural-artwork') && !intro.hasAttribute('data-expanded'));
    queuePaint();
  }

  if ('ResizeObserver' in window) {
    const observer = new ResizeObserver(measure);
    observer.observe(layout);
    observer.observe(hero);
  }
  desktopMotion.addEventListener('change', measure);
  addEventListener('resize', measure, { passive: true });
  addEventListener('pageshow', measure);
  addEventListener('scroll', queuePaint, { passive: true });
  measure();
})();

(() => {
  const intro = document.querySelector('.case-opening-intro');
  const story = intro?.querySelector('.case-opening-story');
  const paragraphs = Array.from(story?.querySelectorAll(':scope > p') || []);
  if (!paragraphs.length) return;

  const preview = document.createElement('div');
  preview.className = 'case-summary-text';
  preview.textContent = paragraphs.map(p => p.textContent.trim()).join(' ');
  const full = document.createElement('div');
  full.className = 'case-story-full';
  full.id = 'full-case-story';
  full.hidden = true;
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'case-story-button';
  button.textContent = 'Read more';
  button.setAttribute('aria-controls', full.id);
  button.setAttribute('aria-expanded', 'false');
  paragraphs[0].before(preview, full, button);
  full.append(...paragraphs);
  intro.dataset.summary = '';

  function measureSummary() {
    if (full.hidden) button.hidden = preview.scrollHeight <= preview.clientHeight + 1;
  }
  button.addEventListener('click', () => {
    const top = story.getBoundingClientRect().top;
    const expand = full.hidden;
    preview.hidden = expand;
    full.hidden = !expand;
    intro.toggleAttribute('data-expanded', expand);
    button.setAttribute('aria-expanded', String(expand));
    button.textContent = expand ? 'Read less' : 'Read more';
    // Recalculate the sticky cover before anchoring the start of the story.
    window.dispatchEvent(new Event('resize'));
    const delta = story.getBoundingClientRect().top - top;
    if (delta) window.scrollBy({top: delta, behavior: 'instant'});
    measureSummary();
  });
  new ResizeObserver(measureSummary).observe(preview);
  document.fonts.ready.then(measureSummary);
  measureSummary();
})();

// Keep large report plates out of the cover's download queue. Native lazy
// loading can fetch the full gallery while the sticky introduction settles.
(() => {
  const plates = document.querySelectorAll('img[data-art-src]');
  if (!plates.length) return;

  function load(plate) {
    if (!plate.hasAttribute('data-art-src')) return;
    plate.src = plate.dataset.artSrc;
    plate.removeAttribute('data-art-src');
  }

  if (!('IntersectionObserver' in window)) {
    plates.forEach(load);
    return;
  }
  function observePlates(margin) {
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        observer.unobserve(entry.target);
        load(entry.target);
      }
    }, {rootMargin: margin});
    document.querySelectorAll('img[data-art-src]').forEach(plate => observer.observe(plate));
    return observer;
  }

  // Start reading ahead only as the visitor moves through the introduction.
  let observer = observePlates('0px');
  window.addEventListener('scroll', () => {
    observer.disconnect();
    observer = observePlates('1000px 0px');
  }, {once: true, passive: true});
  window.addEventListener('beforeprint', () => {
    observer.disconnect();
    document.querySelectorAll('img[data-art-src]').forEach(load);
  }, {once: true});
})();

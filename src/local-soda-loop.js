(() => {
  const frame = document.querySelector('#project-local .image-main');
  const original = frame?.querySelector('img');
  if (!frame || !original) return;
  const assets = [
    ['gift-box', 'Local Soda gift box and colourful packaging', 'cover', '#f16a49'],
    ['pomelo', 'Local Soda illustrated Pomelo label', 'contain', '#fff', true],
    ['ginger-ale-photo', 'Local Soda Ginger Ale bottles and cocktail', 'contain', '#efa3bd'],
    ['orange', 'Local Soda illustrated Orange label', 'contain', '#fff', true],
    ['ginger-ale-label', 'Local Soda illustrated Ginger Ale label', 'contain', '#fff', true]
  ];
  frame.classList.add('local-loop');
  frame.setAttribute('role', 'group');
  frame.setAttribute('aria-label', 'Local Soda project images');
  original.classList.add('local-slide', 'is-active');
  const slides = [original];
  let ready = false, visible = false, current = 0, timer;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  frame.querySelector('figcaption span:last-child')?.remove();
  function sync() {
    clearTimeout(timer);
    if (!ready || !visible || document.hidden || reduced.matches) return;
    timer = setTimeout(() => {
      slides[current].classList.remove('is-active');
      slides[current].setAttribute('aria-hidden', 'true');
      current = (current + 1) % slides.length;
      slides[current].classList.add('is-active');
      slides[current].setAttribute('aria-hidden', 'false');
      sync();
    }, 1450);
  }
  async function loadSlides() {
    const results = await Promise.all(assets.map(async ([name, alt, fit, bg, label]) => {
      const img = new Image();
      img.alt = alt;
      img.className = `local-slide${label ? ' label-art' : ''}`;
      img.style.setProperty('--slide-fit', fit);
      img.style.setProperty('--slide-bg', bg);
      img.setAttribute('aria-hidden', 'true');
      img.src = `/assets/local-soda/${name}.webp`;
      try { await img.decode(); return img; } catch { return null; }
    }));
    results.filter(Boolean).forEach(img => { frame.insertBefore(img, frame.querySelector('figcaption')); slides.push(img); });
    ready = true;
    sync();
  }
  document.addEventListener('visibilitychange', sync);
  reduced.addEventListener('change', sync);
  new IntersectionObserver(entries => { visible = entries[0].isIntersecting; sync(); }, { threshold: 0.1 }).observe(frame);
  new IntersectionObserver((entries, observer) => {
    if (!entries[0].isIntersecting) return;
    observer.disconnect();
    loadSlides();
  }, { rootMargin: '900px' }).observe(frame);
})();

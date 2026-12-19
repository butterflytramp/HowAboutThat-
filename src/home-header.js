(() => {
  const header = document.querySelector('[data-home-header]');
  const hero = document.querySelector('.studio-hero');
  if (!header || !hero) return;

  const canShrink = header.hasAttribute('data-compact-on-scroll');
  const collapseAt = 64;
  const expandAt = 24;

  function updateHeader() {
    if (canShrink) {
      const threshold = header.classList.contains('is-slim') ? expandAt : collapseAt;
      header.classList.toggle('is-slim', window.scrollY > threshold);
    }

    const heroBottom = hero.getBoundingClientRect().bottom;
    const headerBottom = header.getBoundingClientRect().bottom;
    header.classList.toggle('is-past-hero', heroBottom <= headerBottom);
  }

  window.addEventListener('scroll', updateHeader, { passive: true });
  window.addEventListener('pageshow', updateHeader);
  new ResizeObserver(updateHeader).observe(hero);
  updateHeader();
})();

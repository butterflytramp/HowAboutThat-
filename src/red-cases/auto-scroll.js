(() => {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  for (const section of document.querySelectorAll('.case-auto-scroll')) {
    const windowEl = section.querySelector('.case-auto-scroll-window');
    const track = section.querySelector('.case-auto-scroll-track');
    if (!windowEl || !track) continue;
    const originals = [...track.children];
    for (const item of originals) {
      const copy = item.cloneNode(true);
      copy.setAttribute('aria-hidden', 'true');
      copy.querySelectorAll('img').forEach(img => { img.alt = ''; });
      track.append(copy);
    }
    let paused = false;
    let last = 0;
    const pause = () => { paused = true; };
    const resume = () => { paused = false; last = 0; };
    section.addEventListener('pointerenter', pause);
    section.addEventListener('pointerleave', resume);
    section.addEventListener('focusin', pause);
    section.addEventListener('focusout', resume);
    section.addEventListener('touchstart', pause, { passive: true });
    section.addEventListener('touchend', resume, { passive: true });
    const tick = time => {
      if (!paused && last) {
        const first = originals[0];
        const duplicate = track.children[originals.length];
        const cycle = duplicate.offsetLeft - first.offsetLeft;
        if (cycle > 0) windowEl.scrollLeft = (windowEl.scrollLeft + Math.min((time - last) * .045, 3)) % cycle;
      }
      last = time;
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }
})();

(() => {
  const banner = document.querySelector('.kula-logo');
  if (!banner) return;
  const video = banner.querySelector('video');
  const button = banner.querySelector('button');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let pausedByUser = false;
  let explicitlyPlaying = false;
  let visible = false;

  function update() {
    if (!visible || document.hidden || pausedByUser || (reduced.matches && !explicitlyPlaying)) {
      video.pause();
      return;
    }
    video.muted = true;
    video.play().catch(() => {
      if (!video.paused) return;
      button.textContent = '▶';
      button.setAttribute('aria-label', 'Play Kula logo animation');
    });
  }

  video.addEventListener('playing', () => {
    video.hidden = false;
    button.textContent = 'Ⅱ';
    button.setAttribute('aria-label', 'Pause Kula logo animation');
  });
  video.addEventListener('pause', () => {
    button.textContent = '▶';
    button.setAttribute('aria-label', 'Play Kula logo animation');
  });
  video.addEventListener('error', () => {
    video.hidden = true;
    button.hidden = true;
  });
  button.hidden = false;
  button.addEventListener('click', () => {
    pausedByUser = !video.paused;
    explicitlyPlaying = !pausedByUser;
    update();
  });
  reduced.addEventListener('change', () => {
    explicitlyPlaying = false;
    if (reduced.matches) video.hidden = true;
    update();
  });
  document.addEventListener('visibilitychange', update);
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      update();
    }, { threshold: 0.15 }).observe(banner);
  } else {
    visible = true;
    update();
  }
})();

(() => {
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const connection = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
  for (const figure of document.querySelectorAll('figure[data-studio-loop]')) {
    const video = figure.querySelector('video[data-src]');
    if (!video) continue;
    let visible = !('IntersectionObserver' in window);
    let pending = false;
    let failed = false;
    video.defaultMuted = true;
    video.muted = true;
    video.playsInline = true;
    function prefersStill() { return motion.matches || !!connection?.saveData; }
    function allowed() { return visible && !document.hidden && !prefersStill() && !failed; }
    function update() {
      if (!allowed()) {
        video.pause();
        if (prefersStill()) figure.classList.remove('studio-loop--ready');
        return;
      }
      if (pending || !video.paused) return;
      if (!video.getAttribute('src')) video.src = video.dataset.src;
      pending = true;
      Promise.resolve(video.play()).catch(() => {
        // Autoplay restrictions leave the original photo visible.
        figure.classList.remove('studio-loop--ready');
      }).finally(() => {
        pending = false;
        if (!allowed()) video.pause();
      });
    }
    video.addEventListener('playing', () => {
      if (allowed()) figure.classList.add('studio-loop--ready');
      else video.pause();
    });
    video.addEventListener('error', () => {
      failed = true;
      figure.classList.remove('studio-loop--ready');
    });
    if ('IntersectionObserver' in window) {
      const observer = new IntersectionObserver(([entry]) => {
        visible = entry.isIntersecting && entry.intersectionRatio >= 0.15;
        update();
      }, { threshold: [0, .15] });
      observer.observe(figure);
    }
    document.addEventListener('visibilitychange', update);
    motion.addEventListener?.('change', update);
    connection?.addEventListener?.('change', update);
    update();
  }
})();

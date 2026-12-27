(() => {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  document.querySelectorAll('.kula-video').forEach(banner => {
    const video = banner.querySelector('video');
    let visible = false;

    // Match the margins to the decoded frame, including browser colour conversion.
    function matchGreen() {
      if (!banner.classList.contains('kula-logo') || !video.videoWidth) return;
      try {
        const canvas = document.createElement('canvas');
        canvas.width = canvas.height = 1;
        const context = canvas.getContext('2d', { willReadFrequently: true });
        context.drawImage(video, 0, 0, 1, 1, 0, 0, 1, 1);
        const [r, g, b] = context.getImageData(0, 0, 1, 1).data;
        banner.style.setProperty('--kula-logo-green', `rgb(${r} ${g} ${b})`);
      } catch (_) {
        // The original green remains the fallback if frame sampling is unavailable.
      }
    }

    function update() {
      if (!visible || document.hidden || reduced.matches) {
        video.pause();
        if (reduced.matches) {
          video.hidden = true;
          banner.style.removeProperty('--kula-logo-green');
        }
        return;
      }
      video.muted = true;
      video.play().catch(() => {});
    }

    video.addEventListener('playing', () => {
      matchGreen();
      video.hidden = false;
    });
    video.addEventListener('error', () => {
      video.hidden = true;
      banner.style.removeProperty('--kula-logo-green');
    });
    reduced.addEventListener('change', update);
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
  });
})();

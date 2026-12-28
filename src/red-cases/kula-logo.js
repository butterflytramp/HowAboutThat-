(() => {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  document.querySelectorAll('.kula-video').forEach(banner => {
    const video = banner.querySelector('video');
    let visible = false;
    let frameRequest;
    let edgeCanvas;
    let edgeContext;
    const extendFrameEdges = banner.classList.contains('kula-pillars') || banner.classList.contains('kula-trendspotting');

    function matchFrameEdges() {
      if (!extendFrameEdges || !video.videoWidth) return;
      try {
        if (!edgeCanvas) {
          edgeCanvas = document.createElement('canvas');
          edgeCanvas.width = 2;
          edgeCanvas.height = 32;
          edgeContext = edgeCanvas.getContext('2d', { willReadFrequently: true });
        }
        edgeContext.drawImage(video, 0, 0, 1, video.videoHeight, 0, 0, 1, 32);
        edgeContext.drawImage(video, video.videoWidth - 1, 0, 1, video.videoHeight, 1, 0, 1, 32);
        const pixels = edgeContext.getImageData(0, 0, 2, 32).data;
        for (let side = 0; side < 2; side++) {
          const counts = new Map();
          let colour;
          let most = 0;
          for (let y = 0; y < 32; y++) {
            const i = (y * 2 + side) * 4;
            const value = `rgb(${pixels[i]} ${pixels[i + 1]} ${pixels[i + 2]})`;
            const count = (counts.get(value) || 0) + 1;
            counts.set(value, count);
            if (count > most) { most = count; colour = value; }
          }
          banner.style.setProperty(side ? '--kula-frame-right' : '--kula-frame-left', colour);
        }
      } catch (_) {
        // Preserve the poster colour when frame sampling is unavailable.
      }
    }

    function followFrame() {
      matchFrameEdges();
      frameRequest = video.requestVideoFrameCallback(followFrame);
    }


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
          banner.style.removeProperty('--kula-frame-left');
          banner.style.removeProperty('--kula-frame-right');
        }
        return;
      }
      video.muted = true;
      video.play().catch(() => {});
    }

    video.addEventListener('loadeddata', matchFrameEdges);
    video.addEventListener('timeupdate', () => {
      if (!video.requestVideoFrameCallback) matchFrameEdges();
    });
    video.addEventListener('playing', () => {
      matchGreen();
      matchFrameEdges();
      if (extendFrameEdges && video.requestVideoFrameCallback && frameRequest === undefined) {
        frameRequest = video.requestVideoFrameCallback(followFrame);
      }
      video.hidden = false;
    });
    video.addEventListener('pause', () => {
      if (frameRequest !== undefined) video.cancelVideoFrameCallback(frameRequest);
      frameRequest = undefined;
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

(() => {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');

  document.querySelectorAll('.kula-video').forEach(banner => {
    const video = banner.querySelector('video');
    const poster = banner.querySelector('.plate-art');
    const canvas = document.createElement('canvas');
    canvas.className = 'kula-video-surface';
    canvas.setAttribute('aria-hidden', 'true');
    canvas.hidden = true;
    banner.append(canvas);
    const context = canvas.getContext('2d', { alpha: false, colorSpace: 'srgb' });
    if (!context) return;

    const edges = document.createElement('canvas');
    edges.width = 2;
    edges.height = 32;
    const edgeContext = edges.getContext('2d', { willReadFrequently: true, colorSpace: 'srgb' });
    let visible = false;
    let frameRequest = null;
    let usingVideoFrames = false;

    function dominantColour(data, side) {
      const counts = new Map();
      let best = '#fff';
      let most = 0;
      for (let y = 0; y < 32; y++) {
        const i = (y * 2 + side) * 4;
        const colour = `rgb(${data[i]} ${data[i + 1]} ${data[i + 2]})`;
        const count = (counts.get(colour) || 0) + 1;
        counts.set(colour, count);
        if (count > most) { most = count; best = colour; }
      }
      return best;
    }

    function paint(source) {
      const sourceWidth = source.videoWidth || source.naturalWidth;
      const sourceHeight = source.videoHeight || source.naturalHeight;
      if (!sourceWidth || !sourceHeight || !banner.clientWidth || !banner.clientHeight) return false;
      try {
        const ratio = Math.min(window.devicePixelRatio || 1, 2);
        const width = Math.round(banner.clientWidth * ratio);
        const height = Math.round(banner.clientHeight * ratio);
        if (canvas.width !== width) canvas.width = width;
        if (canvas.height !== height) canvas.height = height;

        edgeContext.drawImage(source, 0, 0, 1, sourceHeight, 0, 0, 1, 32);
        edgeContext.drawImage(source, sourceWidth - 1, 0, 1, sourceHeight, 1, 0, 1, 32);
        const pixels = edgeContext.getImageData(0, 0, 2, 32).data;
        context.fillStyle = dominantColour(pixels, 0);
        context.fillRect(0, 0, Math.ceil(width / 2), height);
        context.fillStyle = dominantColour(pixels, 1);
        context.fillRect(Math.floor(width / 2), 0, Math.ceil(width / 2), height);

        const scale = Math.min(width / sourceWidth, height / sourceHeight);
        const drawWidth = sourceWidth * scale;
        const drawHeight = sourceHeight * scale;
        context.drawImage(source, (width - drawWidth) / 2, (height - drawHeight) / 2, drawWidth, drawHeight);
        // Frame and margins now use the same raster and colour conversion.
        banner.classList.add('has-video-surface');
        canvas.hidden = false;
        return true;
      } catch (_) {
        banner.classList.remove('has-video-surface');
        canvas.hidden = true;
        return false;
      }
    }

    function paintCurrent() {
      if (!reduced.matches && !video.hidden && video.readyState >= 2) paint(video);
      else paint(poster);
    }

    function stopFrames() {
      if (frameRequest === null) return;
      if (usingVideoFrames) video.cancelVideoFrameCallback(frameRequest);
      else cancelAnimationFrame(frameRequest);
      frameRequest = null;
    }

    function scheduleFrame() {
      if (frameRequest !== null || video.paused || !visible || document.hidden || reduced.matches) return;
      usingVideoFrames = typeof video.requestVideoFrameCallback === 'function';
      const next = () => {
        frameRequest = null;
        if (video.paused || !visible || document.hidden || reduced.matches) return;
        paint(video);
        scheduleFrame();
      };
      frameRequest = usingVideoFrames ? video.requestVideoFrameCallback(next) : requestAnimationFrame(next);
    }

    function update() {
      if (!visible || document.hidden || reduced.matches) {
        stopFrames();
        video.pause();
        if (reduced.matches) { video.hidden = true; paint(poster); }
        return;
      }
      video.muted = true;
      video.play().then(scheduleFrame).catch(() => paint(poster));
    }

    poster.addEventListener('load', () => { if (video.hidden) paint(poster); });
    if (poster.complete) paint(poster);
    video.addEventListener('playing', () => {
      video.hidden = false;
      paint(video);
      scheduleFrame();
    });
    video.addEventListener('pause', stopFrames);
    video.addEventListener('error', () => {
      stopFrames();
      video.hidden = true;
      paint(poster);
    });
    reduced.addEventListener('change', update);
    document.addEventListener('visibilitychange', update);
    new ResizeObserver(paintCurrent).observe(banner);
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(([entry]) => {
        visible = entry.isIntersecting;
        update();
      }, { threshold: 0.15 }).observe(banner);
    } else { visible = true; update(); }
  });
})();

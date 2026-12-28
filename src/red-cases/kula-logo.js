(() => {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');

  document.querySelectorAll('.kula-video').forEach(banner => {
    const video = banner.querySelector('video');
    const poster = banner.querySelector('.plate-art');
    if (!video || !poster) return;

    const canvas = document.createElement('canvas');
    canvas.className = 'kula-video-surface';
    canvas.setAttribute('aria-hidden', 'true');
    canvas.hidden = true;
    banner.append(canvas);
    const context = canvas.getContext('2d', { alpha: false, colorSpace: 'srgb' });
    const edgeCanvas = document.createElement('canvas');
    edgeCanvas.width = 2;
    edgeCanvas.height = 32;
    const edgeContext = edgeCanvas.getContext('2d', { willReadFrequently: true, colorSpace: 'srgb' });
    const changingBackground = banner.classList.contains('kula-pillars');
    let sampledSource = null;
    let colours = ['#fff', '#fff'];
    let visible = false;
    let frameRequest = null;
    let usingVideoFrames = false;

    function paint(source) {
      if (!context) return false;
      const sourceWidth = source.videoWidth || source.naturalWidth;
      const sourceHeight = source.videoHeight || source.naturalHeight;
      if (!sourceWidth || !sourceHeight || !banner.clientWidth || !banner.clientHeight) return false;
      try {
        const ratio = Math.min(window.devicePixelRatio || 1, 2);
        const width = Math.round(banner.clientWidth * ratio);
        const height = Math.round(banner.clientHeight * ratio);
        if (canvas.width !== width) canvas.width = width;
        if (canvas.height !== height) canvas.height = height;
        const scale = Math.min(width / sourceWidth, height / sourceHeight);
        const drawWidth = sourceWidth * scale;
        const drawHeight = sourceHeight * scale;
        const x = (width - drawWidth) / 2;
        const y = (height - drawHeight) / 2;

        // Background and artwork share one raster and one colour conversion.
        // The outer top corners stay clear of the moving artwork.
        if (sampledSource !== source || (changingBackground && source === video)) {
          edgeContext.drawImage(source, 0, 0, 1, 1, 0, 0, 1, 32);
          edgeContext.drawImage(source, sourceWidth - 1, 0, 1, 1, 1, 0, 1, 32);
          if (banner.classList.contains('kula-logo')) {
            edgeContext.drawImage(source, 0, 0, 1, sourceHeight, 0, 0, 1, 32);
            edgeContext.drawImage(source, sourceWidth - 1, 0, 1, sourceHeight, 1, 0, 1, 32);
          }
          const pixels = edgeContext.getImageData(0, 0, 2, 32).data;
          colours = [0, 1].map(side => {
            const counts = new Map();
            let best = '#fff', most = 0;
            for (let row = 0; row < 32; row++) {
              const i = (row * 2 + side) * 4;
              const colour = `rgb(${pixels[i]} ${pixels[i + 1]} ${pixels[i + 2]})`;
              const count = (counts.get(colour) || 0) + 1;
              counts.set(colour, count);
              if (count > most) { most = count; best = colour; }
            }
            return best;
          });
          sampledSource = source;
        }
        context.fillStyle = colours[0];
        context.fillRect(0, 0, Math.ceil(width / 2), height);
        context.fillStyle = colours[1];
        context.fillRect(Math.floor(width / 2), 0, Math.ceil(width / 2), height);
        context.drawImage(source, x, y, drawWidth, drawHeight);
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
    if ('ResizeObserver' in window) new ResizeObserver(paintCurrent).observe(banner);
    else window.addEventListener('resize', paintCurrent);
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(([entry]) => {
        visible = entry.isIntersecting;
        update();
      }, { threshold: 0.15 }).observe(banner);
    } else { visible = true; update(); }
  });
})();

(() => {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  for (const row of document.querySelectorAll('.local-films')) {
    const films = [...row.querySelectorAll('video')];
    const paused = new Set();
    let visible = false;

    function update() {
      for (const film of films) {
        if (!visible || document.hidden || reduced.matches || paused.has(film)) {
          film.pause();
        } else {
          film.play().catch(() => { /* Native controls allow manual playback. */ });
        }
      }
    }

    for (const film of films) {
      film.addEventListener('pause', () => {
        if (visible && !document.hidden && !reduced.matches && film.paused) paused.add(film);
      });
      film.addEventListener('play', () => paused.delete(film));
      film.addEventListener('volumechange', () => {
        if (!film.muted) films.forEach(other => {
          if (other !== film) other.muted = true;
        });
      });
    }

    new IntersectionObserver(([entry]) => {
      visible = entry.intersectionRatio >= .25;
      update();
    }, { threshold: .25 }).observe(row);
    reduced.addEventListener('change', update);
    document.addEventListener('visibilitychange', update);
  }
})();

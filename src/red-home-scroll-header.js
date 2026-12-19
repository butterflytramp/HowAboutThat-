(() => {
  const header = document.querySelector('[data-home-header]');
  if (!header) return;

  const menu = header.querySelector('#site-menu');
  const openingThreshold = 24;
  const directionThreshold = 12;
  const scrollPosition = () => {
    const viewport = document.scrollingElement;
    const scrollEnd = viewport.scrollHeight - viewport.clientHeight;
    return Math.max(0, Math.min(window.scrollY, scrollEnd));
  };

  let turningPoint = scrollPosition();
  let tuckedAway = turningPoint > openingThreshold;

  function updateVisibility() {
    const scroll = scrollPosition();
    if (scroll <= openingThreshold) {
      turningPoint = 0;
      tuckedAway = false;
    } else if (tuckedAway) {
      turningPoint = Math.max(turningPoint, scroll);
      if (turningPoint - scroll >= directionThreshold) {
        turningPoint = scroll;
        tuckedAway = false;
      }
    } else {
      turningPoint = Math.min(turningPoint, scroll);
      if (scroll - turningPoint >= directionThreshold) {
        turningPoint = scroll;
        tuckedAway = true;
      }
    }

    const hidden = tuckedAway && !menu.open && !header.querySelector(':focus-visible');
    header.classList.toggle('is-scroll-hidden', hidden);
    header.inert = hidden;
  }

  const afterFocusMoves = () => requestAnimationFrame(updateVisibility);
  header.addEventListener('focusout', afterFocusMoves);
  menu.addEventListener('close', afterFocusMoves);
  window.addEventListener('scroll', updateVisibility, { passive: true });
  window.addEventListener('pageshow', updateVisibility);
  updateVisibility();
})();

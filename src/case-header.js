const header = document.querySelector('.case-study .site-header');
const cover = document.querySelector('.case-main > .case-cover');

if (header && cover) {
  function syncCoverHeader() {
    const coverBottom = cover.getBoundingClientRect().bottom;
    const headerHeight = header.getBoundingClientRect().height;
    header.classList.toggle('is-past-cover', coverBottom <= headerHeight);
    header.style.setProperty('--case-cover-scrim', `${Math.max(0, Math.min(158, coverBottom))}px`);
  }

  window.addEventListener('scroll', syncCoverHeader, { passive: true });
  window.addEventListener('pageshow', syncCoverHeader);
  const resizeObserver = new ResizeObserver(syncCoverHeader);
  resizeObserver.observe(cover);
  resizeObserver.observe(header);
  syncCoverHeader();
}

const header = document.querySelector('.site-header');
function resizeHeader() {
  header.classList.toggle('is-slim', window.scrollY > 64);
}
window.addEventListener('scroll', resizeHeader, { passive: true });
resizeHeader();

const reel = document.querySelector('.reel video');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
if (!reducedMotion.matches) reel.play().catch(() => {});
reducedMotion.addEventListener('change', () => {
  if (reducedMotion.matches) reel.pause();
});
document.querySelector('#play').addEventListener('click', () => {
  reel.currentTime = 0;
  reel.muted = false;
  reel.play().catch(() => {
    // Leave native controls available if the browser declines playback.
    reel.controls = true;
  });
  reel.focus({preventScroll: true});
  reel.scrollIntoView({block: 'center', behavior: reducedMotion.matches ? 'instant' : 'smooth'});
});

// Keep the optional consent panel in the flow on this page only.
const consent = document.querySelector('.hat-analytics-consent');
if (consent) {
  reel.parentElement.after(consent);
  document.querySelectorAll('[data-analytics-preferences]').forEach(link => {
    link.addEventListener('click', () => consent.scrollIntoView({ block: 'center' }));
  });
}

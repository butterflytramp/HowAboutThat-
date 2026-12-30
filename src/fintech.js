const header = document.querySelector('.site-header');
function resizeHeader() {
  header.classList.toggle('is-slim', window.scrollY > 64);
}
window.addEventListener('scroll', resizeHeader, { passive: true });
resizeHeader();

const reel = document.querySelector('.reel video');
document.querySelector('#play').addEventListener('click', () => {
  reel.currentTime = 0;
  reel.muted = false;
  reel.play().catch(() => reel.focus());
  reel.focus();
});

// Keep the optional consent panel in the flow on this page only.
const consent = document.querySelector('.hat-analytics-consent');
if (consent) {
  reel.parentElement.after(consent);
  document.querySelectorAll('[data-analytics-preferences]').forEach(link => {
    link.addEventListener('click', () => consent.scrollIntoView({ block: 'center' }));
  });
}

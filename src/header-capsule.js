export function enableHeaderCapsule(header, onUpdate) {
  const collapseAt = 64;
  const expandAt = 24;

  header.setAttribute('data-compact-on-scroll', '');

  function update() {
    const threshold = header.classList.contains('is-slim') ? expandAt : collapseAt;
    header.classList.toggle('is-slim', window.scrollY > threshold);
    onUpdate?.();
  }

  window.addEventListener('scroll', update, { passive: true });
  window.addEventListener('pageshow', update);
  update();
  return update;
}

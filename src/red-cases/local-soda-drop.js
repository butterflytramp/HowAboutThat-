(() => {
  const stage = document.querySelector('.local-drop-stage');
  if (!stage || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const source = stage.querySelector('.local-drop-source');
  const target = source?.nextElementSibling;
  const bottle = stage.querySelector('.local-drop-cutout');
  if (!source || !target || !bottle) return;

  let queued = false;
  const update = () => {
    queued = false;
    const sourceTop = source.getBoundingClientRect().top + scrollY;
    const start = sourceTop - Math.max(0, (innerHeight - source.offsetHeight) / 2);
    const end = target.getBoundingClientRect().top + scrollY;
    const progress = Math.max(0, Math.min(1, (scrollY - start) / Math.max(1, end - start)));
    const eased = progress * progress * (3 - 2 * progress);
    const destination = target.offsetTop - source.offsetTop + target.offsetHeight * .02;
    const travel = Math.max(0, destination - bottle.offsetTop);
    stage.style.setProperty('--drop-y', `${Math.round(travel * eased)}px`);
  };
  const queue = () => {
    if (!queued) {
      queued = true;
      requestAnimationFrame(update);
    }
  };
  bottle.addEventListener('load', queue);
  stage.classList.add('is-animated');
  addEventListener('scroll', queue, { passive: true });
  addEventListener('resize', queue);
  queue();
})();

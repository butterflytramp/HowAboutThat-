(() => {
  const trigger = document.querySelector('.work-filter-trigger');
  const dialog = document.querySelector('.work-filter-dialog');
  const footer = document.querySelector('.inner-page-footer, .work-footer');
  const results = document.querySelector('.work-results');

  function updateTrigger() {
    const footerVisible = footer && footer.getBoundingClientRect().top < window.innerHeight;
    trigger.hidden = dialog.open || footerVisible;
  }

  trigger.addEventListener('click', () => {
    dialog.returnValue = '';
    dialog.showModal();
    document.documentElement.classList.add('work-filter-open');
    updateTrigger();
  });

  dialog.addEventListener('close', () => {
    document.documentElement.classList.remove('work-filter-open');
    if (dialog.returnValue === 'results') {
      document.querySelector('#all-work').scrollIntoView({ behavior: 'instant' });
    }
    updateTrigger();
    (trigger.hidden ? results : trigger).focus({ preventScroll: true });
  });

  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return;
    const bounds = dialog.getBoundingClientRect();
    if (event.clientX < bounds.left || event.clientX > bounds.right ||
        event.clientY < bounds.top || event.clientY > bounds.bottom) {
      dialog.close();
    }
  });

  const gallery = document.querySelector('#all-work');
  new ResizeObserver(updateTrigger).observe(gallery);
  window.addEventListener('scroll', updateTrigger, { passive: true });
  window.addEventListener('resize', updateTrigger);
  updateTrigger();
})();

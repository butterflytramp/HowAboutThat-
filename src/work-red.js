(() => {
  const header = document.querySelector('[data-scroll-menu]');
  const menu = header.querySelector('#site-menu');
  const title = document.getElementById('work-title');
  const titleClearance = 12;

  function updateMenu() {
    if (menu.open) return;

    const { top, bottom } = title.getBoundingClientRect();
    const headerBottom = header.offsetTop + header.offsetHeight;
    const titleInMenuArea = bottom > 0 && top < headerBottom + titleClearance;
    const show = window.scrollY > 64 && !titleInMenuArea;
    header.classList.toggle('is-title-passing', titleInMenuArea);
    header.classList.toggle('is-menu-visible', show);
    header.inert = !show;
  }

  window.addEventListener('scroll', updateMenu, { passive: true });
  window.addEventListener('resize', updateMenu);
  window.addEventListener('pageshow', updateMenu);
  menu.addEventListener('close', updateMenu);
  updateMenu();
})();

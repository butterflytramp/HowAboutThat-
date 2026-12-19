import('../case-header.js');

import('../header-capsule.js').then(({ enableHeaderCapsule }) => {
  const header = document.querySelector('.case-study[data-project] .site-header');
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
  enableHeaderCapsule(header, updateVisibility);
});

(() => {
  const link = document.querySelector('.next-project-link');
  if (!link || !window.hatCaseStudies) return;

  const current = document.body.dataset.project;
  const projects = window.hatCaseStudies.filter(project => project.slug !== current);
  if (!projects.length) return;

  const project = projects[Math.floor(Math.random() * projects.length)];
  link.href = project.href;
  link.setAttribute('aria-label', `View case study: ${project.name}`);
  link.querySelector('.next-project-description').textContent = project.subtitle;

  const title = link.querySelector('.next-project-title');
  title.setAttribute('aria-label', project.name);
  title.replaceChildren(...project.lines.map(line => {
    const element = document.createElement('span');
    element.textContent = line;
    return element;
  }));
  link.style.setProperty('--next-title-size', `${project.titleSize}vw`);
  link.style.setProperty('--next-mobile-title-size', `${project.mobileTitleSize}vw`);

  const image = link.querySelector('img');
  image.alt = project.imageAlt;
  image.addEventListener('error', () => {
    if (project.fallbackImage) image.src = project.fallbackImage;
  }, { once: true });
  image.src = project.image;
})();

(() => {
  const root = document.documentElement;
  const motion = matchMedia('(prefers-reduced-motion: no-preference)');
  const section = document.querySelector('.argument');
  const stage = section.querySelector('.pin');
  const grid = stage.querySelector('.versions');
  const survivor = grid.querySelector('.chosen');
  const rest = Array.from(grid.querySelectorAll('i:not(.chosen)'));
  const profiles = document.querySelector('.profiles');
  const portraits = [...document.querySelectorAll('.portrait')];
  const table = document.querySelector('.coverage table');
  const rows = Array.from(table.tBodies[0].rows, row => [...row.querySelectorAll('.on')]);
  const title = document.querySelector('.visit h2');
  const clamp = value => Math.max(0, Math.min(1, value));
  const ease = getComputedStyle(root).getPropertyValue('--ease').trim();
  const timing = new KeyframeEffect(null, [], { duration: 1, fill: 'both', easing: ease });
  const clock = new Animation(timing);
  function eased(t) {
    clock.currentTime = clamp(t);
    return timing.getComputedTiming().progress;
  }

  // Use the same random order going forward and backward during this visit.
  for (let i = rest.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [rest[i], rest[j]] = [rest[j], rest[i]];
  }
  let hidden = 0;
  let frame = 0;
  let geometry;

  // Measure the square at its original grid position, independent of its transform.
  function measure() {
    const area = stage.getBoundingClientRect();
    const bounds = grid.getBoundingClientRect();
    const side = (bounds.width - parseFloat(getComputedStyle(grid).columnGap) * 7) / 8;
    geometry = {
      travel: section.offsetHeight - area.height,
      x: area.left + area.width / 2 - bounds.left - survivor.offsetLeft - side / 2,
      y: area.top + area.height / 2 - bounds.top - survivor.offsetTop - side / 2,
      scale: (Math.max(area.width, area.height) + 6) / side
    };
    queuePaint();
  }

  function drawGrid(progress) {
    const count = Math.floor(clamp(progress / .68) * rest.length);
    while (hidden < count) rest[hidden++].style.opacity = '0';
    while (hidden > count) rest[--hidden].style.removeProperty('opacity');
    survivor.style.setProperty('--black-fill', eased((progress - .68) / .04));
    const t = eased((progress - .72) / .26);
    const {x, y, scale} = geometry;
    survivor.style.transform = t
      ? `translate(${x * t}px, ${y * t}px) scale(${1 + (scale - 1) * t})`
      : '';
  }

  function drawComparison(progress) {
    table.style.setProperty('--line', eased(progress / .22));
    // Each row starts at its first filled cell. The studio row crosses all six last.
    const starts = [.22, .36, .50, .62];
    const lengths = [.14, .14, .12, .38];
    rows.forEach((cells, i) => {
      const fill = eased((progress - starts[i]) / lengths[i]) * cells.length;
      cells.forEach((cell, j) => cell.style.setProperty('--fill', clamp(fill - j)));
    });
  }

  function paint() {
    frame = 0;
    const viewport = window.innerHeight;
    const area = stage.getBoundingClientRect();
    const bounds = section.getBoundingClientRect();
    const team = profiles.getBoundingClientRect();
    const chart = table.getBoundingClientRect();

    if (bounds.bottom > 0 && bounds.top < viewport) {
      drawGrid(clamp((area.top - bounds.top) / geometry.travel));
    }
    if (team.bottom > 0 && team.top < viewport) {
      const shift = (team.top + team.height / 2 - viewport / 2) / (viewport + team.height);
      const distances = [8, 16, 24, 12];
      portraits.forEach((item, i) => {
        item.style.transform = 'translateY(' + shift * distances[i] + 'px)';
      });
    }
    if (chart.bottom > 0 && chart.top < viewport) {
      drawComparison((viewport - chart.top) / (chart.height + viewport * .16));
    }
  }

  function queuePaint() {
    if (!frame) frame = requestAnimationFrame(paint);
  }

  // Offset letters individually so the tracking settles without reflow.
  for (const word of title.children) {
    const letters = [...word.textContent].map((letter, i) => {
      const node = document.createElement('span');
      node.style.setProperty('--i', i);
      node.textContent = letter;
      return node;
    });
    word.replaceChildren(...letters);
  }

  // Observe the profile, since a fully clipped placeholder has no intersection area.
  const reveals = [...document.querySelectorAll('.profiles article, .panels, .quote-line, .questions dl > div, .visit h2')];
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add('entered');
      observer.unobserve(entry.target);
    }
  }, { threshold: .12 });

  function updateMotion() {
    root.classList.toggle('motion', motion.matches);
    if (motion.matches) {
      reveals.forEach(element => observer.observe(element));
      window.addEventListener('scroll', queuePaint, {passive: true});
      window.addEventListener('resize', measure);
      measure();
    } else {
      observer.disconnect();
      window.removeEventListener('scroll', queuePaint);
      window.removeEventListener('resize', measure);
      cancelAnimationFrame(frame);
      frame = 0;
      hidden = 0;
      rest.forEach(item => item.style.removeProperty('opacity'));
      survivor.style.removeProperty('transform');
      survivor.style.removeProperty('--black-fill');
      portraits.forEach(item => item.style.removeProperty('transform'));
      table.style.removeProperty('--line');
      rows.flat().forEach(cell => cell.style.removeProperty('--fill'));
    }
  }
  motion.addEventListener('change', updateMotion);
  updateMotion();
  document.fonts.ready.then(() => { if (motion.matches) measure(); });

  // Preserve in-page anchors, external actions and new-tab shortcuts.
  document.addEventListener('click', event => {
    const link = event.target.closest('a[href]');
    if (!motion.matches || !link || link.target || link.hasAttribute('download') ||
        event.defaultPrevented || event.button || event.ctrlKey || event.metaKey || event.altKey || event.shiftKey ||
        link.origin !== location.origin || link.protocol !== location.protocol || link.pathname === location.pathname) return;
    event.preventDefault();
    if (document.body.classList.contains('leaving')) return;
    document.body.classList.add('leaving');
    setTimeout(() => location.assign(link.href), 350);
  });
  window.addEventListener('pageshow', () => {
    document.body.classList.remove('leaving');
    if (motion.matches) measure();
  });
})();

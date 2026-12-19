(() => {
  const root = document.querySelector('#manifesto');
  const copy = root?.querySelector('.manifesto-copy');
  if (!copy) return;

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const clamp = value => Math.max(0, Math.min(1, value));
  const seed = "Some work stays with you.".replace(/\s/g, '').length;
  const letters = [];
  const walker = document.createTreeWalker(copy, NodeFilter.SHOW_TEXT);
  const nodes = [];
  while (walker.nextNode()) nodes.push(walker.currentNode);

  nodes.forEach(node => {
    const fragment = document.createDocumentFragment();
    node.textContent.split(/(\s+)/u).forEach(token => {
      if (!token) return;
      if (/^\s+$/u.test(token)) {
        fragment.appendChild(document.createTextNode(token));
        return;
      }
      const word = document.createElement('span');
      word.className = 'manifesto-word';
      Array.from(token).forEach(character => {
        const letter = document.createElement('span');
        letter.className = 'manifesto-letter';
        letter.textContent = character;
        word.appendChild(letter);
        letters.push(letter);
      });
      fragment.appendChild(word);
    });
    node.replaceWith(fragment);
  });

  let lines = [];
  let lineHeight = 1;
  let lastCount = -1;
  let paintPending = false;
  let measurePending = false;

  function paint() {
    paintPending = false;
    // Keep revealing the final lines when the fold pins behind the next section.
    const visualTop = root.getBoundingClientRect().top;
    const origin = root.previousElementSibling;
    const flowTop = origin?.hasAttribute('data-fold-origin')
      ? origin.getBoundingClientRect().top
      : visualTop;
    const readingEdge = window.innerHeight * .72 - Math.min(visualTop, flowTop);
    let count = seed;
    if (reducedMotion.matches) {
      count = letters.length;
    } else {
      for (const line of lines) {
        const progress = clamp((readingEdge - line.top) / lineHeight);
        count = Math.max(count, line.start + progress * line.length);
        if (progress < 1) break;
      }
    }
    if (Math.abs(count - lastCount) < .001) return;
    const start = lastCount < 0 ? 0 : Math.max(0, Math.floor(Math.min(lastCount, count)) - 1);
    const end = lastCount < 0 ? letters.length : Math.min(letters.length, Math.ceil(Math.max(lastCount, count)) + 1);
    for (let i = start; i < end; i++) {
      letters[i].style.setProperty('--letter-opacity', (.17 + .83 * clamp(count - i)).toFixed(3));
    }
    lastCount = count;
  }

  function schedulePaint() {
    if (paintPending) return;
    paintPending = true;
    requestAnimationFrame(paint);
  }

  function measure() {
    measurePending = false;
    const top = root.getBoundingClientRect().top;
    lineHeight = parseFloat(getComputedStyle(copy).lineHeight);
    lines = [];
    letters.forEach((letter, index) => {
      const y = letter.getBoundingClientRect().top - top;
      let line = lines[lines.length - 1];
      if (!line || Math.abs(y - line.top) > 2) {
        line = { top: y, start: index, length: 0 };
        lines.push(line);
      }
      line.length++;
    });
    root.classList.add('manifesto-ready');
    schedulePaint();
  }

  function scheduleMeasure() {
    if (measurePending) return;
    measurePending = true;
    requestAnimationFrame(measure);
  }

  window.addEventListener('scroll', schedulePaint, { passive: true });
  window.addEventListener('resize', scheduleMeasure, { passive: true });
  reducedMotion.addEventListener('change', schedulePaint);
  new ResizeObserver(scheduleMeasure).observe(copy);
  document.fonts.ready.then(measure);
  measure();
})();

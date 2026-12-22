(() => {
  const section = document.querySelector('.objections');
  const content = section.querySelector('.objections-content');
  const tabs = [...content.querySelectorAll('[role="tab"]')];
  const answers = [...content.querySelectorAll('[role="tabpanel"]')];
  function select(index) {
    tabs.forEach((tab,i) => {
      const active = i===index;
      tab.setAttribute('aria-selected',String(active));
      tab.tabIndex = active ? 0 : -1;
      answers[i].hidden = !active;
    });
  }
  tabs.forEach((tab,i) => {
    tab.addEventListener('click',() => select(i));
    tab.addEventListener('keydown',event => {
      let index = i;
      if (event.key === 'ArrowRight') index = (i + 1) % tabs.length;
      else if (event.key === 'ArrowLeft') index = (i + tabs.length - 1) % tabs.length;
      else if (event.key === 'Home') index = 0;
      else if (event.key === 'End') index = tabs.length - 1;
      else return;
      event.preventDefault();
      select(index);
      tabs[index].focus();
    });
  });
})();

(() => {
  const hero = document.querySelector('.hero');
  const intro = hero.querySelector('.intro');
  const actions = hero.querySelector('.actions');
  const argument = document.querySelector('.argument');
  const panel = argument.querySelector('.panel');
  const wall = argument.querySelector('.tiles');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const picture = hero.querySelector('figure');
  const compact = matchMedia('(max-width:900px)');
  const mobileCopy = hero.querySelector('.hero-mobile-copy');
  const inkSquares = new Set([2,3,9,12,13,14,17,21,24,29,31,32,34,39]);
  const chart = document.querySelector('.stages table');
  const followingFold = document.querySelector('.fit-screen.wrong');
  const greyCells = [...chart.querySelectorAll('tbody tr:not(:last-child) .on')];
  const redCells = [...chart.querySelectorAll('tbody tr:last-child .on')];
  greyCells.forEach((cell, index) => cell.style.setProperty('--fill-delay', `${index * 55}ms`));
  redCells.forEach((cell, index) => cell.style.setProperty('--fill-delay', `${480 + index * 55}ms`));
  chart.classList.add('chart-motion');
  const removable = [];
  for (let index = 0; index < 40; index++) {
    const tile = document.createElement('div');
    tile.className = 'tile';
    if (index === 22) tile.classList.add('kept');
    else {
      if (inkSquares.has(index)) tile.classList.add('ink');
      removable.push(tile);
    }
    wall.append(tile);
  }
  // Disperse the cuts across the field in a repeatable order as you scroll in either direction.
  const cuts = Array.from({length:39}, (_,i) => removable[(i * 17 + 5) % 39]);
  const clamp = value => Math.min(1, Math.max(0,value));
  const mix = (from,to,progress) => from + (to-from)*progress;
  function smooth(value) {
    const t = clamp(value);
    return t*t*(3-2*t);
  }
  const context = document.createElement('canvas').getContext('2d');
  function fitLines(lines,widths,tops,areaHeight,firstInkHeight,left) {
    context.font = '100px Boldonse';
    context.letterSpacing = '-3.2px';
    const first = context.measureText(lines[0].textContent);
    const sy = firstInkHeight / (first.actualBoundingBoxAscent + first.actualBoundingBoxDescent);
    const baseline = (100 + first.fontBoundingBoxAscent - first.fontBoundingBoxDescent)/2;
    lines.forEach((line,i) => {
      const m = context.measureText(line.textContent);
      const sx = widths[i] / (m.actualBoundingBoxLeft + m.actualBoundingBoxRight);
      const x = left + m.actualBoundingBoxLeft*sx;
      const y = areaHeight*tops[i] - (baseline-m.actualBoundingBoxAscent)*sy;
      line.style.transform = 'translate('+x+'px,'+y+'px) scale('+sx+','+sy+')';
    });
  }
  const heroLines = [...hero.querySelectorAll('h1 .line')];
  const argumentLines = [...panel.querySelectorAll('.line')];
  let width,height,artHeight,topPad,pinStart,argumentTravel;
  let mobileTitleHeight, mobileDockY, mobileDockScale;
  let cutCount = 0, frame = 0;
  function measure() {
    width = hero.clientWidth;
    height = hero.clientHeight;
    const headerHeight = parseFloat(getComputedStyle(hero).getPropertyValue('--opening-header'));
    const inset = Math.min(24, height*.025);
    artHeight = Math.min((height-headerHeight-2*inset)/.848,width*.84);
    topPad = headerHeight+inset;
    pinStart = argument.previousElementSibling.offsetTop;
    argumentTravel = argument.offsetHeight-height;
    if (compact.matches) {
      mobileCopy.style.fontSize = '';
      const available = hero.querySelector('h1').clientWidth;
      if (mobileCopy.offsetWidth > available) {
        const size = parseFloat(getComputedStyle(mobileCopy).fontSize);
        mobileCopy.style.fontSize = (size * available / mobileCopy.offsetWidth) + 'px';
      }
      mobileTitleHeight = mobileCopy.offsetHeight;
      topPad = Math.max(headerHeight+20,(height-mobileTitleHeight)*.45);
      mobileDockY = Math.max(77,height*.075);
      const room = height*.54-mobileDockY-intro.offsetHeight-actions.offsetHeight-32;
      mobileDockScale = Math.min(.67,Math.max(.28,room/mobileTitleHeight));
    } else {
      topPad += artHeight*.017;
      fitLines(heroLines,[.421,.48255,.914].map(w=>w*width),[.007,.294,.529],artHeight,.268*artHeight,0);
      const mark = heroLines[2].querySelector('.hero-highlight');
      const ink = context.measureText(heroLines[2].textContent);
      const baseline = (100 + ink.fontBoundingBoxAscent - ink.fontBoundingBoxDescent)/2;
      const padding = 5;
      const left = -ink.actualBoundingBoxLeft-padding;
      const top = baseline-ink.actualBoundingBoxAscent-padding;
      mark.style.setProperty('--mark-left',left+'px');
      mark.style.setProperty('--mark-top',top+'px');
      mark.style.setProperty('--mark-width',(ink.actualBoundingBoxLeft+ink.actualBoundingBoxRight+padding*2)+'px');
      mark.style.setProperty('--mark-height',(ink.actualBoundingBoxAscent+ink.actualBoundingBoxDescent+padding*2)+'px');
      const typeHeight = Math.min(panel.clientHeight,width*.535);
      fitLines(argumentLines,[.369,.468,.269].map(w=>w*width),[.104,.282,.46],typeHeight,.166*typeHeight,width*.03);
    }
    paint();
  }
  function paint() {
    frame = 0;
    const scroll = window.scrollY;
    // A full-height photo moves up from just below the viewport with native scroll.
    const travel = clamp(scroll/height);
    const p = reduced.matches ? Number(travel >= .5) : travel;
    const shrink = smooth(p/.94);
    const y = mix(topPad,compact.matches ? mobileDockY : height*.23,shrink);
    const scale = mix(1,compact.matches ? mobileDockScale : .345,shrink);
    hero.style.setProperty('--title-transform','translateY('+y+'px) scale('+scale+')');
    hero.style.setProperty('--photo-left',mix(55,38.6,smooth(p))+'%');
    hero.style.setProperty('--rise',(100*(1-p))+'%');
    picture.setAttribute('aria-hidden',String(p === 0));

    const details = smooth((p-.60)/.28);
    hero.toggleAttribute('data-show-details',details > 0);
    hero.style.setProperty('--details-opacity',details);
    const introY = y+(compact.matches ? mobileTitleHeight : artHeight*.803)*scale+(compact.matches ? 14 : height*.045);
    intro.style.top = introY+'px';
    actions.style.top = (introY+intro.offsetHeight+(compact.matches ? 10 : height*.025))+'px';

    const progress = reduced.matches ? 1 : clamp((scroll-pinStart)/argumentTravel);
    const nextCut = Math.floor(39*clamp((progress-.04)/.87));
    while (cutCount < nextCut) cuts[cutCount++].style.opacity = '0';
    while (cutCount > nextCut) cuts[--cutCount].style.opacity = '1';

    // Let the full sequence finish once most of the chart is visible.
    const bounds = chart.getBoundingClientRect();
    const visibleBottom = Math.min(bounds.bottom, height, followingFold.getBoundingClientRect().top);
    const visibleHeight = Math.max(0, visibleBottom - Math.max(bounds.top,0));
    if (visibleHeight >= Math.min(bounds.height * .78, height * .88)) {
      chart.classList.add('is-filling');
    } else if (visibleHeight === 0) {
      chart.classList.remove('is-filling');
    }
  }
  function schedule() {
    if (!frame) frame=requestAnimationFrame(paint);
  }
  async function init() {
    await Promise.all([document.fonts.load('100px Boldonse'),document.fonts.load('16px Geist')]);
    document.documentElement.classList.add('ready');
    measure();
    window.addEventListener('scroll',schedule,{passive:true});
    window.addEventListener('resize',measure);
    window.addEventListener('pageshow',measure);
    reduced.addEventListener('change',measure);
  }
  init();
})();

(() => {
  const section = document.querySelector('.ownership');
  const panels = [...section.querySelectorAll('.ownership-panel')];
  const indexes = panels.map(panel => panel.querySelector('.ownership-index'));
  const bodies = panels.map(panel => panel.querySelector('.ownership-body'));
  const previous = section.querySelector('[data-owner-previous]');
  const next = section.querySelector('[data-owner-next]');
  const status = section.querySelector('.ownership-status');
  let selected = 0;

  function select(index) {
    if (index < 0 || index >= panels.length) return;
    selected = index;
    panels.forEach((panel,i) => {
      const active = i === selected;
      panel.classList.toggle('is-open',active);
      indexes[i].setAttribute('aria-expanded',String(active));
      bodies[i].inert = !active;
      bodies[i].setAttribute('aria-hidden',String(!active));
    });
    previous.disabled = selected === 0;
    next.disabled = selected === panels.length - 1;
    status.textContent = `Case study ${selected + 1} of ${panels.length}: ${panels[selected].dataset.project}`;
  }
  indexes.forEach((button,i) => {
    button.addEventListener('click',() => select(i));
    button.addEventListener('keydown',event => {
      const target = event.key === 'ArrowRight' ? Math.min(i+1,panels.length-1)
        : event.key === 'ArrowLeft' ? Math.max(i-1,0) : null;
      if (target === null) return;
      event.preventDefault();
      select(target);
      indexes[target].focus();
    });
  });
  previous.addEventListener('click',() => select(selected-1));
  next.addEventListener('click',() => select(selected+1));
  select(0);
})();

(() => {
  if (!matchMedia('(prefers-reduced-motion: no-preference)').matches) return;

  const html = document.documentElement;
  const hero = document.querySelector('.hero');
  const sections = [...document.querySelectorAll('main > section')];
  const groups = [];
  let frame = 0;
  const compact = matchMedia('(max-width:900px)');

  // The fitted lettering owns its existing scale and position. Only its inner
  // ink moves, so the entry effect can coexist with the scroll transformation.
  function special(element, index, step = 120) {
    const ink = document.createElement('span');
    ink.className = 'reveal-ink';
    while (element.firstChild) ink.append(element.firstChild);
    element.append(ink);
    element.classList.add('reveal-special');
    const isHero = element.closest('.hero');
    const startDelay = isHero ? 0 : 180;
    element.style.setProperty('--reveal-delay', startDelay + index * step + 'ms');
    if (!isHero) element.style.setProperty('--reveal-time','520ms');
    groups.push({ element, special: true, done: false, index });
  }

  function words(element, {control = false, offset = 0, heading = false} = {}) {
    const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT, {
      acceptNode(node) {
        const hidden = node.parentElement.closest('[aria-hidden="true"]');
        return node.nodeValue.trim() && !(hidden && element.contains(hidden))
          ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT;
      }
    });
    const nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);
    const masks = [];
    nodes.forEach(node => {
      const fragment = document.createDocumentFragment();
      const chunks = control ? [node.nodeValue] : node.nodeValue.split(/(\s+)/);
      chunks.forEach(chunk => {
        if (!chunk.trim()) { fragment.append(chunk); return; }
        const mask = document.createElement('span');
        const ink = document.createElement('span');
        mask.className = 'reveal-mask';
        ink.className = 'reveal-ink';
        ink.textContent = chunk;
        mask.append(ink);
        fragment.append(mask);
        masks.push(mask);
      });
      node.replaceWith(fragment);
    });
    if (!masks.length) return;
    if (control) element.classList.add('reveal-control');
    element.style.setProperty('--reveal-time', heading ? '520ms' : '420ms');
    groups.push({element, masks, offset, step: heading ? 130 : 85, done: false});
  }

  function timing(group) {
    if (group.special) return;
    let lastTop = -Infinity, line = -1;
    group.masks.forEach(mask => {
      const top = mask.getBoundingClientRect().top;
      if (Math.abs(top - lastTop) > 5) { line++; lastTop = top; }
      mask.style.setProperty('--reveal-delay',
        180 + group.offset + Math.min(line, 6) * group.step + 'ms');
    });
  }

  function isVisible(element) {
    if (!element.getClientRects().length || element.closest('[hidden], [inert]')) return false;
    if (element.closest('.hero .intro,.hero .actions') && !hero.hasAttribute('data-show-details')) return false;
    const box = element.getBoundingClientRect();
    const pinnedCopy = element.closest('.hero, .argument, .visit-footer');
    const threshold = pinnedCopy ? innerHeight - 3 : innerHeight * .9;
    return box.top < threshold && box.bottom > 0;
  }

  function paint() {
    frame = 0;
    const y = scrollY;
    for (const group of groups) {
      if (group.done) continue;
      const element = group.element;
      const section = element.closest('main > section');
      if (!section) continue;
      const origin = section.previousElementSibling;
      const sectionStart = origin && origin.hasAttribute('data-fold-origin') ? origin.offsetTop : section.offsetTop;
      if (sectionStart > y + innerHeight * .86) continue;
      const nextSection = sections[sections.indexOf(section) + 1];
      const nextOrigin = nextSection?.previousElementSibling;
      const nextStart = nextOrigin?.hasAttribute('data-fold-origin') ? nextOrigin.offsetTop : nextSection?.offsetTop;
      // Sticky rollover sections may remain in the viewport under later folds.
      if (nextStart !== undefined && nextStart < y + 8) {
        group.done = true;
        element.classList.add('reveal-passed');
        continue;
      }
      if (!isVisible(element)) continue;
      timing(group);
      group.done = true;
      element.classList.add('reveal-play');
    }
  }

  function schedule() {
    if (!frame) frame = requestAnimationFrame(paint);
  }

  function replay(container) {
    for (const group of groups) {
      if (!container.contains(group.element)) continue;
      group.done = false;
      group.element.classList.remove('reveal-play', 'reveal-passed');
    }
    schedule();
  }

  async function init() {
    await document.fonts.ready;
    hero.querySelectorAll('h1 > .line').forEach((line,i) => special(line,i));
    hero.querySelectorAll('.hero-mobile-copy > span').forEach((line,i) => special(line,i));
    document.querySelectorAll('.argument h2 .line').forEach((line,i) => {
      if (compact.matches) words(line, {heading:true,offset:i*100});
      else special(line,i);
    });
    document.querySelectorAll('#visit-heading > span').forEach((line,i) => special(line,i,100));

    document.querySelectorAll('.people .heading h2,.stages h2,.fit-screen h2,.contact-cta h2,.ownership h2,.objections h2')
      .forEach(element => words(element,{heading:true}));
    document.querySelectorAll('.argument .sub,.argument .caption,.hero .intro,.people .heading p,.profiles h3,.profiles .role,.profiles .bio,.stages .section-intro p,.fit-screen h3,.fit-screen li,.ownership .owner-intro p,.ownership blockquote,.ownership .owner-credit,.objections .answer-panel p,.visit-hours')
      .forEach(element => words(element,{offset:element.matches('.argument .sub,.people .heading p,.stages .section-intro p,.ownership .owner-intro p,.visit-hours') ? 160 : 0, heading:element.matches('blockquote,.answer-panel p')}));
    document.querySelectorAll('.hero .actions a,.contact-cta .contact-links a,.ownership .case-caption,.objections-tabs button,.visit-actions a,.visit-footer a,.stages th')
      .forEach(element => words(element,{control:true,offset: element.matches('.stages th') ? 80 : 0}));
    html.classList.remove('reveal-loading');
    // Case selection and objection answers have their own text entrance.
    for (const panel of document.querySelectorAll('.ownership-panel')) {
      new MutationObserver(() => {
        if (panel.classList.contains('is-open')) replay(panel);
      }).observe(panel,{attributes:true,attributeFilter:['class']});
    }
    for (const answer of document.querySelectorAll('.answer-panel')) {
      new MutationObserver(() => {
        if (!answer.hidden) replay(answer);
      }).observe(answer,{attributes:true,attributeFilter:['hidden']});
    }
    window.addEventListener('scroll',schedule,{passive:true});
    window.addEventListener('resize',schedule,{passive:true});
    window.addEventListener('pageshow',schedule);
    new MutationObserver(schedule).observe(hero,{attributes:true,attributeFilter:['data-show-details']});
    paint();
  }
  init();
})();

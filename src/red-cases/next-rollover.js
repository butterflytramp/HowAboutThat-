(() => {
  const script = document.currentScript;
  const base = new URL('./', script.src);
  const section = document.querySelector('.case-next-showcase');
  if (!section) return;
  const track = section.querySelector('.case');
  const titlePanel = section.querySelector('.title-page');
  const title = section.querySelector('.brand-name');
  const image = section.querySelector('.work-image');
  const img = image.querySelector('img');
  const cta = section.querySelector('.next-rollover-cta');
  const imageLink = image.querySelector('a');
  const catalog = window.hatCaseStudies || [];
  const current = document.body.dataset.project || 'sandowitch';
  const choices = catalog.filter(project => project.slug !== current);
  const metadata = {"sharekhan":{"paper": "#ff6a30", "banner": "../assets/case-studies/sharekhan/hero-00.svg"},"blinkx":{"paper": "#f20c79", "banner": "../assets/case-studies/blinkx/hero-00.svg"},"belcash":{"paper": "#af7c3e", "banner": "../assets/case-studies/belcash/hero-00.svg"},"amp":{"paper": "#25ef46", "banner": "../assets/case-studies/amp/hero-00.svg"},"vista-auto": {"paper": "#ffffff", "banner": "../assets/red-home/vista-auto.webp"}, "kula": {"paper": "#a9ce49", "banner": "../assets/red-home/kula.webp"}, "local-soda": {"paper": "#e7f071", "banner": "../assets/red-home/local-soda.webp"}, "furrcrew": {"paper": "#9aaaff", "banner": "../assets/red-home/furrcrew.webp"}, "ubreathe": {"paper": "#a9ce49", "banner": "../assets/case-studies/ubreathe/hero-00.webp"}, "chaya-chyll": {"paper": "#dfff00", "banner": "../assets/case-studies/chaya-chyll/hero-00.webp"}, "sandowitch": {"paper": "#ff3825", "banner": "../assets/red-home/sandowitch.webp"}, "solvecube": {"paper": "#d9c2ff", "banner": "../assets/case-studies/solvecube/hero-00.webp"}, "salwan": {"paper": "#ffdf67", "banner": "../assets/case-studies/salwan/hero-00.webp"}, "wanna-chaat": {"paper": "#ffb669", "banner": "../assets/case-studies/wanna-chaat/hero-00.webp"}, "lakme-fashion-week": {"paper": "#efd290", "banner": "../assets/red-home/lakme-fashion-week.webp"}};
  if (choices.length && !section.hasAttribute('data-fixed-project')) {
    const project = choices[Math.floor(Math.random() * choices.length)];
    const design = metadata[project.slug] || { paper: "#ffffff", banner: project.image };
    title.replaceChildren(...project.lines.map(line => {
      const span = document.createElement('span');
      span.textContent = line;
      return span;
    }));
    for (const link of [cta, imageLink]) {
      link.href = new URL(project.href, base).href;
      link.setAttribute('aria-label', 'Next case study: ' + project.name);
    }
    section.style.setProperty('--poster-paper', design.paper);
    cta.toggleAttribute('data-white-paper', design.paper.toLowerCase() === '#ffffff');
    img.alt = project.imageAlt;
    img.src = new URL(design.banner, base).href;
  }
  img.loading = 'lazy';
  img.decoding = 'async';
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let frame = 0;
  let metrics = null;
  const clamp = value => Math.min(1, Math.max(0, value));
  function fitTitle() {
    const panelStyle = getComputedStyle(titlePanel);
    const width = titlePanel.clientWidth - parseFloat(panelStyle.paddingLeft) - parseFloat(panelStyle.paddingRight);
    // Measure the same catalog on every page, never the selected title's height.
    // Single-word brands stay intact; multiword lines can wrap at this shared size.
    const probe = document.createElement('span');
    probe.style.cssText = 'position:absolute;visibility:hidden;white-space:pre;font-size:100px;line-height:1;letter-spacing:-.095em;font-family:Boldonse,sans-serif;font-weight:400';
    titlePanel.append(probe);
    let widestWord = 1;
    for (const project of catalog) {
      for (const word of project.lines.join(' ').split(/\s+/)) {
        probe.textContent = word;
        widestWord = Math.max(widestWord, probe.getBoundingClientRect().width);
      }
    }
    probe.remove();
    const size = Math.min(innerWidth * .13, innerHeight * .18, (width - 2) * 100 / widestWord);
    title.style.fontSize = size + 'px';
  }
  function paint() {
    frame = 0;
    if (!metrics || reduced.matches) return;
    const progress = clamp(-track.getBoundingClientRect().top / metrics.travel);
    const imageProgress = clamp((progress - .12) / .88);
    section.style.setProperty('--settle-title-y', (-metrics.titleShift * clamp(progress / .6)) + 'px');
    section.style.setProperty('--settle-image-y', (metrics.startY + (metrics.endY - metrics.startY) * imageProgress) + 'px');
  }
  function queue() {
    if (!frame) frame = requestAnimationFrame(paint);
  }
  function measure() {
    section.classList.toggle('rollover-ready', !reduced.matches);
    fitTitle();
    if (reduced.matches) { metrics = null; return; }
    const titleOffset = title.getBoundingClientRect().top - titlePanel.getBoundingClientRect().top;
    const titleHeight = title.getBoundingClientRect().height;
    const endTitleY = innerWidth <= 650 ? 24 : Math.max(40, Math.min(64, innerWidth * .023));
    const endY = endTitleY + titleHeight * .62;
    const ratio = img.naturalWidth ? img.naturalHeight / img.naturalWidth : 1365 / 2048;
    const naturalHeight = innerWidth <= 650 ? Math.max(480, innerHeight * .76) : image.getBoundingClientRect().width * ratio;
    const footer = document.querySelector('.case-study-footer') || document.querySelector('footer');
    const footerHeight = footer ? footer.getBoundingClientRect().height : 0;
    const imageHeight = Math.max(naturalHeight, innerHeight - endY - footerHeight + 16);
    const height = endY + imageHeight;
    const travel = Math.max(420, innerHeight * .82);
    metrics = { endY, startY: Math.max(innerHeight, height), titleShift: Math.max(0, titleOffset - endTitleY), travel };
    section.style.setProperty('--settle-image-height', imageHeight + 'px');
    section.style.setProperty('--settle-height', height + 'px');
    section.style.setProperty('--settle-travel', travel + 'px');
    section.style.setProperty('--rollover-cta-y', (endTitleY + titleHeight + (height - endTitleY - titleHeight) * .52) + 'px');
    paint();
  }
  addEventListener('scroll', queue, { passive: true });
  addEventListener('resize', measure);
  addEventListener('pageshow', measure);
  reduced.addEventListener('change', measure);
  document.fonts.ready.then(measure);
  img.addEventListener('load', measure);
  img.decode().then(measure, measure);
  measure();
})();

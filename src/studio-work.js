if (window.location.hash === '#contact') {
  window.location.replace('share-a-brief.html');
}

const dialog=document.querySelector('.art-dialog');
const sandbox={quiet:{src:'assets/option10/o10-bceed.webp',title:'Quiet days in Pune',alt:'Quiet days in Pune visual study'},config:{src:'assets/option10/config.png',title:'Cool things at Config',alt:'Cool things at Config graphic exploration'},book:{src:'assets/option10/o10-03b41.webp',title:'HAT! Sandbox',alt:'Illustrated book study'}};
document.querySelectorAll('[data-sandbox]').forEach(button=>button.addEventListener('click',()=>{const p=sandbox[button.dataset.sandbox];document.querySelector('#dialog-image').src=p.src;document.querySelector('#dialog-image').alt=p.alt;document.querySelector('#dialog-title').textContent=p.title;document.querySelector('#dialog-category').textContent='HAT! Sandbox';dialog.showModal()}));document.querySelector('.dialog-close').addEventListener('click',()=>dialog.close());dialog.addEventListener('click',e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close()}});
const letters=document.querySelector('.studio-letter-art');function scaleLetters(){letters.style.setProperty('--letter-scale',letters.clientWidth/387.99)}new ResizeObserver(scaleLetters).observe(letters);scaleLetters();
const wordmark = document.querySelector('.wordmark-fold');
const motionButton = document.querySelector('.motion-toggle');
const footer = wordmark.closest('footer');
const footerPanel = footer?.querySelector('.stacked-footer');
const rolloverTrack = wordmark.closest('.footer-rollover__track');
const redFooterRollover = Boolean(footerPanel && rolloverTrack);

if (redFooterRollover) {
  const stage = wordmark.parentElement;
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const contact = footerPanel.querySelector('.stacked-footer__contact');
  const meta = footerPanel.querySelector('.stacked-footer__meta');
  meta.prepend(contact);
  footer.classList.add('wordmark-rollover');

  let frame = 0;
  function updateRollover() {
    frame = 0;
    const track = rolloverTrack.getBoundingClientRect();
    const stageHeight = stage.offsetHeight;
    const pinTop = parseFloat(getComputedStyle(stage).top);
    const travel = Math.max(1, track.height - stageHeight);
    const progress = Math.min(1, Math.max(0, (pinTop - track.top) / travel));
    // The two panels share a position; only the mask over the black panel moves.
    const covered = progress >= 1 - 1 / travel;
    const inset = covered ? 0 : reducedMotion.matches ? 100 : (1 - progress) * 100;
    stage.style.setProperty('--footer-cover-inset', `${inset}%`);
    stage.toggleAttribute('data-footer-covered', covered);
  }

  function scheduleRollover() {
    if (!frame) frame = requestAnimationFrame(updateRollover);
  }

  window.addEventListener('scroll', scheduleRollover, { passive: true });
  window.addEventListener('resize', scheduleRollover);
  window.addEventListener('pageshow', scheduleRollover);
  reducedMotion.addEventListener('change', scheduleRollover);
  new ResizeObserver(scheduleRollover).observe(stage);
  footerPanel.addEventListener('focusin', () => {
    if (!stage.hasAttribute('data-footer-covered')) {
      window.scrollTo({ top: window.scrollY + rolloverTrack.getBoundingClientRect().bottom, behavior: 'instant' });
      updateRollover();
    }
  });
  updateRollover();
}

const wordmarkObserver = new IntersectionObserver(([entry], observer) => {
  if (redFooterRollover) {
    if (entry.intersectionRatio < .1) return;
    wordmark.classList.add('is-visible');
    observer.disconnect();
    return;
  }
  wordmark.classList.toggle('is-visible', entry.isIntersecting);
}, { threshold: .1 });

wordmarkObserver.observe(wordmark);

motionButton?.addEventListener('click', () => {
  const paused = wordmark.classList.toggle('motion-paused');
  motionButton.setAttribute('aria-pressed', String(paused));
  motionButton.setAttribute('aria-label', paused ? 'Play wordmark animation' : 'Pause wordmark animation');
  motionButton.textContent = paused ? 'Play motion ▷' : 'Pause motion Ⅱ';
});

(() => {
  const menuButton=document.querySelector('.menu-toggle'),menu=document.querySelector('#site-menu');
  const modalMenu=typeof menu.showModal==='function';
  function resetMenuState(){
    menuButton.setAttribute('aria-expanded','false');
    menuButton.setAttribute('aria-label','Open menu');
    document.documentElement.classList.remove('menu-open');
  }
  function closeMenu(focus=false){
    if(modalMenu){if(menu.open)menu.close()}else{menu.hidden=true}
    resetMenuState();
    if(focus)menuButton.focus({preventScroll:true});
  }
  menuButton.addEventListener('click',()=>{
    if(modalMenu?menu.open:!menu.hidden){closeMenu(true);return}
    if(modalMenu){menu.showModal();document.documentElement.classList.add('menu-open')}
    else{menu.hidden=false}
    menuButton.setAttribute('aria-expanded','true');
    menuButton.setAttribute('aria-label','Close menu');
    menu.querySelector('a[href]').focus({preventScroll:true});
  });
  menu.querySelectorAll('a[href]').forEach(a=>a.addEventListener('click',()=>closeMenu()));
  if(modalMenu){
    menu.querySelector('.menu-close').addEventListener('click',()=>closeMenu(true));
    menu.addEventListener('cancel',event=>{event.preventDefault();closeMenu(true)});
    menu.addEventListener('close',resetMenuState);
    menu.addEventListener('click',event=>{
      if(event.target!==menu)return;
      const bounds=menu.getBoundingClientRect();
      if(event.clientX<bounds.left||event.clientX>bounds.right||event.clientY<bounds.top||event.clientY>bounds.bottom)closeMenu(true);
    });
  }else{
    document.addEventListener('click',event=>{if(!menu.hidden&&!menu.contains(event.target)&&!menuButton.contains(event.target))closeMenu()});
    document.addEventListener('keydown',event=>{if(event.key==='Escape'&&!menu.hidden)closeMenu(true)});
  }

  const board = document.querySelector('.identity-board');
  const takeaway = document.querySelector('.case-takeaway');
  if (board && takeaway && 'ResizeObserver' in window) {
    const scaleAssets = () => {
      board.style.setProperty('--board-scale', board.clientWidth / 1436.399);
      takeaway.style.setProperty('--end-scale', takeaway.clientWidth / 1512);
    };
    scaleAssets();
    const resizeObserver = new ResizeObserver(scaleAssets);
    resizeObserver.observe(board);
    resizeObserver.observe(takeaway);
  }

  document.querySelectorAll('img[data-backup-src]').forEach(image => {
    const showBackup = () => { image.src = image.dataset.backupSrc; };
    if (image.complete && !image.naturalWidth) showBackup();
    else image.addEventListener('error', showBackup, { once: true });
  });

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  if (!reducedMotion.matches && 'IntersectionObserver' in window) {
    document.documentElement.classList.add('case-motion');
    const revealObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        const element = entry.target;
        revealObserver.unobserve(element);
        const images = Array.from(element.querySelectorAll('img'));
        Promise.allSettled(images.map(image => image.decode())).then(() => element.classList.add('is-revealed'));
      });
    }, { threshold: 0.08, rootMargin: '0px 0px -3% 0px' });
    document.querySelectorAll('.case-reveal').forEach(element => revealObserver.observe(element));
    reducedMotion.addEventListener('change', event => {
      if (event.matches) {
        document.documentElement.classList.remove('case-motion');
        revealObserver.disconnect();
      }
    });
  }

  const wordmark = document.querySelector('.wordmark-fold');
  if (wordmark && 'IntersectionObserver' in window) new IntersectionObserver(entries => {
    wordmark.classList.toggle('is-visible', entries[0].isIntersecting);
  }, { threshold: 0.1 }).observe(wordmark);
})();

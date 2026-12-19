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

})();
(() => {
  const filterBar = document.querySelector('.work-filter-bar');
  // Keep anchor destinations clear of the sticky rows when their height changes.
  const setFilterHeight = () => {
    document.body.style.setProperty('--work-filter-height', `${filterBar.offsetHeight}px`);
  };
  if (filterBar) {
    setFilterHeight();
    new ResizeObserver(setFilterHeight).observe(filterBar);
  }

  const cards = [...document.querySelectorAll('.work-card')];
  const buttons = [...document.querySelectorAll('[data-filter-group]')];
  const results = document.querySelector('.work-results');
  const reset = document.querySelector('.work-reset');
  const empty = document.querySelector('.work-empty');
  const values = { discipline: 'All', domain: 'All' };
  const allowed = group => buttons.filter(button => button.dataset.filterGroup === group).map(button => button.dataset.filter);

  function restore() {
    const params = new URLSearchParams(location.search);
    for (const group of Object.keys(values)) {
      const value = params.get(group) || 'All';
      values[group] = allowed(group).includes(value) ? value : 'All';
    }
  }

  function render(updateUrl = false) {
    let count = 0;
    cards.forEach(card => {
      const disciplines = JSON.parse(card.dataset.disciplines);
      const domains = JSON.parse(card.dataset.domains);
      const matches = (values.discipline === 'All' || disciplines.includes(values.discipline)) &&
        (values.domain === 'All' || domains.includes(values.domain));
      card.hidden = !matches;
      if (matches) count++;
    });
    buttons.forEach(button => {
      const selected = values[button.dataset.filterGroup] === button.dataset.filter;
      button.classList.toggle('is-selected', selected);
      button.setAttribute('aria-pressed', String(selected));
    });
    const selected = Object.values(values).filter(value => value !== 'All');
    results.textContent = `${selected.join(' / ') || 'All work'} — ${count} ${count === 1 ? 'project' : 'projects'}`;
    reset.hidden = selected.length === 0;
    empty.hidden = count !== 0;
    if (updateUrl) {
      const url = new URL(location.href);
      for (const [group, value] of Object.entries(values)) {
        if (value === 'All') url.searchParams.delete(group);
        else url.searchParams.set(group, value);
      }
      if (url.href !== location.href) history.pushState(null, '', url);
    }
  }

  function resetFilters() {
    values.discipline = 'All';
    values.domain = 'All';
    render(true);
  }
  buttons.forEach(button => button.addEventListener('click', () => {
    values[button.dataset.filterGroup] = button.dataset.filter;
    render(true);
  }));
  reset.addEventListener('click', resetFilters);
  document.querySelector('.work-empty-reset')?.addEventListener('click', () => {
    resetFilters();
    buttons[0].focus({ preventScroll: true });
  });
  window.addEventListener('popstate', () => { restore(); render(); });
  restore();
  render();
})();

(() => {
  const preview = document.querySelector('.work-preview');
  if (typeof preview.showModal !== 'function') return;
  document.querySelectorAll('[data-work-preview]').forEach(link => link.addEventListener('click', event => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    const image = link.querySelector('img');
    const target = preview.querySelector('img');
    target.src = image.src;
    target.alt = image.alt;
    preview.querySelector('h2').textContent = link.querySelector('h2').textContent;
    preview.querySelector('p').textContent = link.querySelector('.work-card-domain').textContent;
    preview.showModal();
  }));
  preview.querySelector('.work-preview-close').addEventListener('click', () => preview.close());
  preview.addEventListener('click', event => {
    if (event.target !== preview) return;
    const bounds = preview.getBoundingClientRect();
    if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) preview.close();
  });
})();

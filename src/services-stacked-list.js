(() => {
  const root = document.getElementById('services');
  if (!root || !root.classList.contains('services-stacked-list')) return;

  const rows = Array.from(root.querySelectorAll('.services-stacked__row'));
  const controls = rows.map(row => row.querySelector('.services-stacked__trigger'));
  if (controls.length !== 3 || controls.some(control => !control)) return;
  const panels = controls.map(control => document.getElementById(control.getAttribute('aria-controls')));
  if (panels.some(panel => !panel)) return;

  let active = 0;
  const desktopPointer = window.matchMedia('(min-width: 701px) and (hover: hover) and (pointer: fine)');

  function select(index) {
    if (!Number.isInteger(index) || index === active || index < 0 || index >= rows.length) return;
    active = index;
    controls.forEach((control, i) => {
      const selected = i === index;
      control.setAttribute('aria-expanded', String(selected));
      control.querySelector('.services-stacked__symbol').textContent = selected ? '−' : '+';
      const panel = panels[i];
      panel.hidden = !selected;
      panel.classList.remove('services-stacked__detail--reveal');
      if (selected) {
        void panel.offsetWidth;
        panel.classList.add('services-stacked__detail--reveal');
      }
    });
  }

  rows.forEach((row, index) => {
    controls[index].addEventListener('click', () => select(index));
    row.addEventListener('pointerenter', event => {
      if (desktopPointer.matches && (event.pointerType === 'mouse' || event.pointerType === 'pen')) {
        select(index);
      }
    });
  });
})();


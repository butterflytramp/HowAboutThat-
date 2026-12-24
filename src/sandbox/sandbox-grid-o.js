(() => {
  const room = document.getElementById('room');
  if (!room) return;
  const marker = room.querySelector('.sandbox-grid-o');
  const control = room.querySelector('.sandbox-grid-pause');
  const floor = room.querySelector('.floor');
  const title = room.querySelector('.sandbox-identity');
  const index = room.querySelector('#index');
  if (!marker || !control || !floor || !title || !index) return;

  // Two slow jumps, four fast jumps. The same cadence repeats throughout.
  const beats = [900, 900, 230, 230, 230, 230];
  const route = [[1,1],[5,1],[3,3],[6,0],[2,2],[7,4],[1,3],[6,2],[2,0],[4,4],[0,2],[6,3]];
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  let paused = reduced.matches, step = 0, phase = 0, timer = 0;
  let cells = [], current = null, metrics = null;

  function active() { return !room.classList.contains('open') && index.hidden; }
  function syncControl() {
    const label = paused ? 'Play background animation' : 'Pause background animation';
    control.dataset.paused = String(paused);
    control.setAttribute('aria-label', label);
    control.title = label;
  }
  function blocked(rect, x, y, size) {
    return rect && x < rect.right + 6 && x + size > rect.left - 6 &&
      y < rect.bottom + 6 && y + size > rect.top - 6;
  }
  function localBounds(element, parent) {
    const r = element.getBoundingClientRect();
    return { left:r.left-parent.left, right:r.right-parent.left, top:r.top-parent.top, bottom:r.bottom-parent.top };
  }
  function geometry() {
    // The centered repeating background's origin is (roomWidth - gridSize)/2.
    // Resolve its actual computed pixel grid; this also handles the mobile grid.
    const size = parseFloat(getComputedStyle(room).backgroundSize);
    const w = room.clientWidth;
    const header = document.querySelector('header.site-header');
    const footer = document.querySelector('footer');
    const viewportRoom = window.innerHeight - (header?.offsetHeight || 0) - (footer?.offsetHeight || 0);
    const wall = Math.min(room.clientHeight, floor.offsetTop, Math.max(size, viewportRoom));
    if (!Number.isFinite(size) || size <= 0 || w < size) { cells = []; return; }
    const startX = ((w - size) / 2 % size + size) % size;
    const cols = Math.floor((w - startX + .001) / size);
    const rows = Math.floor((wall + .001) / size);
    const rect = room.getBoundingClientRect();
    const logoRect = localBounds(title, rect);
    const pauseRect = localBounds(control, rect);
    metrics = { size, cols, rows };
    cells = [];
    for (let row=0; row<rows; row++) {
      for (let col=0; col<cols; col++) {
        const x=startX+col*size, y=row*size;
        if (!blocked(logoRect,x,y,size) && !blocked(pauseRect,x,y,size))
          cells.push({ x, y, col, row, key:col+':'+row });
      }
    }
    marker.style.width=size+'px';
    marker.style.height=size+'px';
  }
  function place(avoidCurrent = false) {
    if (!cells.length || !metrics) { marker.hidden=true; return; }
    const point=route[step%route.length];
    const col=point[0]/7*Math.max(0,metrics.cols-1);
    const row=point[1]/4*Math.max(0,metrics.rows-1);
    const available=avoidCurrent && cells.length>1 ? cells.filter(c=>c.key!==current) : cells;
    const target=available.reduce((best,c)=>{
      const dist=(c.col-col)**2+(c.row-row)**2;
      return !best || dist<best.dist ? {c,dist} : best;
    },null).c;
    current=target.key;
    marker.style.transform='translate3d('+target.x+'px,'+target.y+'px,0)';
    marker.hidden=false;
  }
  function stop() { clearTimeout(timer); timer=0; }
  function schedule() {
    if (timer || paused || document.hidden || !active() || cells.length<2) return;
    timer=window.setTimeout(()=>{
      timer=0;
      if (paused || document.hidden || !active()) return;
      step=(step+1)%route.length;
      phase=(phase+1)%beats.length;
      place(true);
      schedule();
    },beats[phase]);
  }
  function refresh() {
    if (!active()) {
      stop(); marker.hidden=control.hidden=true; return;
    }
    control.hidden=false;
    geometry();
    if (cells.length) {
      place();
      syncControl();
      schedule();
    } else {
      marker.hidden=control.hidden=true;
      stop();
    }
  }
  control.addEventListener('click',()=>{
    paused=!paused;
    syncControl();
    if (paused) stop(); else schedule();
  });
  reduced.addEventListener('change',event=>{
    paused=event.matches; syncControl();
    if (paused) stop(); else schedule();
  });
  document.addEventListener('visibilitychange',()=>{
    if (document.hidden) stop(); else refresh();
  });
  new ResizeObserver(refresh).observe(room);
  const observer=new MutationObserver(refresh);
  observer.observe(room,{attributes:true,attributeFilter:['class']});
  observer.observe(index,{attributes:true,attributeFilter:['hidden']});
  window.addEventListener('resize',refresh,{passive:true});
  refresh();
})();
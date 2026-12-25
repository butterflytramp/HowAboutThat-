(() => {
  const room = document.getElementById('room');
  if (!room) return;
  const marker = room.querySelector('.sandbox-grid-o');
  const floor = room.querySelector('.floor');
  const title = room.querySelector('.sandbox-identity');
  const logo = title?.querySelector('img');
  const index = room.querySelector('#index');
  if (!marker || !floor || !title || !logo || !index) return;

  // One entrance sequence: drop, two slow beats, four fast beats, dock.
  const beats = [900, 900, 230, 230, 230, 230];
  const route = [[5,1],[3,3],[6,0],[2,2],[1,4]];
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  // Match the precise crop of the O in the 740×740 supplied identity image.
  const artwork = { x:284, y:376, w:170, h:182, size:740 };
  let state='idle', phase=0, timer=0, frame=0, geometry=null, current=null;

  function active(){return !room.classList.contains('open') && index.hidden;}
  function localBounds(element,parent){
    const r=element.getBoundingClientRect();
    return {left:r.left-parent.left,right:r.right-parent.left,top:r.top-parent.top,bottom:r.bottom-parent.top,width:r.width,height:r.height};
  }
  function dockRect(){
    const r=localBounds(logo,room.getBoundingClientRect());
    const sx=r.width/artwork.size,sy=r.height/artwork.size;
    return {x:r.left+artwork.x*sx,y:r.top+artwork.y*sy,w:artwork.w*sx,h:artwork.h*sy};
  }
  function blocked(rect,x,y,size){
    return x<rect.right+6 && x+size>rect.left-6 && y<rect.bottom+6 && y+size>rect.top-6;
  }
  function measure(){
    const size=parseFloat(getComputedStyle(room).backgroundSize),w=room.clientWidth;
    const rect=room.getBoundingClientRect(),logoRect=localBounds(title,rect);
    const viewportRoom=window.innerHeight-(rect.top+window.scrollY)-(document.querySelector('.sandbox-toolbar')?.offsetHeight||0);
    const wall=Math.min(room.clientHeight,floor.offsetTop,Math.max(size,viewportRoom));
    if(!Number.isFinite(size)||size<=0||w<size)return null;
    const startX=((w-size)/2%size+size)%size;
    const cols=Math.floor((w-startX+.001)/size),rows=Math.floor((wall+.001)/size),cells=[];
    for(let row=0;row<rows;row++)for(let col=0;col<cols;col++){
      const x=startX+col*size,y=row*size;
      if(!blocked(logoRect,x,y,size))cells.push({x,y,col,row,key:col+':'+row,w:size,h:size});
    }
    return {size,cols,rows,startX,cells,logoRect};
  }
  function position(rect,duration=0){
    marker.classList.toggle('gliding',duration>0);
    marker.style.setProperty('--o-flight-duration',duration+'ms');
    marker.style.width=rect.w+'px';
    marker.style.height=rect.h+'px';
    marker.style.transform='translate3d('+rect.x+'px,'+rect.y+'px,0)';
  }
  function overlap(cell,rect){
    return Math.max(0,Math.min(cell.x+cell.w,rect.right)-Math.max(cell.x,rect.left))*
           Math.max(0,Math.min(cell.y+cell.h,rect.bottom)-Math.max(cell.y,rect.top));
  }
  function choose(col,row,candidates=geometry.cells,preferClear=true){
    const available=candidates.filter(c=>c.key!==current);
    const pool=available.length?available:candidates;
    const parent=room.getBoundingClientRect();
    const stickers=preferClear?[...room.querySelectorAll('#stickers .front img')].map(el=>localBounds(el,parent)):[];
    return pool.reduce((best,c)=>{
      const occupied=stickers.reduce((area,r)=>area+overlap(c,r),0)/(c.w*c.h);
      const score=(c.col-col)**2+(c.row-row)**2+Math.min(occupied,1)*5;
      return !best||score<best.score?{c,score}:best;
    },null)?.c;
  }
  function dropCell(){
    const d=dockRect(),g=geometry;
    const below=g.cells.filter(c=>c.y>=g.logoRect.bottom+6);
    const first=below.length?below:g.cells;
    const col=(d.x+d.w/2-g.startX)/g.size-.5;
    const row=(g.logoRect.bottom+6)/g.size;
    return choose(col,row,first,false);
  }
  function clear(){
    window.clearTimeout(timer);timer=0;
    if(frame){window.cancelAnimationFrame(frame);frame=0;}
  }
  function finish(){
    clear();
    state='done';
    marker.hidden=true;
    marker.classList.remove('gliding');
    title.classList.remove('o-away');
  }
  function later(fn,ms){
    timer=window.setTimeout(()=>{timer=0;fn();},ms);
  }
  function returnHome(){
    if(!active()||document.hidden){finish();return;}
    state='returning';
    position(dockRect(),280);
    later(finish,295);
  }
  function waitBeat(){
    later(()=>{
      if(state!=='roaming'||!active()||document.hidden){finish();return;}
      if(phase===beats.length-1){returnHome();return;}
      const [c,r]=route[phase++];
      const cell=choose(c/7*Math.max(0,geometry.cols-1),r/4*Math.max(0,geometry.rows-1));
      if(!cell){finish();return;}
      current=cell.key;
      position(cell); // Instant snaps, no sliding between background cells.
      waitBeat();
    },beats[phase]);
  }
  function start(){
    if(state!=='idle'||!active()||document.hidden||reduced.matches)return;
    if(!logo.complete||!logo.naturalWidth)return;
    geometry=measure();
    if(!geometry||geometry.cells.length<2){finish();return;}
    const first=dropCell();
    if(!first){finish();return;}
    state='departing';
    position(dockRect());
    marker.hidden=false;
    title.classList.add('o-away');
    // Let the exact docked position paint before the short downward departure.
    frame=window.requestAnimationFrame(()=>{
      frame=window.requestAnimationFrame(()=>{
        frame=0;
        if(state!=='departing')return;
        current=first.key;
        position(first,190);
        later(()=>{
          if(state!=='departing')return;
          state='roaming';
          marker.classList.remove('gliding');
          phase=0;
          waitBeat();
        },205);
      });
    });
  }
  function refresh(){
    if(state==='done')return;
    if(reduced.matches){finish();return;}
    if(!active()||document.hidden){
      if(state==='idle')clear();else finish();
      return;
    }
    if(state==='idle'&&!timer&&logo.complete&&logo.naturalWidth)later(start,180);
  }
  // Returning from a project card does not replay a completed entrance.
  // If an open card or resize interrupts a flight, restore the complete logo.
  reduced.addEventListener('change',refresh);
  document.addEventListener('visibilitychange',refresh);
  logo.addEventListener('load',refresh,{once:true});
  logo.addEventListener('error',finish,{once:true});
  new ResizeObserver(refresh).observe(room);
  const observer=new MutationObserver(refresh);
  observer.observe(room,{attributes:true,attributeFilter:['class']});
  observer.observe(index,{attributes:true,attributeFilter:['hidden']});
  window.addEventListener('resize',()=>{
    if(state==='idle')refresh(); else if(state!=='done')finish();
  },{passive:true});
  refresh();
})();
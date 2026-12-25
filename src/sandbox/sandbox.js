import {projects} from './projects.js?v=collections-3';

const paperObserver = new ResizeObserver(layout);
const $ = selector => document.querySelector(selector);
const room = $('#room'), canvas = $('#stickers'), list = $('#index'), toggle = $('#switcher');
const two = n => String(n).padStart(2,'0');
const clamp = (v,min,max) => Math.max(min, Math.min(v,max));
const wrap = (i,len=projects.length) => (i+len)%len;
const photo = name => 'assets/' + name + '.webp';
const make = (tag, style='', text='') => {
  const el = document.createElement(tag);
  if(style) el.className = style;
  el.textContent = text;
  return el;
};
function link(url,style,text){
  const a = make('a',style,text);
  Object.assign(a,{href:url, target:'_blank', rel:'noopener noreferrer'});
  return a;
}
function image(name,alt=''){
  const el = make('img');
  Object.assign(el,{src:photo(name),alt,draggable:false});
  return el;
}
// Size the visible image itself, rather than reserving an oversized slot.
function fitImage(frame,img,scale=1){
  const update=()=>{
    if(img.naturalWidth && img.naturalHeight){
      frame.style.setProperty('--weight',String(scale*img.naturalWidth/img.naturalHeight));
    }
  };
  img.addEventListener('load',update,{once:true});
  update();
}
function button(label,fn,style=''){
  const el = make('button',style,label);
  el.type = 'button';
  el.onclick = fn;
  return el;
}
function gallery(box,p){
  const slides = make('div','gallery'), bar = make('div','caption gallery-controls');
  const center = image(p.gallery[0][0]), title = make('span');
  title.setAttribute('aria-live','polite');
  let index = 0;
  const back = button('',()=>go(-1)), forward = button('',()=>go(1));
  back.setAttribute('aria-label','Previous image');
  forward.setAttribute('aria-label','Next image');
  function go(dir){
    index = wrap(index + dir,p.gallery.length);
    const [name,alt] = p.gallery[index];
    center.src = photo(name);
    center.alt = alt;
    const previous=image(p.gallery[wrap(index-1,p.gallery.length)][0]);
    const next=image(p.gallery[wrap(index+1,p.gallery.length)][0]);
    back.replaceChildren(previous);
    forward.replaceChildren(next);
    fitImage(back,previous,.75);
    fitImage(center,center);
    fitImage(forward,next,.75);
    title.textContent = alt + ' (' + (index+1) + '/' + p.gallery.length + ')';
  }
  go(0);
  slides.append(back,center,forward);
  const older=button('Prev',()=>go(-1)),newer=button('Next',()=>go(1));
  older.setAttribute('aria-label','Previous photo');
  newer.setAttribute('aria-label','Next photo');
  bar.append(older,title,newer);
  let start;
  slides.ontouchstart = e => start=e.touches[0].clientX;
  slides.ontouchend = e => {
    const dx = e.changedTouches[0].clientX - start;
    if(Math.abs(dx)>42) go(dx>0?-1:1);
  };
  box.append(slides,bar);
}
function movie(box,p){
  const slate = make('div','slate'), info = make('div','slate-info');
  const poster = make('picture'), caption = make('div','caption');
  poster.append(image(p.still,p.alt));
  const video = make('video');
  Object.assign(video,{controls:true,playsInline:true,preload:'none',poster:photo(p.still)});
  video.setAttribute('aria-label',p.alt);
  const play = button('Play preview',()=>{
    video.src='assets/'+p.video+'.mp4';
    poster.replaceWith(video);
    slate.classList.add('playing');
    video.play().catch(()=>{
      if(video.error) caption.firstChild.textContent = 'Open the reel below';
    });
    video.focus({preventScroll:true});
  },'play');
  play.prepend(make('i'));
  info.append(make('small','','HAT! / SANDBOX'),make('b','',p.slate),play);
  caption.append(p.artistLink ? link(p.artistLink,'','Neethi’s reel') : make('span','',p.credit),make('span','','Preview · '+p.duration));
  slate.append(poster,info);
  box.append(slate,caption);
}
// Recurring Sandbox series use the same flip-card and independently
// addressable stories. New entries are data-only additions in projects.js.
function collectionLetter(p, initialStory){
  const interviews=Array.isArray(p.interviews);
  const stories=p.interviews||p.travelogues;
  const label=interviews?'Interviews':'Travelogues';
  const card=make('article','paper travel-paper'+(interviews?' interview-paper':''));
  const meta=make('div','meta'), turn=button('Turn back',()=>closeCard(true),'turn');
  const body=make('section','travel-body');
  meta.append(make('span','','HAT! / SANDBOX'),turn);
  card.append(meta,make('span','kind',p.kind),body);
  function render(storyId, update=false, focus=false){
    const story=stories.find(s=>s.id===storyId);
    const heading=make('h2','travel-title',story?(interviews?story.guest:story.title):p.title);
    heading.id='title-'+p.id;
    heading.tabIndex=-1;
    card.setAttribute('aria-labelledby',heading.id);
    body.querySelector('video')?.pause();
    body.replaceChildren();
    if(story){
      const back=button('← All '+label.toLowerCase(),()=>render(null,true,true),'travel-back');
      const eyebrow=interviews?[story.title,story.edition||story.date].filter(Boolean).join(' · '):story.place+' · '+story.date;
      body.append(back,make('p','travel-place',eyebrow),heading,make('p','description',story.description));
      if(story.video){
        const media=make('div','preview');
        movie(media,story);
        body.append(media);
      }else if(story.still){
        const media=make('div','travel-media');
        const anchor=link(story.link,'picture');
        anchor.append(image(story.still,story.alt||story.title));
        media.append(anchor);
        body.append(media);
      }
      if(story.credit&&!story.video)body.append(make('p','travel-credit',story.credit));
      const cta=link(story.link,'cta',story.action||(interviews?'Watch interview':'View travelogue'));
      cta.append(make('small','','↗'));
      body.append(cta);
    }else{
      body.append(heading,make('p','description',p.description));
      const shelf=make('div','travel-shelf');
      shelf.setAttribute('role','group');
      shelf.setAttribute('aria-label',label);
      for(const item of stories){
        const primary=interviews?item.guest:item.place;
        const entry=button('',()=>render(item.id,true,true),'travel-entry');
        entry.setAttribute('aria-label',interviews?primary+' — '+item.title:item.title+' — '+primary);
        if(interviews&&item.still){
          const thumb=image(item.still,'');
          thumb.className='interview-thumb';
          entry.append(thumb);
        }
        const main=make('span','travel-entry-main');
        main.append(make('strong','travel-city',primary),make('span','travel-story-title',item.title));
        const side=make('span','travel-entry-side');
        if(item.date||item.edition)side.append(make('span','travel-date',item.edition||item.date));
        if(item.format)side.append(make('span','travel-format',item.format));
        side.append(make('span','travel-arrow',interviews?'→':'↗'));
        entry.append(main,side);
        shelf.append(entry);
      }
      body.append(shelf);
    }
    card.dataset.story=story?.id||'';
    if(update)address(p.id+(story?'/'+story.id:''),!story);
    if(focus){heading.focus({preventScroll:true});window.scrollTo(0,0);}
    if(card.isConnected)layout();
  }
  card.showStory=(id,update=false,focus=false)=>render(id,update,focus);
  render(initialStory);
  return card;
}
function letter(p, storyId){
  if(p.travelogues||p.interviews)return collectionLetter(p,storyId);
  const card = make('article','paper');
  const meta = make('div','meta'), heading=make('h2','',p.title);
  const turn=button('Turn back',()=>closeCard(true),'turn');
  meta.append(make('span','','HAT! / SANDBOX'),turn);
  heading.id='title-'+p.id;
  heading.tabIndex=-1;
  card.setAttribute('aria-labelledby',heading.id);
  heading.style.outline='none';
  card.append(meta,make('span','kind',p.kind),heading,make('p','description',p.description));
  const box = make('div','preview');
  if(p.gallery) gallery(box,p);
  else if(p.video) movie(box,p);
  else {
    const anchor = link(p.link,'picture');
    anchor.append(image(p.picture || p.still || 'sticker-'+p.id,p.alt || 'HAT! at Figma Config India'));
    if(p.companion){
      const pair=make('div','image-pair');
      const second=link(p.link,'picture companion');
      second.append(image(p.companion[0],p.companion[1]));
      pair.append(anchor,second);
      fitImage(anchor,anchor.querySelector('img'));
      fitImage(second,second.querySelector('img'));
      box.append(pair);
    } else box.append(anchor);
    if(p.art) box.classList.add('notes');
    if(p.credit){
      const cap=make('div','caption');
      cap.append(make('span','',p.credit),make('span','',p.art?'Studio notes':'Film still'));
      box.append(cap);
    }
  }
  const cta=link(p.link,'cta',p.action);
  cta.append(make('small','',new URL(p.link).hostname==='www.instagram.com'?'Instagram':p.id==='roach'?'Browser game':'Interactive'));
  card.append(box,cta);
  return card;
}

// The first four visible vertical grid columns belong to the Sandbox identity.
// Count the partial cell at the left edge; the grid is centered, not left-aligned.
function logoClearance(w){
  const grid=parseFloat(getComputedStyle(room).backgroundSize);
  if(!Number.isFinite(grid)||grid<=0)return 0;
  const first=((w-grid)/2%grid+grid)%grid;
  const edge=first<.01||grid-first<.01?4*grid:first+3*grid;
  return Math.min(w,edge);
}
// Allow for the rotated square, bobbing, the enlarged drag/hover state and its shadow.
function stickerPad(s,a){
  const r=a*Math.PI/180;
  return Math.max(.545,(Math.abs(Math.cos(r))+Math.abs(Math.sin(r)))/2+.025)*s+8;
}
function stickerBounds(w,h,clear,s,a){
  const pad=stickerPad(s,a);
  return {minX:clear+pad,maxX:Math.max(clear+pad,w-pad),minY:pad,maxY:Math.max(pad,h-pad)};
}
// Coordinates are percentages of the usable wall and floor, to the right of the reserved strip.
const wide = [[16,18],[87.5,48],[49,19],[63,51],[12.5,80],[81.5,18],[12.5,47],[37.5,81],[37.5,50],[87.5,80],[62.5,80]];
let slots = projects.map((_,i)=>i), current=-1, indexed=false, fromList=false;
let drag=null, highest=2;
const moved = new Map();
const pieces = projects.map((p,i)=>{
  const piece=make('div','piece'), shell=make('div','shell'), bob=make('span','float');
  const front=button('',e=>{
    if(front.dataset.dragged && e.detail){delete front.dataset.dragged;return}
    show(i);
  },'front');
  front.setAttribute('aria-label',p.title);
  front.setAttribute('aria-expanded','false');
  bob.style.setProperty('--duration',(2.25+i%4*.4)+'s');
  bob.style.setProperty('--delay',(-.71*i)+'s');
  bob.append(image('sticker-'+p.id));
  front.append(bob);
  shell.append(front);
  piece.append(shell);
  canvas.append(piece);
  const row=button('',()=>show(i,true),'row');
  row.append(make('small','',two(i+1)),image('sticker-'+p.id),make('span','',p.title),make('small','',p.interviews ? p.interviews.length+' interviews' : p.travelogues ? p.travelogues.length+' travelogues' : p.kind));
  list.append(row);
  front.onpointerdown = e=>{
    if(e.button!==0||e.isPrimary===false||current>=0)return;
    delete front.dataset.dragged;
    drag={i,id:e.pointerId,x:e.clientX,y:e.clientY,left:piece.offsetLeft,top:piece.offsetTop};
    front.setPointerCapture(e.pointerId);
  };
  front.onpointermove=e=>{
    if(!drag||drag.i!==i||drag.id!==e.pointerId)return;
    const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
    if(!drag.active && Math.hypot(dx,dy)<6)return;
    drag.active=true;
    piece.classList.add('moving');
    front.dataset.dragged='yes';
    const w=room.clientWidth,h=room.clientHeight,clear=logoClearance(w);
    const {minX,maxX,minY,maxY}=stickerBounds(w,h,clear,front.offsetWidth,p.turn);
    const x=clamp(drag.left+dx,minX,maxX),y=clamp(drag.top+dy,minY,maxY);
    moved.set(i,[(x-clear)/(w-clear)*100,y/h*100]);
    piece.style.left=x+'px';
    piece.style.top=y+'px';
  };
  front.onlostpointercapture = ()=>{
    if(!drag||drag.i!==i)return;
    piece.classList.remove('moving');
    if(drag.active){
      $('#reset').hidden=false;
      piece.style.zIndex=++highest;
    }
    drag=null;
  };
  return {piece,front,shell,row};
});
function layout(){
  if(indexed)return;
  const w=room.clientWidth,small=w<=950;
  const clear=logoClearance(w), usable=Math.max(1,w-clear);
  room.style.setProperty('--sticker-clearance',clear+'px');
  const active=pieces[current];
  room.classList.toggle('narrow',!!active && w<1100);
  const ch=active?.card?.offsetHeight||0;
  // The paper sets the scene height on short screens. It is never internally scrolled.
  const capacity=wide.length;
  const extra=projects.length>capacity?Math.ceil((projects.length-capacity)/(usable<420?2:4)):0;
  const base=room.getBoundingClientRect().top+scrollY+document.querySelector('.sandbox-toolbar').offsetHeight;
  room.style.height=active?ch+(w<=540?26:44)+'px':extra?'calc(100svh - '+base+'px + '+extra*178+'px)':'';
  const h=room.clientHeight,viewH=h-(active?0:extra*178);
  const slim=usable<680 || usable/viewH<1.02;
  const cols=usable>=420?3:2;
  const rows=Math.ceil(Math.min(projects.length,capacity)/cols);
  const rowHeight=viewH/Math.max(1,rows);
  const size=slim ? Math.min(w*.225,usable/cols*.67,rowHeight*.68):Math.min(w*.146,usable/4*.75,viewH*.23);
  const gutter=active?(w-active.card.offsetWidth)/2:0;
  let side=0;
  pieces.forEach(({piece,front},i)=>{
    const p=projects[i],slot=slots[i];
    let [left,top]=wide[slot]||[50,50];
    let s=size*p.size, a=p.turn;
    if(slot>=capacity){
      const n=usable<420?2:4;
      left=(.5+(slot-capacity)%n)/n*100;
      top=(viewH+89+178*Math.floor((slot-capacity)/n))/h*100;
      s=Math.min(142,usable/n*.72)*p.size;
    }else if(slim){
      const row=Math.floor(slot/cols);
      const inRow=Math.min(cols,capacity-row*cols,projects.length-row*cols);
      left=(.5+slot%cols)/inRow*100;
      top=(row+.5)*rowHeight/h*100;
    }else top*=viewH/h;
    if(moved.has(i)) [left,top]=moved.get(i);
    let x=clear+left*usable/100,y=top*h/100,occluded=false;
    if(active){
      if(i===current){x=w/2;y=h/2;a=0}
      else{
        const right=side%2===0;
        const count=right?Math.ceil((projects.length-1)/2):Math.floor((projects.length-1)/2);
        const row=Math.floor(side/2);
        const pad=right||w<1100?0:Math.min(118,h*.19);
        const step=(h-pad)/count;
        s=Math.max(72,Math.min(gutter*.47,step*.78,190)*p.size);
        const shift=small?0:gutter*(row%2 ? .36 : .61);
        x=right?w-shift:shift;
        y=pad+(row+.5)*step;
        // When the logo remains visible beside a letter, keep the side stickers
        // in the free space between the reserved strip and the letter.
        if(!right&&w>=1100){
          const gap=gutter-clear;
          const fit=(gap-16)/(2*(stickerPad(1,a)-8));
          if(fit<44)occluded=true;
          else{s=Math.min(s,fit);x=clear+gap/2;}
        }
        side++;
      }
    }else{
      // Shrink only at exceptionally narrow viewports, then clamp the full
      // transformed sticker footprint rather than just its center.
      const factor=stickerPad(1,a)-8;
      s=Math.max(1,Math.min(s,(usable-16)/(2*factor),(h-16)/(2*factor)));
      const {minX,maxX,minY,maxY}=stickerBounds(w,h,clear,s,a);
      x=clamp(x,minX,maxX);y=clamp(y,minY,maxY);
    }
    piece.classList.toggle('logo-zone-hidden',occluded);
    piece.style.left=x+'px';piece.style.top=y+'px';
    piece.style.setProperty('--angle',a+'deg');
    piece.style.setProperty('--size',s+'px');
    piece.classList.toggle('low',y+s*.6+32>h);
    const halfLabel=p.title.length*3.8+15;
    front.style.setProperty('--label-adjust',(clamp(x,(active?0:clear)+halfLabel,Math.max((active?0:clear)+halfLabel,w-halfLabel))-x)+'px');
    front.inert=i===current||occluded||!!(active&&small);
    front.setAttribute('aria-expanded',i===current?'true':'false');
  });
}
function address(value,replace=false){
  const to=value?'#'+value:location.pathname+location.search;
  if(location.hash!==(value?'#'+value:'')) history[replace?'replaceState':'pushState'](null,'',to);
}
function retire(){
  const prev=pieces[current];
  if(!prev)return;
  paperObserver.unobserve(prev.card);
  prev.card.inert=true;
  prev.card.querySelector('video')?.pause();
  prev.piece.classList.remove('selected');
  prev.piece.classList.add('retiring');
  prev.timer=setTimeout(()=>{
    prev.piece.classList.remove('retiring');
    prev.card.remove();
    prev.card=null;
  },700);
}
function show(i,byIndex=false,update=true,storyId=null){
  if(!pieces[i])return;
  if(i===current){
    if(pieces[i].card?.showStory)pieces[i].card.showStory(storyId,update,true);
    return;
  }
  const fresh=current<0;
  if(fresh)fromList=byIndex;
  if(indexed)setList(false,false);
  retire();
  current=i;
  const item=pieces[i],p=projects[i];
  clearTimeout(item.timer);
  item.card?.remove();
  item.card=letter(p,storyId);
  item.shell.append(item.card);
  paperObserver.observe(item.card);
  item.piece.classList.remove('retiring');
  pieces.forEach(x=>x.piece.style.zIndex='');
  room.classList.add('open');
  $('#hint').hidden=$('#tools').hidden=true;
  $('#paging').hidden=false;
  $('#page').textContent=two(i+1)+' / '+two(projects.length);
  toggle.querySelector('span').textContent=fromList?'Index':'Back to room';
  toggle.querySelector('svg').style.display='none';
  layout();
  item.piece.classList.add('selected');
  if(update)address(p.id+(item.card.dataset.story?'/'+item.card.dataset.story:''),!fresh);
  window.scrollTo(0,0);
  item.card.querySelector('h2').focus({preventScroll:true});
}
function closeCard(back=false,update=true){
  if(current<0)return;
  const prev=pieces[current];
  retire();
  current=-1;
  room.classList.remove('open');
  $('#paging').hidden=true;
  $('#hint').hidden=$('#tools').hidden=false;
  toggle.querySelector('svg').style.display='';
  toggle.querySelector('span').textContent='Index';
  layout();
  if(back&&fromList){
    setList(true,update);
    prev.row.focus({preventScroll:true});
    prev.row.scrollIntoView({block:'nearest'});
  }else{
    if(update)address('',true);
    prev.front.focus({preventScroll:true});
    window.scrollTo(0,0);
  }
  fromList=false;
}
function setList(open,update=true){
  indexed=open;
  list.hidden=!open;
  canvas.hidden=open;
  $('#hint').hidden=$('#tools').hidden=open;
  toggle.querySelector('span').textContent=open?'Back to room':'Index';
  if(open){room.style.height='';list.querySelector('button').focus({preventScroll:true})}
  else layout();
  if(update)address(open?'index':'');
  window.scrollTo(0,0);
}
function locate(){
  let hash=location.hash.slice(1);
  // Preserve existing shared links to the original Pune sticker.
  if(hash==='quiet-pune'){
    hash='out-of-office/pune';
    address(hash,true);
  }
  const [id,storyId]=hash.split('/');
  const i=projects.findIndex(p=>p.id===id);
  if(i>=0)show(i,false,false,storyId);
  else{closeCard(false,false);setList(hash==='index',false)}
}
toggle.onclick=()=>current>=0?closeCard(true):setList(!indexed);
$('#prev').onclick=()=>show(wrap(current-1));
$('#next').onclick=()=>show(wrap(current+1));
function reset(){
  moved.clear();
  pieces.forEach(x=>x.piece.style.zIndex='');
  $('#reset').hidden=true;
  layout();
}
$('#reset').onclick=()=>{slots=projects.map((_,i)=>i);reset()};
$('#shuffle').onclick=()=>{
  for(let i=slots.length-1;i>0;i--){
    const j=Math.floor(Math.random()*i);
    [slots[i],slots[j]]=[slots[j],slots[i]];
  }
  reset();
  $('#reset').hidden=false;
};
// Dismiss the open letter on a click elsewhere. Capture before any
// background sticker can open a different card on the same click.
document.addEventListener('click',e=>{
  if(current<0||pieces[current].card.contains(e.target))return;
  // Explicit header and footer controls keep their navigation behavior.
  if(e.target.closest('header a,header button,.sandbox-toolbar button,.inner-page-footer a,#site-menu'))return;
  e.preventDefault();
  e.stopPropagation();
  closeCard(true);
},true);
document.addEventListener('keydown',e=>{
  if($('#site-menu').open)return;
  if(e.key==='Escape'){
    if(current>=0)closeCard(true);
    else if(indexed){setList(false);toggle.focus()}
  }
  if(e.target.matches('video')||current<0||e.metaKey||e.ctrlKey||e.altKey)return;
  if(e.key==='ArrowRight'||e.key==='ArrowLeft'){
    const dir=e.key==='ArrowRight'?1:-1;
    const g=e.target.closest('.preview')?.querySelector('.gallery');
    if(g)g.querySelector(dir===1?'button:last-child':'button:first-child').click();
    else show(wrap(current+dir));
  }
});
addEventListener('hashchange',locate);
addEventListener('resize',layout);
new ResizeObserver(layout).observe(room);
document.fonts.ready.then(layout);
locate();
requestAnimationFrame(()=>requestAnimationFrame(()=>room.classList.add('ready')));

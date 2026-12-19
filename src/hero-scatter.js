(() => {
'use strict';
const hero=document.querySelector('[data-hat-hero]');if(!hero)return;
const unit=hero.querySelector('.hat-stair-unit'),canvas=unit.querySelector('canvas'),context=canvas.getContext('2d'),video=unit.querySelector('video'),poster=new Image(),words=[...hero.querySelectorAll('[data-hero-word]')],card=hero.querySelector('.hat-hero-preview'),image=card.querySelector('img'),caption=card.querySelector('[data-preview-title]'),media=card.querySelector('.hat-preview-media'),enlarge=card.querySelector('.hat-preview-enlarge'),close=card.querySelector('.hat-preview-close'),lightbox=document.querySelector('.hat-hero-lightbox'),motion=hero.querySelector('.hat-motion-start'),reduce=matchMedia('(prefers-reduced-motion: reduce)'),finePointer=matchMedia('(hover: hover) and (pointer: fine)');
let active=null,pinned=false,closeTimer=0,inView=true,manualPlay=false,suppressFocus=false,lastTime=-1,anchor=null,openingAnimation=null,shownAt=0;
const metadata={branding:['Branding','illustrations.webp'],ux:['UX','screens.webp'],tech:['Tech','video.webp'],murals:['Murals','gallery.webp'],videos:['Videos','video.webp'],ips:['IPs','screens.webp'],illustrations:['Illustrations','illustrations.webp'],'art-direction':['Art Direction','art-direction.webp'],photography:['Photography','art-direction.webp'],content:['Content','gallery.webp'],'integrated-campaigns':['Integrated Campaigns','screens.webp']};
const asset=name=>'assets/hero-scatter/'+name;
for(const name of new Set(Object.values(metadata).map(item=>item[1]))){const preload=new Image();preload.src=asset(name);}
function draw(){const source=video.readyState>=2?video:poster;if(!context||(source===poster&&!poster.naturalWidth))return;const r=unit.getBoundingClientRect(),scale=Math.min(devicePixelRatio||1,1.75),w=Math.round(r.width*scale),h=Math.round(r.height*scale);if(!w||!h)return;if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;}context.globalCompositeOperation='source-over';context.filter='none';context.fillStyle='#ff0004';context.fillRect(0,0,w,h);context.save();context.globalCompositeOperation='multiply';context.filter='grayscale(1) brightness(4) contrast(2)';context.drawImage(source,198,202,1040,712,0,0,w,h);context.restore();}
function allowed(){return inView&&!document.hidden&&!active&&!lightbox.open&&(!reduce.matches||manualPlay);}
function updatePlayback(){if(!allowed()){video.pause();return;}video.play().then(()=>motion.hidden=true).catch(()=>motion.hidden=false);}
function videoFrame(){if(inView&&!document.hidden)draw();video.requestVideoFrameCallback(videoFrame);}
if(video.requestVideoFrameCallback)video.requestVideoFrameCallback(videoFrame);else{const tick=()=>{if(!video.paused&&video.currentTime!==lastTime){lastTime=video.currentTime;draw();}requestAnimationFrame(tick);};requestAnimationFrame(tick);}
function clearTimer(){clearTimeout(closeTimer);}
function hide(restore=false){clearTimer();const previous=active;words.forEach(button=>button.setAttribute('aria-expanded','false'));active=null;pinned=false;anchor=null;openingAnimation?.cancel();card.hidden=true;card.removeAttribute('data-pinned');if(restore&&previous){suppressFocus=true;previous.focus({preventScroll:true});queueMicrotask(()=>suppressFocus=false);}updatePlayback();}
function position(){
 if(!active||card.hidden||!anchor)return;
 const r=hero.getBoundingClientRect(),u=unit.getBoundingClientRect(),intro=hero.querySelector('.hat-hero-intro').getBoundingClientRect(),header=document.querySelector('.site-header').getBoundingClientRect();
 const point={x:u.left-r.left+anchor.x*u.width,y:u.top-r.top+anchor.y*u.height},w=card.offsetWidth,h=card.offsetHeight,small=matchMedia('(max-width:700px)').matches;
 const maxX=Math.max(24,r.width-w-32),minX=small?28:Math.min(maxX,intro.right-r.left+34),maxY=Math.max(24,r.height-h-26),minY=Math.min(maxY,small?intro.bottom-r.top+24:Math.max(124,header.bottom-r.top+34));
 const x=Math.max(minX,Math.min(point.x,maxX)),y=Math.max(minY,Math.min(point.y-h,maxY));
 card.style.left=x+'px';card.style.top=y+'px';card.style.transformOrigin=`${point.x-x}px ${point.y-y}px`;
}
function show(button,{pin=false,keyboard=false,point=null}={}){
 if(pinned&&!pin&&!keyboard&&active!==button)return;
 clearTimer();const changed=active!==button||card.hidden;active=button;pinned=pin||keyboard;
 const u=unit.getBoundingClientRect(),b=button.getBoundingClientRect();
 if(changed||!anchor)anchor={x:((point?.x??b.left+b.width/2)-u.left)/u.width,y:((point?.y??b.top+b.height/2)-u.top)/u.height};
 const item=metadata[button.dataset.heroWord];words.forEach(word=>word.setAttribute('aria-expanded',String(word===button)));
 image.alt='Sample visual for '+item[0];const src=asset(item[1]);if(image.getAttribute('src')!==src)image.src=src;caption.textContent=item[0];card.setAttribute('aria-label',item[0]+' image preview');media.setAttribute('aria-label','Enlarge '+item[0]+' preview');enlarge.setAttribute('aria-label','Enlarge '+item[0]+' preview');card.hidden=false;card.toggleAttribute('data-pinned',pinned);position();
 if(changed){shownAt=performance.now();openingAnimation?.cancel();if(!reduce.matches)openingAnimation=card.animate([{opacity:0,scale:'.16',translate:'0 8px'},{opacity:1,scale:'1',translate:'0 0'}],{duration:180,easing:'cubic-bezier(.2,.8,.2,1)'});}
 updatePlayback();
}
function delayedHide(){clearTimer();closeTimer=setTimeout(()=>{if(!pinned&&!card.matches(':hover')&&!card.contains(document.activeElement)&&!words.some(button=>button.matches(':hover')||button.matches(':focus-visible')))hide();},180);}
words.forEach(button=>{
 button.addEventListener('pointerenter',event=>{if(event.pointerType!=='touch'&&finePointer.matches)show(button,{point:{x:event.clientX,y:event.clientY}});});
 button.addEventListener('pointerleave',delayedHide);
 button.addEventListener('focus',()=>{if(!suppressFocus&&button.matches(':focus-visible'))show(button,{keyboard:true});});
 button.addEventListener('blur',delayedHide);
 button.addEventListener('click',event=>{event.stopPropagation();const pin=!finePointer.matches||event.detail===0;if(active===button&&pinned&&pin)hide();else show(button,{pin,point:event.detail?{x:event.clientX,y:event.clientY}:null});});
});
card.addEventListener('pointerenter',clearTimer);card.addEventListener('pointerleave',delayedHide);card.addEventListener('focusin',clearTimer);card.addEventListener('focusout',delayedHide);close.addEventListener('click',()=>hide(true));image.addEventListener('load',position);
function openImage(event){if(!active||(event?.detail>0&&performance.now()-shownAt<200))return;const target=lightbox.querySelector('img');target.src=image.src;target.alt=image.alt;lightbox.querySelector('p').textContent=caption.textContent;video.pause();lightbox.showModal();}
media.addEventListener('click',openImage);enlarge.addEventListener('click',openImage);lightbox.querySelector('button').addEventListener('click',()=>lightbox.close());lightbox.addEventListener('close',()=>hide(true));lightbox.addEventListener('click',event=>{if(event.target!==lightbox)return;const r=lightbox.getBoundingClientRect();if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)lightbox.close();});
document.addEventListener('pointerdown',event=>{if(active&&!lightbox.open&&!card.contains(event.target)&&!event.target.closest('[data-hero-word]'))hide();});document.addEventListener('keydown',event=>{if(event.key==='Escape'&&!lightbox.open&&active){event.preventDefault();hide(true);}});
poster.addEventListener('load',draw);poster.src=asset('staircase-poster.png');video.addEventListener('loadeddata',()=>{draw();updatePlayback();});video.addEventListener('seeked',draw);video.addEventListener('error',()=>{draw();motion.hidden=true;});new ResizeObserver(()=>{draw();position();}).observe(unit);new ResizeObserver(position).observe(card);new IntersectionObserver(entries=>{inView=entries[0].isIntersecting;if(!inView&&active)hide();updatePlayback();},{threshold:.05}).observe(hero);window.addEventListener('resize',position);window.addEventListener('scroll',()=>{if(active&&!pinned)hide();},{passive:true});document.addEventListener('visibilitychange',updatePlayback);reduce.addEventListener('change',()=>{motion.hidden=!reduce.matches;updatePlayback();});motion.addEventListener('click',()=>{manualPlay=true;updatePlayback();});if(reduce.matches)motion.hidden=false;video.muted=true;updatePlayback();
})();

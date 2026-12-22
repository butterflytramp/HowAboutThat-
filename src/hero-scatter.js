(() => {
'use strict';
const hero=document.querySelector('[data-hat-hero]');if(!hero)return;
const unit=hero.querySelector('.hat-stair-unit'),canvas=unit.querySelector('canvas'),context=canvas.getContext('2d'),video=unit.querySelector('video'),poster=new Image(),motion=hero.querySelector('.hat-motion-start'),reduce=matchMedia('(prefers-reduced-motion: reduce)');
let inView=true,manualPlay=false,lastTime=-1;
function draw(){const source=video.readyState>=2?video:poster;if(!context||(source===poster&&!poster.naturalWidth))return;const r=unit.getBoundingClientRect(),scale=Math.min(devicePixelRatio||1,1.75),w=Math.round(r.width*scale),h=Math.round(r.height*scale);if(!w||!h)return;if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;}context.globalCompositeOperation='source-over';context.filter='none';context.fillStyle='#ff0004';context.fillRect(0,0,w,h);context.save();context.globalCompositeOperation='multiply';context.filter='grayscale(1) brightness(4) contrast(2)';context.drawImage(source,198,202,1040,712,0,0,w,h);context.restore();}
function updatePlayback(){if(!inView||document.hidden||reduce.matches&&!manualPlay){video.pause();return;}video.play().then(()=>motion.hidden=true).catch(()=>motion.hidden=false);}
function videoFrame(){if(inView&&!document.hidden)draw();video.requestVideoFrameCallback(videoFrame);}
if(video.requestVideoFrameCallback)video.requestVideoFrameCallback(videoFrame);else{const tick=()=>{if(!video.paused&&video.currentTime!==lastTime){lastTime=video.currentTime;draw();}requestAnimationFrame(tick);};requestAnimationFrame(tick);}
poster.addEventListener('load',draw);poster.src='/assets/hero-scatter/staircase-poster.png';
video.addEventListener('loadeddata',()=>{draw();updatePlayback();});video.addEventListener('seeked',draw);video.addEventListener('error',()=>{draw();motion.hidden=true;});
new ResizeObserver(draw).observe(unit);
new IntersectionObserver(entries=>{inView=entries[0].isIntersecting;updatePlayback();},{threshold:.05}).observe(hero);
document.addEventListener('visibilitychange',updatePlayback);
reduce.addEventListener('change',()=>{motion.hidden=!reduce.matches;updatePlayback();});
motion.addEventListener('click',()=>{manualPlay=true;updatePlayback();});
if(reduce.matches)motion.hidden=false;video.muted=true;updatePlayback();
})();

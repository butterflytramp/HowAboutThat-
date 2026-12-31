(() => {
'use strict';
const hero=document.querySelector('[data-hat-hero]');if(!hero)return;
const unit=hero.querySelector('.hat-stair-unit'),canvas=unit.querySelector('canvas'),context=canvas.getContext('2d'),video=unit.querySelector('video'),poster=new Image(),motion=hero.querySelector('.hat-motion-start'),reduce=matchMedia('(prefers-reduced-motion: reduce)');
let inView=true,manualPlay=!reduce.matches,lastTime=-1;
let fontsReady=false;
function draw(){const source=video.readyState>=2?video:poster;if(!context||(source===poster&&!poster.naturalWidth))return;const r=unit.getBoundingClientRect(),scale=Math.min(devicePixelRatio||1,1.75),w=Math.round(r.width*scale),h=Math.round(r.height*scale);if(!w||!h)return;if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;}context.globalCompositeOperation='source-over';context.filter='none';context.fillStyle='#ff0004';context.fillRect(0,0,w,h);context.save();context.globalCompositeOperation='multiply';context.filter='grayscale(1) brightness(4) contrast(2)';context.drawImage(source,198,202,1040,712,0,0,w,h);context.restore();}
function updatePlayback() {
  if (!inView || document.hidden || !manualPlay) {
    video.pause();
    return;
  }
  if (!fontsReady || !video.paused) return;
  video.play().catch(() => {
    if (video.paused && !video.error) {
      motion.textContent='Play the stairs';
      motion.hidden=false;
    }
  });
}
video.addEventListener('playing', () => {
  motion.textContent='Pause the stairs';
  motion.hidden=false;
});
function videoFrame(){if(inView&&!document.hidden)draw();video.requestVideoFrameCallback(videoFrame);}
if(video.requestVideoFrameCallback)video.requestVideoFrameCallback(videoFrame);else{const tick=()=>{if(!video.paused&&video.currentTime!==lastTime){lastTime=video.currentTime;draw();}requestAnimationFrame(tick);};requestAnimationFrame(tick);}
poster.addEventListener('load',draw);poster.src='/assets/hero-scatter/staircase-poster.png';
video.addEventListener('loadeddata',()=>{draw();updatePlayback();});video.addEventListener('seeked',draw);video.addEventListener('error',()=>{draw();motion.hidden=true;});
new ResizeObserver(draw).observe(unit);
new IntersectionObserver(entries=>{inView=entries[0].isIntersecting;updatePlayback();},{threshold:.05}).observe(hero);
document.addEventListener('visibilitychange',updatePlayback);
reduce.addEventListener('change',()=>{manualPlay=!reduce.matches;
  motion.textContent='Play the stairs';updatePlayback();});
motion.addEventListener('click',()=>{manualPlay=video.paused;
  motion.textContent=manualPlay?'Pause the stairs':'Play the stairs';
  updatePlayback();});
motion.hidden=false;
video.muted=true;
// Let the headline render before competing for bandwidth with the film.
document.fonts.ready.then(() => {
  fontsReady=true;
  updatePlayback();
});
})();

(()=>{
const footer=document.querySelector('.eye-footer');if(!footer)return;
const reduced=matchMedia('(prefers-reduced-motion: reduce)');let visible=false,pending=0,lastPoint=null;
function reset(){footer.style.setProperty('--eye-x','0px');footer.style.setProperty('--eye-y','0px')}
function motion(){footer.classList.toggle('eyes-awake',visible&&!document.hidden&&!reduced.matches);if(reduced.matches)reset()}
new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;motion()},{threshold:.1}).observe(footer);
document.addEventListener('visibilitychange',motion);reduced.addEventListener('change',motion);
function look(x,y){if(reduced.matches||!visible)return;const eye=footer.querySelector('.footer-letter-eye').getBoundingClientRect(),cx=eye.x+eye.width/2,cy=eye.y+eye.height/2;const max=eye.width*.13;footer.style.setProperty('--eye-x',Math.max(-max,Math.min(max,(x-cx)/90))+'px');footer.style.setProperty('--eye-y',Math.max(-max*.55,Math.min(max*.55,(y-cy)/90))+'px')}
footer.addEventListener('pointermove',e=>{if(e.pointerType==='touch')return;lastPoint=[e.clientX,e.clientY];if(pending)return;pending=requestAnimationFrame(()=>{pending=0;look(...lastPoint)})});
footer.addEventListener('pointerleave',reset);
footer.querySelector('.enquiry-form').addEventListener('focusin',e=>{const r=e.target.getBoundingClientRect();look(r.x+r.width/2,r.y+r.height/2)});
})();

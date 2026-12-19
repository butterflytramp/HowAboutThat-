const frames=[...document.querySelectorAll('.work img')];
const reduceMotion=matchMedia('(prefers-reduced-motion: reduce)');
const motion=document.querySelector('#motion-toggle');
let index=0,playing=!reduceMotion.matches,ready=false,timer;
function sync(){clearInterval(timer);motion.textContent=playing?'Pause image loop':'Play image loop';motion.setAttribute('aria-label',motion.textContent);if(playing&&ready&&!document.hidden)timer=setInterval(()=>{frames[index].classList.remove('active');index=(index+1)%frames.length;frames[index].classList.add('active')},450)}
motion.addEventListener('click',()=>{playing=!playing;sync()});
document.addEventListener('visibilitychange',sync);
reduceMotion.addEventListener('change',()=>{playing=!reduceMotion.matches;sync()});
Promise.all(frames.map(image=>image.decode().catch(()=>null))).then(()=>{ready=true;sync()});sync();
const toggle=document.querySelector('.menu-toggle'),menu=document.querySelector('#menu');
function closeMenu(){menu.hidden=true;toggle.setAttribute('aria-expanded','false');toggle.setAttribute('aria-label','Open menu')}
toggle.addEventListener('click',()=>{const open=toggle.getAttribute('aria-expanded')==='true';menu.hidden=open;toggle.setAttribute('aria-expanded',String(!open));toggle.setAttribute('aria-label',open?'Open menu':'Close menu')});
document.addEventListener('keydown',event=>{if(event.key==='Escape'){closeMenu();toggle.focus()}if(event.code==='Space'&&event.target===document.body){event.preventDefault();playing=!playing;sync()}});
document.addEventListener('click',event=>{if(!menu.hidden&&!menu.contains(event.target)&&!toggle.contains(event.target))closeMenu()});



function scaleLayout(){const fold=document.querySelector('.fold');const mobile=innerWidth<=700;const scale=mobile?Math.min(.58,fold.clientWidth*.38/353):Math.min(fold.clientWidth/1440,fold.clientHeight/1024);fold.style.setProperty('--logo-scale',scale);fold.style.setProperty('--menu-scale',mobile?.75:scale)}addEventListener('resize',scaleLayout);scaleLayout();

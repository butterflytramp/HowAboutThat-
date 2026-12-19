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


function scaleLogo(){const panel=document.querySelector('.studio-panel');panel.style.setProperty('--logo-scale',Math.min((panel.clientWidth-36)/353,panel.clientHeight/1024));}addEventListener('resize',scaleLogo);scaleLogo();
const next=document.querySelector('.news-next'),track=document.querySelector('.news-track'),status=document.querySelector('.news-status');let newsBusy=false;
next.addEventListener('click',async()=>{if(newsBusy)return;newsBusy=true;const first=track.firstElementChild;if(!reduceMotion.matches){const clone=first.cloneNode(true);clone.setAttribute('aria-hidden','true');clone.inert=true;track.append(clone);const distance=first.getBoundingClientRect().width+parseFloat(getComputedStyle(track).gap);await track.animate([{transform:'translateX(0)'},{transform:`translateX(-${distance}px)`}],{duration:420,easing:'cubic-bezier(.22,1,.36,1)'}).finished;clone.remove();}track.append(first);status.textContent=track.firstElementChild.querySelector('h3').textContent+' shown first';newsBusy=false;});

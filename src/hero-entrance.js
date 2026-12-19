(()=>{
 const hero=document.querySelector('.hero-wide-statement');
 if(!hero)return;
 const root=document.documentElement;
 const lines=[...hero.querySelectorAll('.hero-line')];
 const pieces=[...hero.querySelectorAll('.studio-positioning,.studio-actions,.studio-photo-small,.studio-letter-art,.studio-photo-team')];
 const animations=[];
 let complete=false;
 const reduced=matchMedia('(prefers-reduced-motion:reduce)');
 function finish(){
  if(complete)return;
  complete=true;clearTimeout(window.hatIntroFallback);
  hero.classList.add('hero-is-settled','hero-sequence-complete');
  root.classList.remove('hat-intro-enabled');
  for(const animation of animations)animation.cancel();
  window.removeEventListener('wheel',skip);window.removeEventListener('touchmove',skip);
  window.removeEventListener('keydown',onKey);window.removeEventListener('resize',skip);
 }
 function skip(){finish()}
 function onKey(e){if(['ArrowDown','PageDown','End',' '].includes(e.key))finish()}
 if(reduced.matches||scrollY>20||location.hash){finish();return}
 window.addEventListener('wheel',skip,{passive:true});window.addEventListener('touchmove',skip,{passive:true});
 window.addEventListener('keydown',onKey);window.addEventListener('resize',skip,{passive:true});
 reduced.addEventListener('change',finish,{once:true});
 Promise.all([document.fonts.load('112px Boldonse'),document.fonts.load('21px Geist')]).then(()=>{
  if(complete)return;
  const from=lines.map(line=>line.getBoundingClientRect());
  hero.classList.add('hero-is-settled');
  const to=lines.map(line=>line.getBoundingClientRect());
  const hold=1900,move=1250;
  lines.forEach((line,i)=>{
   const a=from[i],b=to[i];
   const transform=`translate(${a.left-b.left}px,${a.top-b.top}px) scale(${a.width/b.width})`;
   animations.push(line.animate([{transform},{transform:'translate(0,0) scale(1)'}],{delay:hold,duration:move,easing:'cubic-bezier(.16,1,.3,1)',fill:'both'}));
  });
  pieces.forEach((piece,i)=>{
   const delay=hold+move+(i<2?180:650+(i-2)*150);
   animations.push(piece.animate([{opacity:0,transform:'translateY(24px)',clipPath:'inset(100% 0 0)'},{opacity:1,transform:'translateY(0)',clipPath:'inset(0 0 0)'}],{delay,duration:i<2?650:750,easing:'cubic-bezier(.16,1,.3,1)',fill:'both'}));
  });
  Promise.all(animations.map(animation=>animation.finished)).then(finish).catch(()=>{});
 }).catch(finish);
 window.addEventListener('pageshow',e=>{if(e.persisted)finish()});
})();

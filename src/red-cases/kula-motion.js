(()=>{
 const root=document.getElementById('kula-passing-glimpse');if(!root)return;
 const toggle=root.querySelector('.km-toggle');const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 let paused=reduced.matches,visible=false;
 const update=()=>{root.classList.toggle('km-paused',paused||!visible||document.hidden);toggle.textContent=paused?'Play animation':'Pause animation';toggle.setAttribute('aria-pressed',String(!paused));};
 toggle.addEventListener('click',()=>{paused=!paused;root.querySelectorAll('.km-element').forEach(el=>el.style.animationPlayState='');update();});
 reduced.addEventListener('change',()=>{paused=reduced.matches;update();});
 document.addEventListener('visibilitychange',update);
 if('IntersectionObserver' in window)new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;update();},{threshold:.08}).observe(root);else visible=true;
 update();
})();
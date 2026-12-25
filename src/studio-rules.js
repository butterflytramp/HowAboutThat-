(() => {
    const hero = document.querySelector('.hero');
    const highlight = hero.querySelector('.hero-highlight');
    const landing = hero.querySelector('.landing');
    const steps = [...landing.children];
    const timing = [[.08,.63],[.31,.83],[.43,.96]];
    const compact = matchMedia('(max-width:900px)');
    const reduced = matchMedia('(prefers-reduced-motion:reduce)');
    let heroHeight = 0;
    let distances = [];
    let frame = 0;

    function draw() {
      frame = 0;
      const progress = Math.max(0,Math.min(1,scrollY / heroHeight));
      steps.forEach((step,index) => {
        const [start,end] = timing[index];
        const t = Math.max(0,Math.min(1,(progress-start)/(end-start)));
        const position = reduced.matches ? Number(progress < .5) : (1-t)**2.4;
        step.style.setProperty('--landing-drop',distances[index]*position+'px');
      });
    }

    function measure() {
      heroHeight = hero.clientHeight;
      if (!compact.matches) {
        // Project the highlight into the settled headline and ignore the text entrance.
        const line = highlight.closest('.line');
        const transform = new DOMMatrixReadOnly(getComputedStyle(line).transform);
        const markerTop = parseFloat(getComputedStyle(highlight).top);
        const markerOffset = line.offsetTop+transform.f+markerTop*transform.d;
        landing.style.setProperty('--landing-top',heroHeight*.23+markerOffset*.345+'px');
      }
      distances = steps.map(step => heroHeight-landing.offsetTop-landing.offsetHeight+step.offsetHeight+1);
      draw();
      landing.toggleAttribute('data-ready',true);
    }

    function schedule() {
      if (!frame) frame = requestAnimationFrame(draw);
    }

    // Let the existing hero and its fonts lay out before aligning the top step.
    window.addEventListener('load',() => {
      document.fonts.ready.then(() => requestAnimationFrame(measure));
    },{once:true});
    window.addEventListener('resize',() => requestAnimationFrame(measure),{passive:true});
    window.addEventListener('scroll',schedule,{passive:true});
    reduced.addEventListener('change',schedule);
  })();

(()=>{const groups=[["Question the brief.", "Share the credit.", "Turn a profit.", "Ask the dog\u2019s name first.", "Build what we recommend.", "Own our slip-ups.", "Think past launch.", "Move it 1px. Move it back.", "Buy ice cream by the tub.", "Trust our gut."], ["Pitch. Ever.", "Outsource your work.", "Skip the boring bits.", "Post because it\u2019s Tuesday.", "Design for juries.", "Schedule all-nighters.", "Nod for a living.", "Borrow a cause for likes.", "Haggle over fees.", "Speak fluent bullshit."]],details=[["Tell us what needs to change. We\u2019ll ask a few questions before deciding what to make.", "Put the names of the people who made it on the work.", "Price the work so the people doing it can make a living.", "There\u2019s always time for a proper introduction.", "The people talking through the idea are the people making it.", "If we missed something, we\u2019ll say so and work out the fix.", "Stay close enough to see what happens when people use it.", "Tiny adjustments earn their keep when they make something easier to use.", "Enough to go round the studio.", "When something feels off, we bring it up while there\u2019s time to change it."], ["Paid or unpaid. We\u2019ll gladly walk you through work we\u2019ve already made.", "You meet the team that will actually do the work.", "The checks and fixes count as work, too.", "We post when we have something worth showing.", "The people who use the work get the deciding vote.", "We plan the project around working hours.", "If we disagree with the brief, you\u2019ll hear why.", "A cause deserves more than a slot in a content calendar.", "If the budget changes, let\u2019s revisit the scope.", "You can expect a straight answer, even when it\u2019s awkward."]],labels=['Yes, we do.','No, we don’t.'];
const root=document.querySelector('#house-rules'),grid=root.querySelector('.hr-grid'),toggle=root.querySelector('.hr-switch');
let current=null,side=0;
function activate(tile){
 if(current)current.setAttribute('aria-expanded','false');
 current=tile;if(tile)tile.setAttribute('aria-expanded','true');
}
function render(){
 activate(null);root.toggleAttribute('data-no',!!side);toggle.setAttribute('aria-checked',String(!!side));
 root.querySelector('h2').textContent=labels[side];root.querySelector('.hr-alt').textContent=labels[1-side];
 grid.replaceChildren(...groups[side].map((title,i)=>{
  const b=document.createElement('button');b.type='button';b.className='hr-rule';b.setAttribute('aria-expanded','false');
  b.innerHTML='<strong></strong><span class="hr-drawer"><span><span class="hr-detail"></span></span></span>';
  b.querySelector('strong').textContent=title;b.querySelector('.hr-detail').textContent=details[side][i];b.setAttribute('aria-label',title);b.setAttribute('aria-description',details[side][i]);
  b.onpointerenter=e=>{if(e.pointerType!=='touch')activate(b)};
  b.onpointerleave=e=>{if(e.pointerType!=='touch'&&current===b)activate(null)};
  b.onfocus=()=>{if(b.matches(':focus-visible'))activate(b)};
  b.onblur=()=>{if(current===b)activate(null)};
  b.onclick=e=>activate(current===b&&(e.pointerType==='touch'||e.detail===0)?null:b);
  return b;
 }));
}
toggle.onclick=()=>{side=1-side;render()};
root.onkeydown=e=>{if(e.key==='Escape')activate(null)};
render();
})()

(() => {
 'use strict';
 const reduced=window.matchMedia?window.matchMedia('(prefers-reduced-motion: reduce)'):{matches:true};
 const header=document.querySelector('.header'),nav=document.querySelector('#navigation'),toggle=document.querySelector('.menu-toggle');
 const hero=document.querySelector('.bw-hero'),camera=document.querySelector('.bw-hero-camera');
 const progress=document.createElement('div');progress.className='read-progress';progress.setAttribute('aria-hidden','true');document.body.append(progress);
 let frame=null,lastY=window.scrollY||0;
 function paint(){
  frame=null;const y=window.scrollY||0;
  const scrolled=y>(hero?hero.offsetHeight-80:180);
  header?.classList.toggle('is-scrolled',scrolled);
  if(!scrolled)header?.classList.remove('is-visible');
  else if(Math.abs(y-lastY)>4)header?.classList.toggle('is-visible',y<lastY);
  lastY=y;
  const limit=document.documentElement.scrollHeight-window.innerHeight;
  progress.style.transform='scaleX('+(limit>0?Math.min(1,Math.max(0,y/limit)):0)+')';
  if(hero&&camera){const moving=!reduced.matches&&window.innerWidth>=768;const offset=Math.min(window.innerHeight,Math.max(0,-hero.getBoundingClientRect().top));camera.style.setProperty('--camera-y',moving?Math.min(8,offset*.015).toFixed(2)+'px':'0px');}
 }
 function schedule(){if(frame===null)frame=window.requestAnimationFrame(paint);}
 window.addEventListener('scroll',schedule,{passive:true});window.addEventListener('resize',schedule,{passive:true});reduced.addEventListener?.('change',schedule);
 toggle?.addEventListener('click',()=>{if(toggle.getAttribute('aria-expanded')==='true')nav?.querySelector('a')?.focus();});
 document.addEventListener('click',e=>{if(toggle?.getAttribute('aria-expanded')==='true'&&!nav?.contains(e.target)&&!toggle.contains(e.target))toggle.click();});
 document.addEventListener('focusin',e=>{if(toggle?.getAttribute('aria-expanded')==='true'&&!nav?.contains(e.target)&&!toggle.contains(e.target))toggle.click();});
 paint();
})();

// Word masks follow scroll position and reverse over the same reveal range.
(() => {
 'use strict';
 const reduce=window.matchMedia?.('(prefers-reduced-motion: reduce)');
 const headings=[...document.querySelectorAll('[data-heading-reveal]')];
 const root=document.documentElement;
 let frame=null,enabled=false,started=false,arrival=0;
 let entries=[];
 const clamp=n=>Math.min(1,Math.max(0,n));
 function revealAll(){
  enabled=false;if(frame!==null)cancelAnimationFrame(frame);frame=null;
  root.classList.remove('heading-motion','heading-scrub');
  headings.forEach(h=>h.classList.add('is-revealed'));
 }
 if(reduce?.matches||!window.requestAnimationFrame){revealAll();return;}
 try {
  entries=headings.map(heading=>{
   const words=[];
   heading.querySelectorAll('.heading-lead,.heading-tone').forEach(part=>{
    const fragment=document.createDocumentFragment();
    // Keep NBSP with the following word, preserving selectable text and spacing.
    part.textContent.split(/([ \t\r\n]+)/).forEach(token=>{
     if(!token)return;
     if(/^\s+$/.test(token)){fragment.append(document.createTextNode(token));return;}
     const mask=document.createElement('span'),word=document.createElement('span');
     mask.className='word-clip';word.className='heading-word';word.textContent=token;
     mask.append(word);fragment.append(mask);words.push(word);
    });
    part.replaceChildren(fragment);
   });
   return {heading,words,last:-1};
  });
  function paint(now){
   frame=null;if(!enabled)return;
   const vh=window.innerHeight,initial=clamp((now-arrival)/800);
   // Read geometry together, then write transforms without changing layout.
   const states=entries.map(entry=>{
    const rect=entry.heading.getBoundingClientRect();
    const range=Math.max(100,vh*.28+Math.min(rect.height*.4,vh*.12));
    const documentBottom=rect.bottom+Math.max(0,window.scrollY);
    const exitRange=Math.max(56,Math.min(vh*.24,documentBottom*.8));
    const entering=clamp((vh*.9-rect.top)/range);
    const leaving=clamp((rect.bottom+8)/exitRange);
    const progress=Math.min(initial,entering,leaving);
    return {entry,progress};
   });
   states.forEach(({entry,progress})=>{
    if(Math.abs(entry.last-progress)<.0005)return;
    entry.last=progress;entry.heading.classList.toggle('is-revealed',progress>=.999);
    const stagger=Math.min(.42,(entry.words.length-1)*.045);
    entry.words.forEach((word,index)=>{
     const delay=entry.words.length>1?index/(entry.words.length-1)*stagger:0;
     const value=clamp((progress-delay)/(1-stagger));
     const eased=value*value*(3-2*value);
     word.style.setProperty('--word-y',((1-eased)*112).toFixed(2)+'%');
     word.style.setProperty('--word-alpha',eased.toFixed(3));
    });
   });
   if(initial<1)schedule();
  }
  function schedule(){if(enabled&&frame===null)frame=requestAnimationFrame(paint);}
  function activate(){
   enabled=true;arrival=performance.now();entries.forEach(e=>e.last=-1);
   root.classList.add('heading-scrub');schedule();
  }
  function start(){if(started)return;started=true;if(reduce?.matches){revealAll();return;}activate();}
  window.addEventListener('scroll',schedule,{passive:true});
  window.addEventListener('resize',schedule,{passive:true});
  window.addEventListener('pageshow',schedule);
  document.fonts?.ready.then(schedule);
  reduce?.addEventListener?.('change',e=>{if(e.matches)revealAll();else if(started)activate();});
  if(root.classList.contains('intro-active')&&!root.classList.contains('intro-leaving')){
   document.addEventListener('focus:intro-reveal',start,{once:true});
   setTimeout(start,3500);
  }else start();
 } catch {revealAll();}
})();

(() => {
 'use strict';
 document.querySelectorAll('[data-showcase]').forEach(showcase=>{
  const track=showcase.querySelector('.bw-projects'),cards=[...track.children];
  const controls=showcase.querySelector('.showcase-controls'),prev=controls.querySelector('[data-showcase-prev]'),next=controls.querySelector('[data-showcase-next]'),counter=controls.querySelector('.showcase-count');
  if(!track.scrollBy)return;
  controls.hidden=false;
  function measure(){const width=cards[0].getBoundingClientRect().width||track.clientWidth;const gap=parseFloat(getComputedStyle(track).columnGap)||24;const visible=Math.max(1,Math.round(track.clientWidth/(width||1)));return {step:width+gap,visible};}
  function update(){const {step,visible}=measure();const first=Math.max(0,Math.min(cards.length-1,Math.round(track.scrollLeft/(step||1))));const last=Math.min(cards.length,first+visible);counter.textContent=(last===first+1?String(last):`${first+1}–${last}`)+' / '+cards.length;prev.disabled=track.scrollLeft<=2;next.disabled=track.scrollLeft>=track.scrollWidth-track.clientWidth-2;}
  function move(dir){const {step,visible}=measure();const reduce=window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;track.scrollBy({left:dir*step*visible,behavior:reduce?'instant':'smooth'});}
  prev.addEventListener('click',()=>move(-1));next.addEventListener('click',()=>move(1));
  track.addEventListener('scroll',update,{passive:true});window.addEventListener('resize',update,{passive:true});update();
 });
})();

// Built objects: no coordinates are invented while the real map is pending.
(() => {
 'use strict';
 const panels=[...document.querySelectorAll('[data-built-panel]')];if(!panels.length)return;
 function render(view){const active=view==='map'?'map':'photos';panels.forEach(p=>p.hidden=p.dataset.builtPanel!==active);document.querySelectorAll('.built-view-controls [data-built-view]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.builtView===active)));}
 document.querySelectorAll('[data-built-view]').forEach(button=>button.addEventListener('click',()=>{const url=new URL(window.location.href);url.searchParams.set('view',button.dataset.builtView);history.pushState(null,'',url);render(button.dataset.builtView);if(button.closest('[data-built-panel]'))document.querySelector('.built-view-controls [data-built-view="photos"]')?.focus();}));
 window.addEventListener('popstate',()=>render(new URL(window.location.href).searchParams.get('view')));
 render(new URL(window.location.href).searchParams.get('view'));
})();

// Resolve initial section links after the buildless page and its font are ready.
(() => {
 if(!location.hash)return;
 function jump(){try{document.getElementById(decodeURIComponent(location.hash.slice(1)))?.scrollIntoView({behavior:'instant',block:'start'});}catch{/* Invalid fragments leave the page at its normal position. */}}
 if(document.fonts?.ready)document.fonts.ready.then(jump);else jump();
})();

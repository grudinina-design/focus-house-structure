/* Brand entrance and mouse affordances. No dependencies; content is always usable. */
(() => {
 'use strict';
 const root=document.documentElement;
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const fine=matchMedia('(hover: hover) and (pointer: fine)');
 const contrast=matchMedia('(forced-colors: active)');
 const key='byhome-intro-v30';
 const started=performance.now();
 let seen=false;
 try {seen=sessionStorage.getItem(key)==='seen';}catch{/* Storage is optional. */}
 const navigation=performance.getEntriesByType?.('navigation')[0];
 const isHome=/\/(?:index\.html)?$/.test(location.pathname);
 const replayRequested=new URLSearchParams(location.search).get('intro')==='play';
 const eligible=isHome&&!contrast.matches&&!reduced.matches&&!navigator.connection?.saveData&&!location.hash&&navigation?.type!=='back_forward';
 let introActive=eligible&&(!seen||replayRequested),launching=false;
 let finishTimer,removeTimer,hardStop;
 let animations=[];
 function cleanup(){
  root.classList.remove('intro-active','intro-launching','intro-leaving');
  animations.forEach(animation=>animation.cancel());animations=[];
  document.querySelector('.intro-photo')?.replaceChildren();
 }
 function finish(immediate=false){
  if(!introActive)return;
  introActive=false;
  clearTimeout(finishTimer);clearTimeout(hardStop);
  document.dispatchEvent(new Event('focus:intro-reveal'));
  if(immediate){clearTimeout(removeTimer);cleanup();}
  else {root.classList.add('intro-leaving');removeTimer=setTimeout(cleanup,180);}
 }
 function launch(){
  if(!introActive||launching)return;
  const hero=document.querySelector('.bw-hero'),seed=document.querySelector('[data-intro-seed]');
  const view=document.querySelector('.intro-view'),photo=document.querySelector('.intro-photo');
  const image=hero?.querySelector('.bw-hero-image');
  if(!hero||!seed||!view?.animate||!image?.naturalWidth||window.scrollY>8){finish(true);return;}
  launching=true;clearTimeout(finishTimer);clearTimeout(hardStop);
  const target=hero.getBoundingClientRect(),origin=seed.getBoundingClientRect();
  // One stable, full-size photo is revealed by the growing window; it never stretches.
  Object.assign(view.style,{left:target.left+'px',top:target.top+'px',width:target.width+'px',height:target.height+'px',borderRadius:getComputedStyle(hero).borderRadius});
  photo.replaceChildren(...['.bw-hero-camera','.bw-hero-shade'].map(selector=>hero.querySelector(selector).cloneNode(true)));
  const top=origin.top-target.top,left=origin.left-target.left;
  const from=`inset(${top}px ${target.width-left-origin.width}px ${target.height-top-origin.height}px ${left}px round 0px)`;
  root.classList.add('intro-launching');
  const grow=view.animate([{clipPath:from},{clipPath:'inset(0px 0px 0px 0px round '+getComputedStyle(hero).borderRadius+')'}],{duration:860,easing:'cubic-bezier(.76,0,.24,1)',fill:'both'});
  const develop=photo.animate([{opacity:0,offset:0},{opacity:0,offset:.12},{opacity:1,offset:.62},{opacity:1,offset:1}],{duration:860,fill:'both'});
  animations=[grow,develop];
  grow.finished.then(()=>finish()).catch(()=>{/* User input may cancel the reveal. */});
  hardStop=setTimeout(()=>finish(true),1100);
 }
 function remember(){try{sessionStorage.setItem(key,'seen');}catch{/* No persistence required. */}}
 if(introActive){
  root.classList.add('intro-active','intro-shown');
  remember();
  // Independent of images, fonts, app.js, and window.load.
  hardStop=setTimeout(launch,1600);
 }
 function replay(){
  if(reduced.matches||contrast.matches)return;
  // The guide replays the actual entrance on the home page, with its real hero.
  location.assign('index.html?v=30&intro=play');
 }
 function ready(){
  if(introActive){
   if(replayRequested)window.scrollTo({top:0,behavior:'instant'});
   const image=document.querySelector('.bw-hero-image'),logo=document.querySelector('.intro-logo');
   const assets=Promise.allSettled([document.fonts?.ready,image?.decode?.(),logo?.decode?.()]);
   assets.then(()=>{if(introActive&&!launching)finishTimer=setTimeout(launch,Math.max(0,700-(performance.now()-started)));});
  }
  const skip=()=>finish(true);
  document.addEventListener('keydown',skip,{capture:true});
  document.addEventListener('pointerdown',skip,{capture:true,passive:true});
  window.addEventListener('wheel',skip,{passive:true});
  window.addEventListener('resize',skip,{passive:true});
  window.addEventListener('pagehide',()=>{skip();cleanup();});
  window.addEventListener('pageshow',e=>{if(e.persisted)cleanup();});
  document.querySelectorAll('[data-replay-intro]').forEach(button=>{
   button.disabled=reduced.matches||contrast.matches;
   button.addEventListener('click',replay);
   [reduced,contrast].forEach(query=>query.addEventListener('change',()=>{button.disabled=reduced.matches||contrast.matches;}));
  });
  initPointer();
 }
 [reduced,contrast].forEach(query=>query.addEventListener('change',()=>{if(query.matches)finish(true);}));
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',ready,{once:true});else ready();

 function initPointer(){
  const pointer=document.createElement('div');pointer.className='focus-pointer';pointer.setAttribute('aria-hidden','true');
  pointer.innerHTML='<span class="focus-pointer-ring"></span><span class="focus-pointer-label"></span>';
  document.body.append(pointer);
  const label=pointer.querySelector('.focus-pointer-label');
  let enabled=false,visible=false,raf=0,x=0,y=0,px=0,py=0,lastTarget=null;
  const interactive='a,button,summary,[role="button"],label[for],input[type="checkbox"],input[type="radio"]';
  function hide(){visible=false;pointer.classList.remove('is-visible','is-pressed');cancelAnimationFrame(raf);raf=0;}
  function updateCapability(){enabled=fine.matches&&!reduced.matches&&!contrast.matches;root.classList.toggle('cursor-enabled',enabled);if(!enabled)hide();}
  function targetState(target){
   lastTarget=target;
   if(target.closest('dialog[open],iframe,input:not([type="checkbox"]):not([type="radio"]),textarea,select,[contenteditable="true"],:disabled,[aria-disabled="true"]')){hide();return false;}
   const photo=target.closest('.case-image,[data-image],#expand-house,#expand-plan');
   const project=target.closest('.bw-project,.project-img');
   const action=target.closest(interactive);
   const carousel=!action&&target.closest('[data-showcase] .bw-projects');
   const text=photo?'Смотреть':project?'Проект':carousel?'Листать':'';
   label.textContent=text;pointer.classList.toggle('has-label',!!text);
   pointer.classList.toggle('is-action',!!action||!!project);
   return true;
  }
  function paint(){
   raf=0;if(!visible)return;
   px+=(x-px)*.36;py+=(y-py)*.36;
   pointer.style.transform=`translate3d(${px}px,${py}px,0)`;
   if(Math.abs(x-px)+Math.abs(y-py)>.25)raf=requestAnimationFrame(paint);
  }
  document.addEventListener('pointermove',e=>{
   if(!enabled||e.pointerType!=='mouse'){hide();return;}
   x=e.clientX;y=e.clientY;
   if(!targetState(e.target))return;
   if(!visible){px=x;py=y;visible=true;pointer.classList.add('is-visible');}
   if(!raf)raf=requestAnimationFrame(paint);
  },{passive:true});
  document.addEventListener('pointerout',e=>{if(!e.relatedTarget)hide();});
  document.addEventListener('pointerdown',e=>{if(e.pointerType!=='mouse')hide();else pointer.classList.add('is-pressed');},{passive:true});
  document.addEventListener('pointerup',()=>pointer.classList.remove('is-pressed'),{passive:true});
  document.addEventListener('keydown',e=>{if(e.key==='Tab')hide();});
  document.addEventListener('visibilitychange',()=>{if(document.hidden)hide();});
  window.addEventListener('blur',hide);
  window.addEventListener('scroll',()=>{
   if(visible){const target=document.elementFromPoint(x,y);if(target&&target!==lastTarget)targetState(target);}
  },{passive:true});
  // Top-layer dialogs keep their native pointer; the decorative follower stays out.
  new MutationObserver(()=>{if(document.querySelector('dialog[open]'))hide();}).observe(document.body,{subtree:true,attributes:true,attributeFilter:['open']});
  [fine,reduced,contrast].forEach(query=>query.addEventListener('change',updateCapability));
  updateCapability();
 }
})();

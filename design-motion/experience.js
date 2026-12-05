/* Brand entrance and mouse affordances. No dependencies; content is always usable. */
(() => {
 'use strict';
 const root=document.documentElement;
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const fine=matchMedia('(hover: hover) and (pointer: fine)');
 const contrast=matchMedia('(forced-colors: active)');
 const key='focus-intro-v21';
 const started=performance.now();
 let seen=false;
 try {seen=sessionStorage.getItem(key)==='seen';}catch{/* Storage is optional. */}
 const navigation=performance.getEntriesByType?.('navigation')[0];
 const eligible=!contrast.matches&&!reduced.matches&&!navigator.connection?.saveData&&!location.hash&&navigation?.type!=='back_forward';
 let introActive=eligible&&!seen;
 let finishTimer,removeTimer,hardStop;
 function reveal(){
  if(!introActive)return;
  introActive=false;
  clearTimeout(finishTimer);clearTimeout(hardStop);
  root.classList.add('intro-leaving');
  // Start heading reveals with the curtain, rather than behind it.
  document.dispatchEvent(new Event('focus:intro-reveal'));
  removeTimer=setTimeout(()=>{root.classList.remove('intro-active','intro-leaving');},420);
 }
 function remember(){try{sessionStorage.setItem(key,'seen');}catch{/* No persistence required. */}}
 if(introActive){
  root.classList.add('intro-active');
  remember();
  // Independent of images, fonts, app.js, and window.load.
  hardStop=setTimeout(reveal,1600);
 }
 function replay(){
  if(reduced.matches)return;
  clearTimeout(removeTimer);clearTimeout(finishTimer);clearTimeout(hardStop);
  root.classList.remove('intro-active','intro-leaving');
  void root.offsetWidth;
  introActive=true;root.classList.add('intro-active');
  finishTimer=setTimeout(reveal,1050);
 }
 function ready(){
  if(introActive){
   const image=document.querySelector('main img:not([loading="lazy"])');
   const assets=Promise.allSettled([document.fonts?.ready,image?.decode?.()]);
   assets.then(()=>{if(introActive)finishTimer=setTimeout(reveal,Math.max(0,900-(performance.now()-started)));});
  }
  document.addEventListener('keydown',reveal,{capture:true});
  document.addEventListener('pointerdown',reveal,{capture:true,passive:true});
  window.addEventListener('wheel',reveal,{passive:true});
  window.addEventListener('pagehide',()=>{reveal();root.classList.remove('intro-active','intro-leaving');});
  window.addEventListener('pageshow',e=>{if(e.persisted)root.classList.remove('intro-active','intro-leaving');});
  document.querySelectorAll('[data-replay-intro]').forEach(button=>{
   button.disabled=reduced.matches;
   button.addEventListener('click',replay);
   reduced.addEventListener('change',()=>{button.disabled=reduced.matches;});
  });
  initPointer();
 }
 reduced.addEventListener('change',()=>{if(reduced.matches)reveal();});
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

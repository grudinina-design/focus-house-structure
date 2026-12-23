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
  pointer.innerHTML='<svg class="focus-pointer-shape" viewBox="0 0 24 28" width="24" height="28" aria-hidden="true"><path fill="#191919" stroke="#f7f7f5" stroke-width="1.7" stroke-linejoin="round"/></svg>';
  document.body.append(pointer);
  const path=pointer.querySelector('path'),shape=pointer.querySelector('svg');
  // Matching cubic segments let the arrow become a circle without crossfading.
  const arrow=[12,3,15.07,10,18.13,17,21.2,24,18.13,22.33,15.07,20.67,12,19,8.93,20.67,5.87,22.33,2.8,24,5.87,17,8.93,10,12,3];
  const circle=[12,5,15.866,5,19,8.134,19,12,19,15.866,15.866,19,12,19,8.134,19,5,15.866,5,12,5,8.134,8.134,5,12,5];
  let enabled=false,visible=false,raf=0,x=0,y=0,amount=0,velocity=0,goal=0,lastTime=0,lastTarget=null;
  const actions='a[href],button,summary,[role="button"],label[for],input[type="checkbox"],input[type="radio"]';
  function draw(){
   const n=arrow.map((v,i)=>(v+(circle[i]-v)*amount).toFixed(3));
   path.setAttribute('d',`M${n[0]} ${n[1]} C${n.slice(2,8).join(' ')} C${n.slice(8,14).join(' ')} C${n.slice(14,20).join(' ')} C${n.slice(20,26).join(' ')} Z`);
   shape.style.transform=`translate(-12px,${-(3+9*amount)}px)`;
   pointer.dataset.shape=goal?'circle':'arrow';
  }
  function hide(){visible=false;pointer.classList.remove('is-visible','is-pressed');root.classList.remove('cursor-active');cancelAnimationFrame(raf);raf=0;lastTime=0;}
  function updateCapability(){enabled=fine.matches&&!reduced.matches&&!contrast.matches;root.classList.toggle('cursor-enabled',enabled);if(!enabled)hide();}
  function targetState(target){
   lastTarget=target;
   if(!(target instanceof Element)||target.closest('dialog[open],iframe,input:not([type="checkbox"]):not([type="radio"]),textarea,select,[contenteditable="true"],:disabled,[aria-disabled="true"]')){hide();return false;}
   const action=target.closest(actions);
   // A label for a disabled control must not look clickable.
   const disabledLabel=action?.matches('label[for]')&&document.getElementById(action.htmlFor)?.disabled;
   goal=action&&!disabledLabel?1:0;
   return true;
  }
  function paint(time){
   raf=0;if(!visible)return;
   const dt=lastTime?Math.min((time-lastTime)/1000,.025):1/60;lastTime=time;
   velocity+=((goal-amount)*300-velocity*25)*dt;
   amount+=velocity*dt;
   if(Math.abs(goal-amount)<.001&&Math.abs(velocity)<.01){amount=goal;velocity=0;}
   draw();
   if(amount!==goal||velocity!==0)raf=requestAnimationFrame(paint);else lastTime=0;
  }
  function schedule(){if(!raf)raf=requestAnimationFrame(paint);}
  document.addEventListener('pointermove',e=>{
   if(!enabled||e.pointerType!=='mouse'){hide();return;}
   x=e.clientX;y=e.clientY;
   if(!targetState(e.target))return;
   // Position follows the real hotspot directly; only the silhouette is animated.
   pointer.style.transform=`translate3d(${x}px,${y}px,0)`;
   if(!visible){visible=true;amount=goal;velocity=0;draw();pointer.classList.add('is-visible');root.classList.add('cursor-active');}
   schedule();
  },{passive:true});
  document.addEventListener('pointerout',e=>{if(!e.relatedTarget)hide();});
  document.addEventListener('pointerdown',e=>{if(e.pointerType!=='mouse')hide();else pointer.classList.add('is-pressed');},{passive:true});
  document.addEventListener('pointerup',()=>pointer.classList.remove('is-pressed'),{passive:true});
  document.addEventListener('keydown',e=>{if(e.key==='Tab')hide();});
  document.addEventListener('visibilitychange',()=>{if(document.hidden)hide();});
  window.addEventListener('blur',hide);window.addEventListener('pagehide',hide);
  window.addEventListener('scroll',()=>{
   if(visible){const target=document.elementFromPoint(x,y);if(target&&target!==lastTarget&&targetState(target))schedule();}
  },{passive:true});
  new MutationObserver(()=>{if(document.querySelector('dialog[open]'))hide();}).observe(document.body,{subtree:true,attributes:true,attributeFilter:['open']});
  [fine,reduced,contrast].forEach(query=>query.addEventListener('change',updateCapability));
  draw();updateCapability();
 }
})();

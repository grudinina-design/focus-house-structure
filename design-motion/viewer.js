/* Fit-to-screen images with keyboard, double-tap, drag and pinch zoom. */
(() => {
 'use strict';
 const dialog=document.getElementById('image-dialog');if(!dialog)return;
 const viewport=dialog.querySelector('.viewer-viewport'),surface=dialog.querySelector('.viewer-surface'),image=dialog.querySelector('.lightbox-image');
 const plus=dialog.querySelector('[data-zoom-in]'),minus=dialog.querySelector('[data-zoom-out]'),fit=dialog.querySelector('[data-zoom-reset]'),output=dialog.querySelector('.viewer-zoom-value');
 let zoom=1,baseW=0,baseH=0,raf=0,drag=null,pinch=null,hadPinch=false,lastTap=null,lastTouch=0;
 const pointers=new Map();
 const clamp=value=>Math.max(1,Math.min(3,value));
 function localPoint(clientX,clientY){const rect=viewport.getBoundingClientRect();return {x:clientX-rect.left,y:clientY-rect.top};}
 function imagePoint(point){return {x:(viewport.scrollLeft+point.x-Math.max(0,(viewport.clientWidth-baseW*zoom)/2))/zoom,y:(viewport.scrollTop+point.y-Math.max(0,(viewport.clientHeight-baseH*zoom)/2))/zoom};}
 function paint(){
  if(!dialog.open)return;
  const width=baseW*zoom,height=baseH*zoom;
  surface.style.width=Math.max(viewport.clientWidth,width)+'px';surface.style.height=Math.max(viewport.clientHeight,height)+'px';
  image.style.width=width+'px';image.style.height=height+'px';
  dialog.toggleAttribute('data-zoomed',zoom>1.01);minus.disabled=zoom<=1.01;plus.disabled=zoom>=2.99;
  output.value=Math.round(zoom*100)+'%';output.textContent=output.value;
 }
 function setZoom(value,point={x:viewport.clientWidth/2,y:viewport.clientHeight/2},anchor=imagePoint(point)){
  zoom=clamp(value);paint();
  viewport.scrollLeft=Math.max(0,(viewport.clientWidth-baseW*zoom)/2)+anchor.x*zoom-point.x;
  viewport.scrollTop=Math.max(0,(viewport.clientHeight-baseH*zoom)/2)+anchor.y*zoom-point.y;
 }
 function reset(){
  if(!dialog.open)return;
  surface.style.width='100%';surface.style.height='100%';image.style.width='100%';image.style.height='100%';
  zoom=1;const ratio=Math.min(viewport.clientWidth/(image.naturalWidth||1),viewport.clientHeight/(image.naturalHeight||1));
  baseW=(image.naturalWidth||1)*ratio;baseH=(image.naturalHeight||1)*ratio;
  paint();viewport.scrollLeft=0;viewport.scrollTop=0;
 }
 function scheduleReset(){cancelAnimationFrame(raf);raf=requestAnimationFrame(reset);}
 function clearGesture(){pointers.clear();drag=null;pinch=null;hadPinch=false;lastTap=null;delete dialog.dataset.dragging;}
 dialog.addEventListener('focus:imagechange',()=>{clearGesture();zoom=1;scheduleReset();});
 image.addEventListener('load',scheduleReset);
 dialog.addEventListener('close',()=>{clearGesture();zoom=1;delete dialog.dataset.zoomed;cancelAnimationFrame(raf);});
 window.addEventListener('resize',()=>{clearGesture();scheduleReset();},{passive:true});
 plus.addEventListener('click',()=>setZoom(zoom+.5));minus.addEventListener('click',()=>setZoom(zoom-.5));fit.addEventListener('click',reset);
 viewport.addEventListener('dblclick',e=>{if(performance.now()-lastTouch<600)return;e.preventDefault();setZoom(zoom>1?1:2,localPoint(e.clientX,e.clientY));});
 function pair(){const [a,b]=[...pointers.values()];return {distance:Math.hypot(a.x-b.x,a.y-b.y),point:localPoint((a.x+b.x)/2,(a.y+b.y)/2)};}
 viewport.addEventListener('pointerdown',e=>{
  if(e.pointerType==='mouse'&&e.button!==0)return;
  if(e.pointerType==='touch')lastTouch=performance.now();
  viewport.setPointerCapture(e.pointerId);pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});
  if(pointers.size===2){const p=pair();pinch={distance:p.distance,zoom,anchor:imagePoint(p.point)};hadPinch=true;lastTap=null;drag=null;}
  else if(pointers.size===1){drag={id:e.pointerId,x:e.clientX,y:e.clientY,left:viewport.scrollLeft,top:viewport.scrollTop,moved:false};if(zoom>1)dialog.dataset.dragging='';}
 });
 viewport.addEventListener('pointermove',e=>{
  if(!pointers.has(e.pointerId))return;
  pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});
  if(pointers.size===2&&pinch){const p=pair();setZoom(pinch.zoom*p.distance/Math.max(1,pinch.distance),p.point,pinch.anchor);}
  else if(drag&&drag.id===e.pointerId){const dx=e.clientX-drag.x,dy=e.clientY-drag.y;if(Math.abs(dx)+Math.abs(dy)>8){drag.moved=true;lastTap=null;}if(zoom>1){viewport.scrollLeft=drag.left-dx;viewport.scrollTop=drag.top-dy;}}
 });
 function release(e,cancelled=false){
  if(!pointers.has(e.pointerId))return;
  if(!cancelled&&e.pointerType==='touch'&&!hadPinch&&drag&&!drag.moved){
   const now=performance.now(),point=localPoint(e.clientX,e.clientY);
   if(lastTap&&now-lastTap.time<320&&Math.hypot(point.x-lastTap.x,point.y-lastTap.y)<40){setZoom(zoom>1?1:2,point);lastTap=null;}
   else lastTap={...point,time:now};
  }
  pointers.delete(e.pointerId);pinch=null;drag=null;delete dialog.dataset.dragging;
  if(!pointers.size)hadPinch=false;
  if(viewport.hasPointerCapture(e.pointerId))viewport.releasePointerCapture(e.pointerId);
 }
 viewport.addEventListener('pointerup',e=>release(e));viewport.addEventListener('pointercancel',e=>release(e,true));
 dialog.addEventListener('keydown',e=>{
  if(!dialog.open||e.ctrlKey||e.metaKey||e.altKey)return;
  if(['+','=','-','0'].includes(e.key)){e.preventDefault();e.stopPropagation();if(e.key==='0')reset();else setZoom(zoom+(e.key==='-'?-.5:.5));}
  else if(zoom>1&&['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key)){e.preventDefault();e.stopPropagation();viewport.scrollBy({left:e.key==='ArrowLeft'?-64:e.key==='ArrowRight'?64:0,top:e.key==='ArrowUp'?-64:e.key==='ArrowDown'?64:0,behavior:'instant'});}
 },true);
})();

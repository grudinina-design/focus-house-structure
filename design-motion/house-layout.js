/* Keep long project names whole, including their bound preposition. */
(() => {
 const heading=document.querySelector('.house-summary h1');if(!heading)return;
 let frame=0,lastWidth=0;
 function fit(){
  frame=0;heading.style.removeProperty('--house-title-size');
  const style=getComputedStyle(heading),available=heading.clientWidth-2;
  if(available<=0)return;
  const measure=document.createElement('span');measure.setAttribute('aria-hidden','true');
  Object.assign(measure.style,{position:'fixed',visibility:'hidden',whiteSpace:'pre',width:'max-content',font:style.font,letterSpacing:style.letterSpacing});
  document.body.append(measure);let widest=0;
  for(const token of heading.textContent.split(/[ \t\r\n]+/)){measure.textContent=token.toLocaleUpperCase('ru');widest=Math.max(widest,measure.getBoundingClientRect().width);}
  measure.remove();
  if(widest>available)heading.style.setProperty('--house-title-size',(parseFloat(style.fontSize)*available/widest).toFixed(2)+'px');
 }
 function schedule(){cancelAnimationFrame(frame);frame=requestAnimationFrame(fit);}
 function start(){fit();document.fonts?.ready.then(schedule);new ResizeObserver(entries=>{const width=entries[0].contentRect.width;if(Math.abs(width-lastWidth)>.5){lastWidth=width;schedule();}}).observe(heading.parentElement);}
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
})();

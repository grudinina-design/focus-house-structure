/* Russian short words stay with the next word. Text and inline markup remain selectable. */
(() => {
 'use strict';
 const app=document.getElementById('app');
 if(!app)return;
 const excluded='script,style,noscript,svg,math,code,pre,kbd,samp,input,textarea,select,[contenteditable]';
 const blocks='h1,h2,h3,h4,h5,h6,p,li,dt,dd,figcaption,blockquote,label,button,summary,th,td,caption,legend';
 const shortWords='из-под|из-за|без|для|над|под|при|про|обо|во|ко|со|об|на|по|за|из|от|до|в|к|с|у|о|и';
 const join=new RegExp('(?<![\\p{L}\\p{N}_-])(?:'+shortWords+')([ \\t\\r\\n]+)(?=[«„“"\'(\\[]*[\\p{L}\\p{N}])','giu');
 function apply(scope){
  const groups=new Map();
  const walker=document.createTreeWalker(scope,NodeFilter.SHOW_TEXT,{acceptNode(node){
   return node.parentElement?.closest(excluded)?NodeFilter.FILTER_REJECT:NodeFilter.FILTER_ACCEPT;
  }});
  let node;
  while((node=walker.nextNode())){
   const block=node.parentElement.closest(blocks)||node.parentElement;
   if(!groups.has(block))groups.set(block,[]);
   groups.get(block).push(node);
  }
  groups.forEach(nodes=>{
   let text='',offset=0;
   const segments=nodes.map(node=>{const start=offset;offset+=node.data.length;text+=node.data;return {node,start,end:offset};});
   join.lastIndex=0;
   const edits=[];let match;
   while((match=join.exec(text))){
    const start=match.index+match[0].length-match[1].length;
    edits.push({start,end:start+match[1].length});
   }
   if(!edits.length)return;
   segments.forEach(segment=>{
    let value=segment.node.data;
    // Work backwards: replacing several spaces never shifts a later edit.
    for(let i=edits.length-1;i>=0;i--){
     const edit=edits[i];
     if(edit.start>=segment.end||edit.end<=segment.start)continue;
     const from=Math.max(0,edit.start-segment.start),to=Math.min(value.length,edit.end-segment.start);
     value=value.slice(0,from)+(edit.start>=segment.start?'\u00a0':'')+value.slice(to);
    }
    if(value!==segment.node.data)segment.node.data=value;
   });
  });
 }
 apply(app);
 document.querySelectorAll('.intro-caption').forEach(apply);
 // Catalog results, selected models, map details and validation messages are rendered later.
 const observer=new MutationObserver(records=>{
  const scopes=new Set();
  records.forEach(record=>{
   const element=record.type==='characterData'?record.target.parentElement:record.target;
   if(element instanceof Element&&!element.closest(excluded))scopes.add(element.closest(blocks)||element);
  });
  observer.disconnect();
  try {scopes.forEach(scope=>{if(app.contains(scope))apply(scope);});}
  finally {watch();}
 });
 function watch(){observer.observe(app,{childList:true,characterData:true,subtree:true});}
 watch();
})();

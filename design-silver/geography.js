'use strict';

const focusGeography=Object.freeze({
 moscow:{id:'moscow',label:'Москва и область',fullLabel:'Москва и Московская область',city:'Москва',headline:'Дома в столичном регионе',text:'Москва и Московская область. Здесь появятся геопривязанные объекты Focus House.'},
 sochi:{id:'sochi',label:'Сочи',fullLabel:'Сочи',city:'Сочи',headline:'Дома на Черноморском побережье',text:'Сочи показан на схеме Краснодарского края. Здесь появятся геопривязанные объекты Focus House.'}
});
function activeGeography(){const value=new URLSearchParams(location.search).get('region');return Object.hasOwn(focusGeography,value)?value:'all';}
function geographyUrl(region='all',objectId=''){const p=new URLSearchParams({v:'12'});if(Object.hasOwn(focusGeography,region)){p.set('region',region);if(objectId)p.set('object',objectId);}return 'map.html?'+p.toString();}
function geographySymbol(){return '<span class="geo-marker-symbol" aria-hidden="true"><span></span></span>';}
function geographyHouseSymbol(){return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m3 10 9-7 9 7M5 9v12h14V9M9 21v-8h6v8"/></svg>';}
function geographyPoint(region,longitude,latitude){
 const g=focusMapGeometry.regions[region];if(!g||!Number.isFinite(longitude)||!Number.isFinite(latitude)||Math.abs(latitude)>85||Math.abs(longitude)>180)return null;
 const {n,c,centralMeridian}=focusMapGeometry.projection,lon=longitude<0?longitude+360:longitude,rho=Math.sqrt(c-2*n*Math.sin(latitude*Math.PI/180))/n,theta=n*(lon-centralMeridian)*Math.PI/180;
 const x=(rho*Math.sin(theta)*g.scale+g.offsetX)/focusMapGeometry.width*100,y=(rho*Math.cos(theta)*g.scale+g.offsetY)/focusMapGeometry.height*100;
 return x>=3&&x<=97&&y>=3&&y<=97?{x,y}:null;
}
function geographyObjects(region){
 return (typeof focusBuiltObjects==='undefined'?[]:focusBuiltObjects).filter((o,i,all)=>o&&typeof o.id==='string'&&/^[a-z0-9-]+$/.test(o.id)&&o.region===region&&typeof o.title==='string'&&geographyPoint(region,o.longitude,o.latitude)&&all.findIndex(x=>x?.id===o.id)===i);
}
function activeGeographyObject(){const id=new URLSearchParams(location.search).get('object');return geographyObjects(activeGeography()).find(o=>o.id===id)||null;}
function geographyContext(){const region=activeGeography(),object=activeGeographyObject();return {scope:object?'object':'region',id:region,label:focusGeography[region]?.fullLabel||'Москва, Московская область и Сочи',...(object?{objectId:object.id,objectTitle:object.title}:{})};}
function geographyPins(region,selected='',compact=false){
 return geographyObjects(region).map(o=>{const p=geographyPoint(region,o.longitude,o.latitude);return `<div class="geo-house-location" style="--region-x:${p.x}%;--region-y:${p.y}%">${compact?`<a class="geo-house-pin" href="${geographyUrl(region,o.id)}" aria-label="Посмотреть построенный дом: ${esc(o.title)}">${geographyHouseSymbol()}</a>`:`<button class="geo-house-pin" type="button" data-map-object="${esc(o.id)}" aria-pressed="${o.id===selected}" aria-controls="atlas-details" aria-label="Построенный дом: ${esc(o.title)}">${geographyHouseSymbol()}</button>`}</div>`;}).join('');
}
function geographyCanvas(scope,compact=false){
 const controls=compact?scope+'-details':'atlas-details';
 return `<div class="geo-canvas ${compact?'geo-canvas-compact':''}" data-dot-map data-map-level="all" role="group" aria-label="Точечная карта: Россия, регионы и построенные дома"><div class="geo-canvas-heading"><span data-map-level-label>Россия</span><button class="geo-map-back" type="button" data-map-region="all" hidden aria-controls="${controls}">К карте России</button><span class="geo-overview-hint">Выберите регион</span></div><div class="geo-stage"><div class="geo-dot-world"><img class="geo-dot-image" src="${focusMapGeometry.world.asset}" alt="" aria-hidden="true" width="1200" height="720" ${compact?'loading="lazy"':''}></div>${Object.keys(focusGeography).map(id=>`<div class="geo-dot-detail" data-detail-region="${id}"><img class="geo-dot-image" src="${focusMapGeometry.regions[id].asset}" alt="" aria-hidden="true" width="1200" height="720" loading="lazy"></div>`).join('')}<div class="geo-overview-controls">${Object.values(focusGeography).map(r=>{const p=focusMapGeometry.regions[r.id].worldPin;return `<div class="geo-region" data-geo-region="${r.id}" style="--region-x:${p.x}%;--region-y:${p.y}%"><button class="geo-marker" type="button" data-map-region="${r.id}" aria-controls="${controls}" aria-label="Приблизить регион: ${r.fullLabel}">${geographySymbol()}<span class="geo-marker-label">${r.label}</span></button></div>`;}).join('')}</div><div class="geo-detail-city" aria-hidden="true" hidden><span class="geo-city-dot"></span><span data-map-city-label></span></div><div class="geo-house-layer"></div><p class="geo-map-error" role="status" hidden>Не удалось загрузить карту региона. Вернитесь к карте России и попробуйте ещё раз.</p></div><div class="geo-canvas-caption" ${compact?`id="${controls}" role="status" aria-live="polite"`:''}><span class="geo-legend-symbol" aria-hidden="true"></span><span data-map-caption>Точки образуют карту. Выделены доступные регионы.</span></div></div>`;
}
function geographyPreview(scope='home-geography'){return `<div class="geo-preview" data-geography-preview><div class="geo-preview-copy"><p class="geo-eyebrow">География построенных домов</p>${archHeading('От Подмосковья','до побережья')}<p>Выберите Москву с областью или Сочи на карте России. Приблизьте регион, чтобы изучить географию домов.</p><a class="btn dark" data-open-geography href="${geographyUrl()}">Открыть большую карту</a></div><div class="geo-preview-visual">${geographyCanvas(scope,true)}</div></div>`;}
function geographyHome(){return `<section class="container section" id="geography">${geographyPreview()}</section>`;}
function geographyObjectCard(object){
 const image=typeof object.image==='string'&&/^\.\.\/design-motion\/media\/[a-zA-Z0-9_-]+\.(?:webp|jpg|jpeg|png)$/.test(object.image)?object.image:null;
 const model=typeof projects==='undefined'?null:projects.find(p=>p.slug===object.projectSlug);
 return `<article class="atlas-object-card">${image?`<img src="${esc(image)}" alt="${esc(object.title)}" width="640" height="440">`:''}<h3>${esc(object.title)}</h3>${object.locationLabel?`<p>${esc(object.locationLabel)}</p>`:''}${model?`<a class="text-link" href="${houseUrl(model)}">Проект «${esc(model.series||model.title)}»</a>`:''}</article>`;
}
function geographyDetails(region,objectId=''){
 const r=focusGeography[region];if(!r)return '<p class="geo-eyebrow">Россия</p><h2>Выберите регион на карте</h2><p>Приблизьте Москву с областью или Сочи. После перехода вы увидите точечную карту выбранного региона.</p><p class="geo-object-note">География построенных домов Focus House: Москва, Московская область и Сочи.</p>';
 const objects=geographyObjects(region),selected=objects.find(o=>o.id===objectId);
 return `<p class="geo-eyebrow">${r.fullLabel}</p><h2>${r.headline}</h2><p>${objects.length?'Выберите отметку дома на карте или объект в списке.':r.text}</p>${objects.length?`<div class="geo-object-list" role="group" aria-label="Построенные дома в регионе">${objects.map(o=>`<button type="button" data-map-object="${esc(o.id)}" aria-pressed="${o.id===objectId}" aria-controls="atlas-details">${esc(o.title)}</button>`).join('')}</div>${selected?geographyObjectCard(selected):'<p class="geo-object-note">Нажмите на дом, чтобы открыть фотографии и перейти к его проекту.</p>'}`:'<div class="geo-object-note"><h3>Отметки домов — следующий шаг</h3><p>Добавим точки и фотографии после получения расположений объектов. Подпись города на карте служит ориентиром.</p></div>'}`;
}
function mapPage(){return `${crumbs('Карта построенных домов')}<section class="container"><div class="page-head atlas-head">${archHeading('Где уже стоят','наши дома','h1')}<p>От карты России — к региону и конкретному дому. Выберите Москву с областью или Сочи, чтобы приблизиться.</p></div><div class="atlas-shell node-grid" data-geography-atlas><div class="atlas-map grid-cell">${geographyCanvas('atlas')}</div><aside class="atlas-sidebar grid-cell" aria-label="Регионы и сведения об объектах"><div class="atlas-region-list" role="group" aria-label="Выбрать регион">${Object.values(focusGeography).map(r=>`<button class="atlas-region-option" type="button" data-map-region="${r.id}" aria-pressed="false" aria-controls="atlas-details"><span>${r.label}</span><span class="atlas-region-check" aria-hidden="true"></span></button>`).join('')}</div><div class="atlas-region-details" id="atlas-details" role="status" aria-live="polite" aria-atomic="true">${geographyDetails(activeGeography(),activeGeographyObject()?.id)}</div><div class="atlas-sidebar-actions"><a class="btn dark" href="built.html?v=26">Фотографии домов</a><button class="btn secondary" type="button" data-consult data-request-source="map-region">Обсудить свой участок</button></div></aside></div><p class="atlas-footnote">Точечный рисунок — обобщённая схема географии. Подписи городов не обозначают дома. Региональная основа: © <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">OpenStreetMap contributors</a>, ODbL.</p><div class="atlas-next"><div><h2>Хотите обсудить дом в вашем регионе?</h2><p>Расскажите менеджеру об участке и пожеланиях. Возможность строительства, условия и стоимость уточняются отдельно.</p></div><button class="btn" type="button" data-consult data-request-source="map-bottom">Получить консультацию</button></div></section>`;}
function initGeography(){
 const atlas=document.querySelector('[data-geography-atlas]');
 const roots=[...(atlas?[atlas]:[]),...document.querySelectorAll('[data-geography-preview]')];
 roots.forEach(root=>{
  const full=root===atlas,canvas=root.querySelector('[data-dot-map]'),world=canvas.querySelector('.geo-dot-world'),back=canvas.querySelector('[data-map-region=all]'),overview=canvas.querySelector('.geo-overview-controls'),city=canvas.querySelector('.geo-detail-city');
  let state={region:'all',objectId:''},revision=0;
  function render(region,objectId='',animate=true){
   const active=Object.hasOwn(focusGeography,region)?region:'all',r=focusGeography[active],geometry=focusMapGeometry.regions[active],object=geographyObjects(active).find(o=>o.id===objectId),version=++revision;
   state={region:active,objectId:object?.id||''};
   canvas.classList.toggle('is-map-instant',!animate);
   canvas.dataset.mapLevel=active;canvas.dataset.readyRegion='';root.dataset.activeRegion=active;
   back.hidden=!r;overview.hidden=Boolean(r);canvas.querySelector('.geo-overview-hint').hidden=Boolean(r);
   canvas.querySelector('[data-map-level-label]').textContent=r?r.fullLabel:'Россия';
   root.querySelectorAll('.atlas-region-option').forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.mapRegion===active)));
   world.style.transform=geometry?`translate(${geometry.camera.x}%,${geometry.camera.y}%) scale(${geometry.camera.scale})`:'translate(0%,0%) scale(1)';
   city.hidden=!r;
   if(r){city.style.left=geometry.cityPin.x+'%';city.style.top=geometry.cityPin.y+'%';canvas.querySelector('[data-map-city-label]').textContent=r.city;
    const image=canvas.querySelector(`[data-detail-region="${active}"] img`);Promise.resolve(image.decode?.()).then(()=>{if(revision===version)canvas.dataset.readyRegion=active;}).catch(()=>{if(revision===version)canvas.querySelector('.geo-map-error').hidden=false;});
   }
   canvas.querySelector('.geo-map-error').hidden=true;
   canvas.querySelector('.geo-house-layer').innerHTML=r?geographyPins(active,state.objectId,!full):'';
   canvas.querySelector('[data-map-caption]').textContent=r?(geographyObjects(active).length?'Крупные метки обозначают построенные дома.':'Карта региона. Точки домов ожидают геопривязки.'):'Точки образуют карту. Выделены доступные регионы.';
   if(full)document.getElementById('atlas-details').innerHTML=geographyDetails(active,state.objectId);
   const link=root.querySelector('[data-open-geography]');if(link)link.href=geographyUrl(active,state.objectId);
   if(!animate)requestAnimationFrame(()=>requestAnimationFrame(()=>{if(revision===version)canvas.classList.remove('is-map-instant');}));
  }
  root.addEventListener('click',event=>{
   const button=event.target.closest('button[data-map-region],button[data-map-object]');if(!button||!root.contains(button))return;
   const region=button.hasAttribute('data-map-region')?button.dataset.mapRegion:state.region,objectId=button.dataset.mapObject||'';
   if(full){const url=new URL(location.href);if(region==='all'){url.searchParams.delete('region');url.searchParams.delete('object');}else{url.searchParams.set('region',region);if(objectId)url.searchParams.set('object',objectId);else url.searchParams.delete('object');}if(url.href!==location.href)history.pushState(null,'',url);}
   const fromMarker=button.classList.contains('geo-marker'),fromBack=button===back,previousRegion=state.region;
   render(region,objectId);
   if(fromMarker)back.focus({preventScroll:true});
   if(fromBack)canvas.querySelector(`.geo-marker[data-map-region="${previousRegion}"]`)?.focus({preventScroll:true});
   if(objectId)root.querySelector(`${button.classList.contains('geo-house-pin')?'.geo-house-pin':'.geo-object-list button'}[data-map-object="${objectId}"]`)?.focus({preventScroll:true});
   if(full)document.querySelectorAll('.request-form').forEach(refreshFormContext);
  });
  if(full)window.addEventListener('popstate',()=>render(activeGeography(),activeGeographyObject()?.id||''));
  render(full?activeGeography():'all',full?activeGeographyObject()?.id||'':'',false);
 });
}

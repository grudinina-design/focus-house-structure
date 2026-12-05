'use strict';

// City centres locate the confirmed regions, never individual houses.
const focusGeography=Object.freeze({
 moscow:{id:'moscow',label:'Москва и область',fullLabel:'Москва и Московская область',x:42.646,y:29.688,headline:'Дома в столичном регионе',text:'Построенные объекты Focus House находятся в Москве и Московской области.'},
 sochi:{id:'sochi',label:'Сочи',fullLabel:'Сочи',x:47.240,y:85.785,headline:'Дома на Черноморском побережье',text:'Сочи — ещё одна география построенных объектов Focus House.'}
});
function activeGeography(){const value=new URLSearchParams(location.search).get('region');return Object.hasOwn(focusGeography,value)?value:'all';}
function geographyUrl(region='all'){return 'map.html?v=10'+(Object.hasOwn(focusGeography,region)?'&region='+region:'');}
function geographySymbol(){return '<span class="geo-marker-symbol" aria-hidden="true"><span></span></span>';}
function geographyCanvas(scope,compact=false){
 const name=compact?'Регионы построенных домов: Москва и Московская область, Сочи':'Выбор региона на географической схеме';
 return `<div class="geo-canvas ${compact?'geo-canvas-compact':''}" data-geo-canvas role="group" aria-label="${name}"><div class="geo-canvas-heading" aria-hidden="true"><span>География Focus House</span><span class="geo-north">С<span>↑</span></span></div><div class="geo-stage"><img class="geo-base" src="media/geography-base.svg" alt="" aria-hidden="true" width="1000" height="734" ${compact?'loading="lazy"':''}>${Object.values(focusGeography).map(r=>`<div class="geo-region" data-geo-region="${r.id}" style="--region-x:${r.x}%;--region-y:${r.y}%"><span class="geo-focus-area" aria-hidden="true"></span>${compact?`<a class="geo-marker" href="${geographyUrl(r.id)}" aria-label="Открыть карту: ${r.fullLabel}">${geographySymbol()}<span class="geo-marker-label">${r.label}</span></a>`:`<button class="geo-marker" type="button" data-map-region="${r.id}" aria-pressed="false" aria-controls="${scope}-details" aria-label="Выбрать регион: ${r.fullLabel}">${geographySymbol()}<span class="geo-marker-label">${r.label}</span></button>`}</div>`).join('')}</div><div class="geo-canvas-caption"><span class="geo-legend-symbol" aria-hidden="true"></span><span>Отмечены регионы, не адреса домов</span></div></div>`;
}
function geographyPreview(scope='home-geography'){return `<div class="geo-preview"><div class="geo-preview-copy"><p class="geo-eyebrow">География построенных домов</p>${archHeading('От Подмосковья','до побережья')}<p>Москва, Московская область и Сочи. Посмотрите, где уже стоят дома Focus House.</p><a class="btn dark" href="${geographyUrl()}">Открыть карту</a></div><div class="geo-preview-visual">${geographyCanvas(scope,true)}</div></div>`;}
function geographyHome(){return `<section class="container section" id="geography">${geographyPreview()}</section>`;}
function geographyDetails(region){
 const r=focusGeography[region];
 return `<p class="geo-eyebrow">${r?'Выбранный регион':'География объектов'}</p><h2>${r?r.headline:'Москва, область и Сочи'}</h2><p>${r?r.text:'Выберите регион в списке или на схеме. Объекты компании расположены в столичном регионе и на Черноморском побережье.'}</p><div class="geo-object-note"><h3>Карточки построенных домов</h3><p>Расположение и фотографии отдельных объектов добавим после подтверждения данных. Сейчас метки показывают только регионы.</p></div>`;
}
function mapPage(){return `${crumbs('Карта построенных домов')}<section class="container"><div class="page-head atlas-head">${archHeading('Где уже стоят','наши дома','h1')}<p>Москва, Московская область и Сочи. География построенных объектов Focus House — от столичного региона до Черноморского побережья.</p></div><div class="atlas-shell node-grid" data-geography-atlas><div class="atlas-map grid-cell"><div class="atlas-map-toolbar"><p>Регионы построенных домов</p><button class="atlas-reset" type="button" data-map-region="all" aria-pressed="true" aria-controls="atlas-details">Все регионы</button></div>${geographyCanvas('atlas')}</div><aside class="atlas-sidebar grid-cell" aria-label="Регионы и сведения об объектах"><div class="atlas-region-list" role="group" aria-label="Выбрать регион">${Object.values(focusGeography).map(r=>`<button class="atlas-region-option" type="button" data-map-region="${r.id}" aria-pressed="false" aria-controls="atlas-details"><span>${r.label}</span><span class="atlas-region-check" aria-hidden="true"></span></button>`).join('')}</div><div class="atlas-region-details" id="atlas-details" role="status" aria-live="polite" aria-atomic="true">${geographyDetails(activeGeography())}</div><div class="atlas-sidebar-actions"><a class="btn dark" href="built.html?v=10">Фотографии домов</a><button class="btn secondary" type="button" data-consult data-request-source="map-region">Обсудить свой участок</button></div></aside></div><p class="atlas-footnote">Схема показывает географию, а подсветка — условный фокус региона. Она не обозначает границы участка или расположение конкретного дома.</p><div class="atlas-next"><div><h2>Хотите обсудить дом в вашем регионе?</h2><p>Расскажите менеджеру об участке и пожеланиях. Возможность строительства, условия и стоимость уточняются отдельно.</p></div><button class="btn" type="button" data-consult data-request-source="map-bottom">Получить консультацию</button></div></section>`;}
function initGeography(){
 const atlas=document.querySelector('[data-geography-atlas]');if(!atlas)return;
 function render(region){
  const active=Object.hasOwn(focusGeography,region)?region:'all';
  atlas.dataset.activeRegion=active;
  atlas.querySelectorAll('[data-map-region]').forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.mapRegion===active)));
  document.getElementById('atlas-details').innerHTML=geographyDetails(active);
 }
 atlas.querySelectorAll('[data-map-region]').forEach(button=>button.addEventListener('click',()=>{
  const region=button.dataset.mapRegion;
  if(activeGeography()!==region){const url=new URL(location.href);if(region==='all')url.searchParams.delete('region');else url.searchParams.set('region',region);history.pushState(null,'',url);}
  render(region);
 }));
 window.addEventListener('popstate',()=>render(activeGeography()));
 render(activeGeography());
}

/* Only the new accent studies get this comparison navigation. */
(() => {
  const nav = document.querySelector('.palette-variants');
  if (!nav) return;
  const current = document.documentElement.dataset.palette;
  const links = [
    ['cobalt','Кобальт','design-cobalt'],
    ['terracotta','Терракота','design-terracotta'],
    ['lime','Лайм','design-lime'],
    ['silver','Серебро','design-silver'],
    ['brand','Фирменная','design-motion']
  ].map(([id,label,dir]) => {
    const a = document.createElement('a');
    a.href = new URL('../'+dir+'/?v=28', document.baseURI).href;
    a.textContent = label;
    a.setAttribute('data-palette-link', '');
    if (id === current) a.setAttribute('aria-current', 'page');
    return a;
  });
  nav.replaceChildren(...links);
})();

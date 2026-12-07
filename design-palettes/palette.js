/* Only homepages are themed. Other page links intentionally use the live site. */
(() => {
  const palette = document.documentElement.dataset.palette;
  const home = new URL(location.href);
  const sourceHome = new URL('index.html', document.baseURI);
  function keepHomeLinks(root) {
    const links = [...(root.matches?.('a[href]') ? [root] : []), ...root.querySelectorAll('a[href]')];
    for (const a of links) {
      if (a.hasAttribute('data-palette-link') || a.hasAttribute('download')) continue;
      const raw = a.getAttribute('href');
      if (raw.startsWith('#')) {
        a.href = new URL(raw, home).href;
      } else {
        const url = new URL(raw, document.baseURI);
        if (url.origin === sourceHome.origin && url.pathname === sourceHome.pathname) {
          const target = new URL(home);
          target.hash = url.hash;
          a.href = target.href;
        }
      }
    }
  }
  keepHomeLinks(document);
  new MutationObserver(records => {
    for (const record of records) for (const node of record.addedNodes) {
      if (node.nodeType === Node.ELEMENT_NODE) keepHomeLinks(node);
    }
  }).observe(document.body, {subtree:true, childList:true});
  const footer = document.querySelector('.footer-bottom');
  if (!footer) return;
  const nav = document.createElement('nav');
  nav.className = 'palette-variants';
  nav.setAttribute('aria-label', 'Сравнить палитры главной страницы');
  for (const [id,label,dir] of [
    ['sage','Шалфей','design-sage'], ['stone','Камень','design-stone'],
    ['silver','Серебро','design-silver'], ['brand','Фирменная','design-motion']
  ]) {
    const a = document.createElement('a');
    a.href = new URL('../'+dir+'/?v=27', document.baseURI).href;
    a.textContent = label;
    a.setAttribute('data-palette-link', '');
    if (id === palette) a.setAttribute('aria-current', 'page');
    nav.append(a);
  }
  footer.append(nav);
})();

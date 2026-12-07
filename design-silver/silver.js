/* Keep comparison explicit, never persist the experimental palette globally. */
(() => {
  const footer = document.querySelector('.footer-bottom');
  if (!footer) return;
  const link = document.createElement('a');
  const original = new URL(location.href);
  original.pathname = original.pathname.replace('/design-silver/', '/design-motion/');
  original.searchParams.set('v', '25');
  link.href = original.href;
  link.className = 'palette-compare';
  link.textContent = 'Фирменная палитра';
  footer.append(link);
})();

(() => {
  'use strict';
  const blocks = Array.from(document.querySelectorAll('#content .block'));
  const prev = document.getElementById('prev');
  const next = document.getElementById('next');
  const counter = document.getElementById('counter');
  let pages = [];
  let current = 0;
  let measuredWidth = 0;
  let timer;

  function pageFromHash() {
    const match = /^#page-(\d+)$/.exec(location.hash);
    return match ? Number(match[1]) - 1 : 0;
  }

  function show(index, scroll = true) {
    if (!pages.length) return;
    current = Math.min(Math.max(index, 0), pages.length - 1);
    const visible = new Set(pages[current]);
    blocks.forEach(block => { block.hidden = !visible.has(block); });
    counter.textContent = `Page ${current + 1} of ${pages.length}`;
    prev.disabled = current === 0;
    next.disabled = current === pages.length - 1;
    history.replaceState(null, '', '#page-' + (current + 1));
    if (scroll) window.scrollTo(0, 0);
  }

  // Keep figures, tables and their captions together, even when longer than a screen.
  function paginate() {
    const anchor = pages[current]?.[0];
    measuredWidth = innerWidth;
    blocks.forEach(block => { block.hidden = false; });
    const maxHeight = Math.max(650, innerHeight * 1.5);
    let page = [];
    let height = 0;
    pages = [];
    for (const block of blocks) {
      const h = block.getBoundingClientRect().height;
      if (page.length && height + h > maxHeight) {
        pages.push(page);
        page = [];
        height = 0;
      }
      page.push(block);
      height += h;
    }
    if (page.length) pages.push(page);
    show(anchor ? pages.findIndex(p => p.includes(anchor)) : pageFromHash(), false);
  }

  prev.onclick = () => show(current - 1);
  next.onclick = () => show(current + 1);
  document.addEventListener('keydown', event => {
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    show(current + (event.key === 'ArrowRight' ? 1 : -1));
  });
  window.addEventListener('hashchange', () => show(pageFromHash()));
  window.addEventListener('resize', () => {
    // Scrolling can change mobile browser chrome height without changing text layout.
    if (innerWidth === measuredWidth && matchMedia('(pointer: coarse)').matches) return;
    clearTimeout(timer);
    timer = setTimeout(paginate, 150);
  });

  prev.disabled = next.disabled = true;
  Promise.all([document.fonts.ready, ...Array.from(document.images, im => im.decode().catch(() => {}))])
    .then(paginate);
})();

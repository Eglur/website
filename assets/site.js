/* The words are all in the pages. This adds what you can point at and press. */
(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];

  // The top of the page
  const hdr = $('.hdr'), menu = $('.menu', hdr); hdr.dataset.js = '';
  const settle = () => { if (window.scrollY > 8) hdr.dataset.on = ''; else delete hdr.dataset.on; };
  const show = (open) => { if (open) hdr.dataset.open = ''; else delete hdr.dataset.open; menu.setAttribute('aria-expanded', String(open)); menu.textContent = open ? 'Close' : 'Menu'; };
  window.addEventListener('scroll', settle, { passive: true }); settle();
  menu.addEventListener('click', () => show(!('open' in hdr.dataset)));
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && 'open' in hdr.dataset) { show(false); menu.focus(); } });
  $$('nav a', hdr).forEach((a) => a.addEventListener('click', () => show(false)));

  // The line that joins the three moments fills as you come down it
  const moments = $$('.moment');
  if (moments.length) {
    const fill = () => {
      if (!moments[0].isConnected) return;
      const at = window.innerHeight * 0.62;
      moments.forEach((m) => {
        const box = m.getBoundingClientRect(), line = getComputedStyle(m, '::before'), from = box.top + parseFloat(line.top), long = parseFloat(line.height);
        m.style.setProperty('--go', `${Math.max(0, Math.min(1, (at - from) / long)) * 100}%`);
        m.toggleAttribute('data-ahead', box.top + parseFloat(getComputedStyle(m, '::after').top) > at);
      });
    };
    window.addEventListener('scroll', fill, { passive: true }); window.addEventListener('resize', fill); fill();
  }

  // Where a sentence comes from: press its round stop
  $$('[data-paper] .cite').forEach((b) => {
    const paper = b.closest('[data-paper]'); let from;
    b.addEventListener('click', () => {
      const open = b.getAttribute('aria-expanded') !== 'true'; b.setAttribute('aria-expanded', String(open));
      if (!open) return void from.remove();
      from ||= Object.assign(document.createElement('p'), { className: 'from' }); from.setAttribute('role', 'status');
      const dot = document.createElement('i'); dot.className = 'dot'; dot.setAttribute('aria-hidden', 'true'); paper.append(from); from.replaceChildren(dot, b.dataset.from);
    });
  });
})();

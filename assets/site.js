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

  // The next page is fetched as soon as somebody points at the way to it, so that it is there when they press
  const asked = new Set([location.pathname]);
  const ready = (e) => {
    const a = e.target.closest?.('a[href]');
    if (!a || a.origin !== location.origin || asked.has(a.pathname) || navigator.connection?.saveData) return;
    asked.add(a.pathname); document.head.append(Object.assign(document.createElement('link'), { rel: 'prefetch', href: a.pathname }));
  };
  ['pointerover', 'touchstart', 'focusin'].forEach((x) => document.addEventListener(x, ready, { passive: true }));

  // The seven layers: the round being read about is told to the building (building/site.ts), and its name is marked
  $$('[data-levels]').forEach((page) => {
    const tower = $('.rounds', page), hall = $('canvas', tower), names = $$('.names li', tower), levels = $$('[data-level]', page); let was = null, due = 0;
    const read = () => {
      due = 0;
      const line = innerHeight * 0.56, on = getComputedStyle(tower).position === 'sticky' ? levels.filter((l) => l.getBoundingClientRect().top < line).length - 1 : -1;
      if (on === was) return;
      was = on; hall.dataset.on = on; hall.dispatchEvent(new Event('reads'));
      names.forEach((x, k) => { x.toggleAttribute('data-to-come', on >= 0 && k > on); if (k === on) x.firstChild.setAttribute('aria-current', 'true'); else x.firstChild.removeAttribute('aria-current'); });
    };
    const soon = () => { due ||= requestAnimationFrame(read); };
    window.addEventListener('scroll', soon, { passive: true }); window.addEventListener('resize', soon); read();
  });

  // Where a sentence comes from: press its round stop. Beside it, or in the list it is read with
  $$('[data-paper]').forEach((paper) => {
    const stops = $$('.cite', paper), list = 'reads' in paper.dataset ? $$('.read li', paper) : null;
    if (!stops.length) return;
    const from = document.createElement('p'); from.className = list ? 'sr' : 'from'; from.setAttribute('role', 'status'); paper.append(from);
    const show = (b) => {
      stops.forEach((x) => x.setAttribute('aria-expanded', String(x === b))); from.textContent = b ? [b.dataset.from, b.dataset.words].filter(Boolean).join(': ') : '';
      if (list) return list.forEach((li) => {
        const on = !!b && li.dataset.is === b.dataset.from; li.toggleAttribute('data-on', on); $('p', li)?.remove();
        if (on) li.append(Object.assign(document.createElement('p'), { textContent: b.dataset.words }));
      });
      if (!b) return;
      const o = paper.getBoundingClientRect(), s = b.getBoundingClientRect();
      from.style.left = `${Math.max(8, Math.min(o.width - from.offsetWidth - 8, s.left + s.width / 2 - o.left - from.offsetWidth / 2))}px`; from.style.top = `${s.bottom - o.top + 4}px`;
    };
    paper.addEventListener('click', (e) => { const b = e.target.closest('.cite'); if (b) show(b.getAttribute('aria-expanded') === 'true' ? null : b); else if (!list) show(null); });
    paper.addEventListener('keydown', (e) => { if (e.key === 'Escape') show(null); });
    if (!list) window.addEventListener('resize', () => show(null));
  });

  // One matter in several forms: a row to choose from. Without this they stand one after another
  $$('[data-forms]').forEach((box) => {
    const row = $('[data-tabs]', box), tabs = $$('button', row), sheets = $$('[data-form]', box);
    const pick = (n) => tabs.forEach((t, i) => { t.setAttribute('aria-selected', String(i === n)); t.tabIndex = i === n ? 0 : -1; sheets[i].toggleAttribute('data-off', i !== n); });
    row.hidden = false; row.setAttribute('role', 'tablist'); $('.pieces', box).dataset.one = ''; $$('.name', box).forEach((h) => h.classList.add('sr'));
    tabs.forEach((t, i) => { t.setAttribute('role', 'tab'); sheets[i].setAttribute('role', 'tabpanel'); sheets[i].setAttribute('aria-labelledby', t.id); t.addEventListener('click', () => pick(i)); });
    row.addEventListener('keydown', (e) => {
      const at = tabs.indexOf(document.activeElement), to = { ArrowRight: at + 1, ArrowLeft: at - 1, Home: 0, End: tabs.length - 1 }[e.key];
      if (to === undefined) return;
      e.preventDefault(); const n = (to + tabs.length) % tabs.length; pick(n); tabs[n].focus();
    });
    pick(+box.dataset.first);
  });
})();

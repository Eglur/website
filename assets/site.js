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

  const root = document.documentElement, calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches || 'stopped' in root.dataset;

  // The seven levels: the floor being read about is lit, the dot is on it, and the floors above it lift a little
  $$('[data-levels]').forEach((page) => {
    const tower = $('.tower', page), floors = $$('.floor', tower), names = $$('.names li', tower), levels = $$('[data-level]', page), you = $('.you', tower), stands = you.dataset.stands.split(' ').map((p) => p.split(',')); let was = -1, due = 0;
    const read = () => {
      due = 0;
      const line = innerHeight * 0.56, on = getComputedStyle(tower).position === 'sticky' ? levels.filter((l) => l.getBoundingClientRect().top < line).length - 1 : -1;
      if (on === was) return;
      was = on; tower.toggleAttribute('data-reads', on >= 0);
      [floors, names].forEach((all) => all.forEach((x, k) => { x.toggleAttribute('data-on', k === on); x.toggleAttribute('data-up', on >= 0 && k > on); }));
      names.forEach((x, k) => { if (k === on) x.firstChild.setAttribute('aria-current', 'true'); else x.firstChild.removeAttribute('aria-current'); });
      const [x, y] = stands[Math.max(0, on)]; you.style.transform = `translate(${x}px, ${y}px)`;
    };
    const soon = () => { due ||= requestAnimationFrame(read); };
    window.addEventListener('scroll', soon, { passive: true }); window.addEventListener('resize', soon); read();
  });

  // Fine lines from one thing to those it bears on, drawn to wherever the words have put them. Each comes in its turn as it comes into
  // view: its round stop runs down the line as the line is drawn, and what it leads to is there when it arrives.
  $$('[data-join]').forEach((at) => {
    const web = $('.web', at), held = $('.held', at), from = $('[data-root]', at), ends = [...held.children], lines = $$('path', web);
    const middle = (e, o) => { const b = e.getBoundingClientRect(); return [b.left + b.width / 2 - o.left, b.top + b.height / 2 - o.top, b.width / 2]; };
    const draw = () => {
      const level = $('.marked .dot', at), sides = level ? [from.closest('.sheet'), held] : [];
      sides.forEach((e) => e.style.removeProperty('transform'));
      if (!web.getClientRects().length) return;
      const o = web.getBoundingClientRect();
      // The line to what needs to change is level, from the new words to the words they change: each side moves half way.
      if (level) { const by = (middle(from, o)[1] - middle(level, o)[1]) / 2; sides.forEach((e, n) => { e.style.transform = `translateY(${n ? by : -by}px)`; }); }
      const [x, y, w] = middle(from, o);
      ends.forEach((li, n) => {
        const [a, ty, r] = middle($('.dot', li), o), tx = a - r, half = (x + w + tx) / 2;
        lines[n].setAttribute('d', `M${x + w} ${y}C${half} ${y} ${half} ${ty} ${tx} ${ty}`);
      });
    };
    new ResizeObserver(draw).observe(at); draw(); document.fonts?.ready.then(draw);
    if (calm()) return;
    const arrive = (n) => {
      const li = ends[n], line = lines[n], wide = web.getClientRects().length, began = performance.now();
      li.removeAttribute('data-waits');
      if (!wide || calm()) return line.removeAttribute('data-waits');
      const ball = document.createElementNS('http://www.w3.org/2000/svg', 'circle'); ball.setAttribute('r', '5'); web.append(ball); li.dataset.goes = '';
      const step = (now) => {
        const k = calm() ? 1 : Math.max(0, Math.min(1, (now - began) / 950)), long = line.getTotalLength(), gone = (k < 0.5 ? 4 * k ** 3 : 1 - (2 - 2 * k) ** 3 / 2) * (long + 5.5), p = line.getPointAtLength(Math.min(gone, long));
        line.style.strokeDashoffset = Math.max(0, 1 - gone / long); ball.setAttribute('cx', p.x + Math.max(0, gone - long)); ball.setAttribute('cy', p.y);
        if (k < 1) return requestAnimationFrame(step);
        ball.remove(); delete li.dataset.goes; line.removeAttribute('data-waits'); line.style.removeProperty('stroke-dashoffset');
      };
      step(began);
    };
    let next = 0;
    const seen = new IntersectionObserver((all) => all.forEach(({ isIntersecting, target }) => {
      if (!isIntersecting) return;
      seen.unobserve(target);
      const now = performance.now(); next = Math.max(now, next + 180); setTimeout(arrive, next - now, ends.indexOf(target));
    }), { rootMargin: '0px 0px -14% 0px' });
    ends.forEach((li, n) => { li.dataset.waits = lines[n].dataset.waits = ''; seen.observe(li); });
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

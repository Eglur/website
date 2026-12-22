/* Eglur's pages. The words are all in the HTML; this file adds what moves and what you can press.
   A small stand-in for a framework: it re-reads the page's values when something changes, and touches only what is different. */
class Page {
  start() {
    this.marks = []; this.slots = []; this.values = this.renderVals(); this.hook(document.body, true); this.draw();
    if (this.componentDidMount) this.componentDidMount();
  }
  setState(next, done) { queueMicrotask(() => { this.state = Object.assign({}, this.state, next); this.values = this.renderVals(); this.draw(); if (done) done(); }); }
  fill(text) { return text.replace(/\{\{\s*([\w$]+)\s*\}\}/g, (all, name) => { const v = this.values[name]; return v === undefined || v === null ? '' : String(v); }); }
  hook(root, on) { // note what is live inside a part of the page
    root.querySelectorAll('[data-if]').forEach((at) => {
      if (at.eglur) return; at.eglur = true;
      const slot = { name: at.dataset.if, gap: document.createComment(''), box: at, on: true };
      if (at.tagName === 'TEMPLATE') { slot.box = document.createElement('e-if'); slot.box.append(at.content); at.replaceWith(slot.gap); slot.on = false; }
      this.slots.push(slot);
    });
    root.querySelectorAll('[data-b],[data-t],[data-on],[data-ref]').forEach((el) => {
      if (el.eglur) return; el.eglur = true;
      const mark = { el, set: el.dataset.b ? JSON.parse(el.dataset.b) : null, text: el.dataset.t, ref: el.dataset.ref, last: {} };
      if (el.dataset.on) el.dataset.on.split(' ').forEach((pair) => { const [type, name] = pair.split(':'); el.addEventListener(type, (e) => this.values[name](e)); });
      this.marks.push(mark);
    });
    this.refs(root, on);
  }
  refs(root, on) { this.marks.forEach((m) => { if (m.ref && root.contains(m.el)) this.values[m.ref](on ? m.el : null); }); }
  draw() {
    for (let i = 0; i < this.slots.length; i++) {
      const s = this.slots[i], want = !!this.values[s.name]; if (want === s.on) continue; s.on = want;
      if (want) { s.gap.replaceWith(s.box); this.hook(s.box, true); } else { this.refs(s.box, false); s.box.replaceWith(s.gap); }
    }
    for (const m of this.marks) {
      if (!m.el.isConnected) continue;
      if (m.text) { const t = this.fill('{{ ' + m.text + ' }}'); if (m.last.text !== t) { m.last.text = t; if (m.el.textContent !== t) m.el.textContent = t; } }
      for (const name in m.set) {
        const v = this.fill(m.set[name]); if (m.last[name] === v) continue; m.last[name] = v;
        if (name === 'style') m.el.style.cssText = v; else if (m.el.getAttribute(name) !== v) m.el.setAttribute(name, v);
      }
    }
  }
}

class Component extends Page {
  state = { open: [1], menu: false, paused: false, flow: '' };
  // ---- the drawings: each one runs only while it is on screen, and stops for Reduce Motion or the pause button
  once = { end: 1, line: 1, people: 1, mem: 1, flow: 1 }; // these play one time, when first seen
  art = {}; seats = {}; el = {}; kept = {}; last = 0; frame = 0; px = 0; turn = 0;
  seat(name) {
    if (!this.seats[name]) this.seats[name] = (el) => { if (el) this.art[name] = { el, t: 0, top: 0, wait: 0, hi: [.4, .4, .4, 1], on: false, done: name === 'tale' }; else delete this.art[name]; };
    return this.seats[name];
  }
  keep(name) { if (!this.kept[name]) this.kept[name] = (el) => { this.el[name] = el; }; return this.kept[name]; }
  componentDidMount() {
    this.mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    this.still = this.mq.matches;
    this.onMq = () => { this.still = this.mq.matches; this.measure(); this.onScroll(); this.paint(); this.wake(); };
    this.mq.addEventListener('change', this.onMq);
    this.io = new IntersectionObserver((seen) => {
      seen.forEach((e) => { for (const k in this.art) { const a = this.art[k]; if (a.el === e.target) { a.on = e.isIntersecting; if (this.once[k]) this.closing(k, e.isIntersecting, e.intersectionRatio); } } });
      this.wake();
    }, { threshold: [0, .15, .3, .5] });
    this.ro = new ResizeObserver(() => this.paint());
    for (const k in this.art) { this.io.observe(this.art[k].el); this.ro.observe(this.art[k].el); }
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => this.paint());
    this.onMove = (e) => { if (e.pointerType === 'mouse') this.px = e.clientX / window.innerWidth - .5; };
    window.addEventListener('pointermove', this.onMove, { passive: true });
    this.onScroll = this.onScroll.bind(this); this.onSize = () => { this.measure(); this.onScroll(); };
    window.addEventListener('scroll', this.onScroll, { passive: true, capture: true });
    window.addEventListener('resize', this.onSize);
    this.measure(); this.onScroll(); this.paint();
  }
  ready() {}
  measure() { // pin the building only where the page really scrolls, on a screen with room for it
    if (!this.el.run) return;
    const roomy = window.innerWidth > 820 && window.innerHeight >= 600 && document.documentElement.scrollHeight > window.innerHeight + 40;
    const pin = roomy && !this.still ? window.innerHeight : 0;
    if (pin !== this.state.pin) this.setState({ pin });
  }
  onScroll() {
    const { head, say } = this.el, view = window.innerHeight;
    this.ready();
    if (head) { // the bar takes the colour of the section beneath it
      let tone = '';
      if (window.scrollY > 8) { tone = 'light'; head.parentElement.querySelectorAll('main > section, footer').forEach((s) => { const r = s.getBoundingClientRect(); if (r.top <= 44 && r.bottom > 44 && s.classList.contains('dk')) tone = 'dark'; }); }
      if (tone) head.setAttribute('data-tone', tone); else head.removeAttribute('data-tone');
    }
    if (say) { const r = say.getBoundingClientRect(), p = this.still || view > 1600 ? 1 : (view * .9 - r.top) / (view * .5); say.style.setProperty('--p', Math.min(1, Math.max(0, p)).toFixed(3)); }
  }
  componentWillUnmount() {
    cancelAnimationFrame(this.frame); this.gone = true;
    if (this.io) this.io.disconnect(); if (this.ro) this.ro.disconnect();
    if (this.mq) this.mq.removeEventListener('change', this.onMq);
    window.removeEventListener('pointermove', this.onMove); window.removeEventListener('scroll', this.onScroll, true); window.removeEventListener('resize', this.onSize);
  }
  closing(k, on, share) {
    if (this.still || this.state[k] === 'go' || !on) return;
    const next = share >= .3 ? 'go' : 'go wait';
    if (next !== this.state[k]) this.setState({ [k]: next });
  }
  wake() {
    const live = Object.keys(this.art).some((k) => !this.once[k] && this.art[k].on && !this.art[k].done);
    if (live && !this.frame && !this.still && !this.state.paused && !this.gone) { this.last = 0; this.frame = requestAnimationFrame(this.tick); }
  }
  tick = (now) => {
    const dt = this.last ? Math.min(.05, (now - this.last) / 1000) : .016;
    this.last = now; this.frame = 0;
    if (this.gone || this.still || this.state.paused) return;
    this.turn += (this.px * .22 - this.turn) * Math.min(1, dt * 3);
    for (const k in this.art) { const a = this.art[k]; if (!this.once[k] && a.on && !a.done) { a.t += dt; this.scene(k, a, dt); } }
    const live = Object.keys(this.art).some((k) => !this.once[k] && this.art[k].on && !this.art[k].done);
    if (live) this.frame = requestAnimationFrame(this.tick);
  };
  paint() { for (const k in this.art) if (!this.once[k]) this.scene(k, this.art[k], 0); }
  scene(k, a, dt) {
    if (k === 'tale') { if (a.armed) this.tale(a, dt); return; }
    const el = a.el, W = el.clientWidth, H = el.clientHeight, still = this.still;
    if (!W || !H) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2), w = Math.round(W * dpr), h = Math.round(H * dpr);
    if (el.width !== w || el.height !== h) { el.width = w; el.height = h; }
    const ctx = el.getContext('2d'), small = W <= 820, cl = (v) => Math.min(1, Math.max(0, v));
    if (k === 'hero' || k === 'side') {
      const s = small ? Math.min(1.25, W / 390 * .68, H / 520) : Math.min(1.8, Math.max(.86, Math.min(W / 1440, H / 800) * 1.3));
      const o = { t: a.t, dpr, scale: s, rise: still ? 1.15 : Math.min(1.15, (a.t - .35) / 2.5), turn: this.turn, dens: small ? .6 : 1,
        cx: small ? W * .5 : W * .737, cy: small ? H - 240 * s - 6 : H * .565 };
      if (!small && !still) o.top = Math.min(.16, Math.max(0, -el.getBoundingClientRect().top / H) * .2);
      if (k === 'side') { const z = small ? Math.min(W / 390 * .5, H / 335 * .5) : Math.min(W / 1440 * 1.05, H / 634 * .84); Object.assign(o, { az: .46, el: .5, top: .16, scale: z, cx: small ? W * .47 : W * .735, cy: H - 300 * z - 10 }); }
      if (small) o.fit = true;
      if (this.glow) { const g = dt && !still ? 1 - Math.exp(-dt * 6) : 1; this.glow = this.glow.map((v, i) => v + ((this.lit < 0 ? 1 : this.lit === i ? 1.45 : .36) - v) * g); o.glow = this.glow; }
      this.hall(ctx, W, H, o);
    } else if (k === 'how') {
      const r = el.getBoundingClientRect(), view = window.innerHeight || H, pin = this.state.pin, at = pin && this.el.run ? -this.el.run.getBoundingClientRect().top : 0;
      const goal = still ? 1 : pin ? cl((at + view * .5) / (view * .5 + 330)) : cl(((view - r.top) / (view * .5 + H * .5) - .28) / .66);
      a.top = still ? 1 : a.top + (goal - a.top) * (dt ? 1 - Math.exp(-dt * 3.4) : 0);
      const step = this.state.step, s = Math.min(W / 640, H / 650);
      a.hi = a.hi.map((v, i) => v + ((i === 3 - step ? 1 : .4) - v) * (still ? 1 : dt ? 1 - Math.exp(-dt * 7) : 0));
      if (pin && this.el.list) { // the part you are reading opens, and the line above it fills
        const x = (at - 330) / 400, now = Math.min(3, Math.max(0, Math.floor(x)));
        [...this.el.list.children].forEach((li, i) => li.style.setProperty('--f', cl(x - i).toFixed(3)));
        if (now !== step) this.setState({ step: now });
      } else if (dt && a.top > .97) {
        if (window.innerWidth <= 820 && this.el.list) { // on a phone the mark stays in view, and lights the part you are reading
          const line = r.bottom + (view - r.bottom) * .42; let now = 0;
          [...this.el.list.children].forEach((li, i) => { if (li.getBoundingClientRect().top < line) now = i; });
          if (now !== step && view < 1600) this.setState({ step: now });
        } else if (!this.state.held) { a.wait += dt; if (a.wait > 4) { a.wait = 0; this.setState({ step: (step + 1) % 4 }); } }
      }
      this.hall(ctx, W, H, { t: a.t, dpr, top: a.top, scale: s, cx: W / 2, cy: H * .5, hi: a.hi, labels: cl((a.top - .9) / .08), rise: 1.15, fit: true, dens: small ? .6 : 1, pulses: 12 });
    } else if (k === 'about') { // the building, then the mark it makes from above
      const s = small ? Math.min(W / 390 * .5, H / 335 * .46) : Math.min(W / 1440 * .92, H / 690);
      a.top = still ? 1 : a.t < 1.9 ? 0 : a.top + (1 - a.top) * (dt ? 1 - Math.exp(-dt * Math.min(1.5, (a.t - 1.9) * 1.1)) : 0);
      this.hall(ctx, W, H, { t: a.t, dpr, top: a.top, scale: s, cx: small ? W * .5 : W * .745, cy: H * (small ? .5 : .52), hi: [1, .78, .56, .36], rise: still ? 1.15 : Math.min(1.15, (a.t - .2) / 1.7), turn: this.turn, fit: true, dens: small ? .6 : 1, pulses: 12 });
    } else if (k === 'lost') {
      const s = small ? W / 390 * .74 : Math.min(1.6, Math.max(.8, W / 1440 * 1.25));
      this.hall(ctx, W, H, { t: 2, dpr, scale: s, rise: .36, sway: 0, pulses: 0, dens: small ? .6 : 1, cx: small ? W * .5 : W * .72, cy: small ? H - 240 * s - 6 : H * .5 });
    } else {
      const n = +k.slice(-1), s = Math.min(W / 640, (H - 12) / 506), up = still ? 1.15 : Math.min(1.15, a.t / 1.9);
      this.hall(ctx, W, H, { t: 2, dpr, light: true, pulses: 0, sway: 0, scale: s, cx: Math.min(W * .47, 300 * s), cy: H - 226 * s - 12, az: -.5, el: .13, dens: Math.min(.62, Math.max(.34, s)), rise: up, rings: n === 1 ? [1, 1, 1] : n === 2 ? [.2, 0, 0] : [0, 0, 0] });
      if (up >= 1.15) a.done = true;
    }
  }
  renderVals() {
    const { open, menu, flow } = this.state;
    const v = { flow, flowRef: this.seat('flow'), head: this.keep('head'), menu, menuWord: menu ? 'Close' : 'Menu', toggleMenu: () => this.setState({ menu: !menu }), closeMenu: () => this.setState({ menu: false }) };
    for (let n = 1; n <= 19; n++) {
      const is = open.includes(n);
      v['e' + n] = is;
      v['t' + n] = () => this.setState({ open: is ? open.filter((k) => k !== n) : [...open, n] });
    }
    return v;
  }
}

new Component().start();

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
  state = { sel: 1, out: false, menu: false, step: 0, held: false, paused: false, pin: 0, end: '', tale: 'wait', ch: 2, src: -1 };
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
  // ---- one email from Station Road: worked out from one clock, so it can play, jump, and wait for a person
  tale(a, dt) {
    const all = (s) => [...a.el.querySelectorAll(s)], cl = (v) => Math.min(1, Math.max(0, v)), ez = (v) => { v = cl(v); return v * v * (3 - 2 * v); }, out = (v) => 1 - Math.pow(1 - cl(v), 3);
    const FIND = 7, WRITE = 9.7, HAND = [5, 40, 15, 0, 20, 20], EGL = [3, 2, 2, 0, 10, 8];
    if (!a.p) {
      a.p = { rows: all('.rw'), sent: all('.sent'), fly: all('.fly'), cap: all('.cap .sw > span'), top: all('.em-t .sw > span'), ttl: all('.ttl .sw > span'), kept: all('.rows .fd .sw'), tab: all('.tb4'), ask: all('.qh')[0], bar: all('.bar')[0], fold: all('.fold')[0], rep: all('.rep')[0], stg: all('.stg')[0], k1: all('.k1')[0], k2: all('.k2')[0] };
      let t = WRITE;
      a.plan = a.p.sent.map((s) => { const stop = s.querySelector('.stp'), b = t, e = b + .25 + s.querySelectorAll('.wo').length * .08, land = e + .62; t = stop ? land + .1 : e + .2; return { s, stop, b, e, land, row: stop && stop.dataset.row ? +stop.dataset.row : -1 }; });
      a.plan.filter((l) => l.row >= 0).forEach((l, i) => { l.fly = a.p.fly[i]; });
      a.hold = t + 1.2;
    }
    const p = a.p, last = a.plan[a.plan.length - 1], small = window.innerWidth <= 900;
    if (dt && small && !a.seen && a.t > WRITE - .1) { if (p.rep.getBoundingClientRect().top > window.innerHeight * .7) a.t = WRITE - .1; else a.seen = true; } // on a phone, start writing once the letter is in view
    if (a.t >= a.hold && !a.ok) { a.t = a.hold; a.done = true; if (this.state.tale !== 'wait') this.setState({ tale: 'wait' }); }
    if (a.ok && a.t >= a.hold + 3.2) a.done = true;
    const t = a.t, after = a.ok ? t - a.hold : -1, put = (n, k, v) => n.style.setProperty(k, (+v).toFixed(3)), show = (list, i) => list.forEach((n, j) => (j === i ? n.setAttribute('data-on', '') : n.removeAttribute('data-on')));
    const clock = (n, m) => { m = Math.round(m); const s = m < 1 ? '0 min' : m >= 60 ? Math.floor(m / 60) + 'h ' + String(m % 60).padStart(2, '0') + 'm' : m + ' min'; if (n.textContent !== s) n.textContent = s; };
    const born = (i) => 2.3 + i * .66, got = (i) => (i < 4 ? FIND + .1 + i * .5 : last.e + .15 + (i - 4) * .45);
    let m1 = 0, m2 = 0;
    p.rows.forEach((n, i) => { const c = out((t - born(i)) / .6), f = ez((t - got(i)) / .6); put(n, '--c', c); put(n, '--f', f); put(n, '--b', out((t - born(i) - .1) / .8)); m1 += HAND[i] * c; m2 += EGL[i] * f; });
    clock(p.k1, m1); clock(p.k2, m2 + 2 * out((after - 1.6) / .5));
    put(p.ask, '--p', ez((t - 1) / .9)); const shut = ez((t - FIND + .3) / .9); if (dt === 0 || !a.fh) { p.fold.style.height = ''; a.fh = p.fold.offsetHeight; } p.fold.style.height = (a.fh * (1 - shut)).toFixed(1) + 'px'; p.fold.style.opacity = (1 - shut).toFixed(3);
    const box = p.stg.getBoundingClientRect(), mid = (n) => { const r = n.getBoundingClientRect(); return [r.left - box.left + r.width / 2, r.top - box.top + r.height / 2]; };
    a.plan.forEach((l) => {
      put(l.s, '--p', cl((t - l.b) / (l.e - l.b)));
      if (!l.stop) return;
      if (l.row < 0) { put(l.stop, '--p', out((t - l.e) / .4)); return; }
      put(l.stop, '--p', out((t - l.land + .04) / .2));
      const from = l.e - .16, k = ez((t - from) / (l.land - from)), f = l.fly, on = t > from && t < l.land + .02; // what was found lifts off, and lands as the full stop
      if (on) { const A = mid(p.rows[l.row].querySelector('.dot')), B = mid(l.stop), m = [(A[0] + B[0]) / 2, Math.min(A[1], B[1]) - 46], q = 1 - k; f.style.transform = 'translate(' + (q * q * A[0] + 2 * q * k * m[0] + k * k * B[0]).toFixed(1) + 'px,' + (q * q * A[1] + 2 * q * k * m[1] + k * k * B[1]).toFixed(1) + 'px) scale(' + (1 + k * (l.stop.offsetWidth / 15 - 1)).toFixed(3) + ')'; }
      f.style.opacity = on ? 1 : 0;
    });
    put(p.bar, '--p', ez((after - .6) / .9)); p.kept.forEach((n) => show([...n.children], after > 1.5 ? 1 : 0));
    show(p.cap, a.ok && after > .35 ? 5 : t < 2.2 ? 0 : t < FIND ? 1 : t < WRITE ? 2 : t < last.b ? 3 : 4); show(p.top, after > .6 ? 1 : 0); show(p.ttl, after > 1.2 ? 2 : t < FIND ? 0 : 1);
    [t / FIND, (t - FIND) / (last.b - FIND), a.ok ? .6 + out(after / .5) * .4 : (t - last.b) / (a.hold - last.b) * .6, (after - .4) / 2.4].forEach((v, i) => put(p.tab[i], '--p', cl(v)));
    const ch = a.ok ? 3 : t < FIND ? 0 : t < last.b ? 1 : 2; if (ch !== this.state.ch) this.setState({ ch });
  }
  ready() { // set the scene before it is seen, then begin once it is
    const a = this.art.tale; if (!a || a.started || this.still || window.innerHeight > 1600) return;
    const r = a.el.getBoundingClientRect(), view = window.innerHeight, tabs = a.el.querySelector('.tabs').getBoundingClientRect().top;
    if (!a.armed && r.top < view && r.bottom > 0) { a.armed = true; a.t = 0; this.setState({ tale: 'play', ch: 0 }); this.tale(a, 0); }
    if (a.armed && tabs < view * .62) { a.started = true; a.done = false; this.wake(); }
  }
  trace(i, e) { // where a full stop came from: a note beside it, and its row lit
    const a = this.art.tale, stop = e && e.currentTarget;
    this.setState({ src: i }, () => {
      const n = a.el.querySelector('.srcn'), box = a.el.querySelector('.rep .tp').getBoundingClientRect(), on = stop && i >= 0 ? +stop.dataset.row : -1;
      a.el.querySelectorAll('.rw').forEach((r, j) => (j === on ? r.setAttribute('data-lit', '') : r.removeAttribute('data-lit')));
      if (n && stop) { const r = stop.getBoundingClientRect(); n.style.top = (r.bottom - box.top + 10) + 'px'; n.style.left = Math.max(12, Math.min(box.width - n.offsetWidth - 12, r.left - box.left - n.offsetWidth / 2)) + 'px'; }
    });
  }
  jump(n) {
    const a = this.art.tale; if (!a) return;
    if (!a.p) this.tale(a, 0);
    const b = a.plan[a.plan.length - 1].b, from = [0, 6.9, b, a.hold], to = [6.8, b - .05, a.hold, a.hold + 3.2];
    a.armed = a.started = a.seen = true; a.ok = n === 3; a.t = (this.still ? to : from)[n]; a.done = this.still;
    a.el.querySelectorAll('.rw').forEach((r) => r.removeAttribute('data-lit'));
    this.setState({ tale: n === 3 ? 'done' : this.still && n === 2 ? 'wait' : 'play', paused: false, src: -1 }, () => { this.tale(a, 0); this.wake(); });
  }
  // One dot, and three halls of columns that stand behind it. Seen from above, the floor plan is the Eglur mark.
  hall(ctx, W, H, o) {
    const { t = 0, rise = 1, top = 0, cx = W / 2, cy = H / 2, fit = false, az = -.62, el = .16, dpr = 1, pulses = 18, dens = 1, sway = 1, hi = null, labels = 0, pop = 1, rings = [1, 1, 1], light = false, turn = 0, glow = [1, 1, 1, 1] } = o;
    let scale = o.scale || 1;
    const C = Math.cos, S = Math.sin, PI = Math.PI, cl = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), ez = (v) => { v = cl(v); return v * v * (3 - 2 * v); }, eo = (v) => 1 - Math.pow(1 - cl(v), 3), mix = (a, b, k) => a + (b - a) * k;
    const hue = (a, b, k, alpha) => 'rgba(' + [0, 1, 2].map((i) => Math.round(mix(a[i], b[i], k))).join() + ',' + cl(alpha).toFixed(3) + ')';
    const K = light ? { f0: [40, 106, 108], f1: [40, 106, 108], l0: [92, 142, 142], l1: [21, 74, 76], rim: [15, 58, 60], band: [40, 106, 108], g0: [40, 106, 108], g1: [40, 106, 108], spot: [21, 74, 76], dot: [40, 106, 108], ball: [[0, [92, 158, 156]], [.26, [58, 128, 129]], [.62, [37, 100, 102]], [1, [18, 64, 66]]] }
      : { f0: [52, 128, 126], f1: [176, 230, 220], l0: [122, 196, 188], l1: [236, 252, 248], rim: [222, 247, 242], band: [168, 222, 213], g0: [143, 209, 198], g1: [178, 232, 224], spot: [238, 255, 251], dot: [143, 209, 198], ball: [[0, [200, 238, 230]], [.24, [168, 224, 214]], [.56, [133, 201, 190]], [.82, [86, 156, 149]], [1, [42, 104, 101]]] };
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H); ctx.lineJoin = 'round';
    const q = ez(top), A = mix(az + turn + .07 * S(t * .21) * sway, 0, q), E = mix(el + .012 * S(t * .17 + 1) * sway, PI / 2, q), per = 1 - q, D = 1180, fade = 1 - ez(top * 1.25 - .1), low = 1 - .72 * q;
    const f = [S(A) * C(E), -S(E), C(A) * C(E)], r = [C(A), 0, -S(A)], u = [S(A) * S(E), C(E), C(A) * S(E)], T = [0, mix(150, 0, q), mix(250, 300, q)];
    const P = (X, Y, Z) => { const a = X - T[0], b = Y - T[1], c = Z - T[2], z = a * f[0] + b * f[1] + c * f[2], k = 1 / (1 + per * z / D); return [cx + (a * r[0] + c * r[2]) * k * scale, cy - (a * u[0] + b * u[1] + c * u[2]) * k * scale, k, z]; };
    if (fit) { let m = 1; for (let j = 0; j < 40; j++) { const th = 2 * PI * j / 40, y = 455 * low * Math.pow((1 - C(th)) / 2, 1.06); m = Math.max(m, cy - P(300 * S(th), y, 300 - 300 * C(th))[1]); } scale *= Math.min(1, (cy - 6) / m); } // never cut the top off while it turns
    const RR = [150, 225, 300], HH = [250, 350, 455], NN = [78, 116, 154].map((n) => Math.round(n * dens)), quads = [], h4 = hi || [1, .75, .5, .3];
    for (let k = 2; k >= 0; k--) {
      if (!rings[k]) continue;
      const R = RR[k], h = HH[k] * rings[k] * low, n = NN[k], g = [], tp = [], go = [];
      for (let j = 0; j <= n; j++) { const th = 2 * PI * j / n, back = (1 - C(th)) / 2, X = R * S(th), Z = R - R * C(th), w = eo((rise * 2.3 - k * .42 - back * .78) / .9); g.push(P(X, 0, Z)); tp.push(P(X, h * Math.pow(back, 1.06) * w, Z)); go.push(w); }
      const fl = eo(rise * 2.3 - k * .42 + .15), a = h4[k + 1];
      if (fl > 0) { ctx.beginPath(); for (let j = 0; j <= n * fl; j++) { j ? ctx.lineTo(g[j][0], g[j][1]) : ctx.moveTo(g[j][0], g[j][1]); } if (fl > .999) ctx.closePath(); ctx.strokeStyle = hue(K.g0, K.g1, a * q, mix(.42, a, q)); ctx.lineWidth = mix(1, Math.max(1.4, (2.6 + 3.8 * a) * scale), q); ctx.stroke(); }
      if (fade < .01) continue;
      for (let j = 0; j < n; j++) { if (go[j] < .01) continue; const th = 2 * PI * (j + .5) / n, lit = Math.max(0, -.78 * S(th) - .62 * C(th)); quads.push([(g[j][3] + g[j + 1][3]) / 2, lit, g[j], g[j + 1], tp[j + 1], tp[j], go[j], glow[k]]); }
    }
    quads.sort((a, b) => b[0] - a[0]);
    for (const [z, lit, a, b, c, e, go, gl] of quads) {
      const near = cl((a[2] - .72) / .42), fd = fade * gl;
      ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.lineTo(c[0], c[1]); ctx.lineTo(e[0], e[1]); ctx.closePath(); ctx.fillStyle = hue(K.f0, K.f1, lit, (light ? .02 + .05 * lit : .045 + .2 * lit * lit) * fd); ctx.fill();
      ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(e[0], e[1]); ctx.strokeStyle = hue(K.l0, K.l1, lit, (.15 + .3 * near + .5 * lit * lit) * fd); ctx.lineWidth = .75 + .5 * near + .35 * lit; ctx.stroke();
      ctx.beginPath(); ctx.moveTo(e[0], e[1]); ctx.lineTo(c[0], c[1]); ctx.strokeStyle = hue(K.rim, K.rim, 0, (.42 + .5 * near) * fd * go); ctx.lineWidth = 1.1 + .7 * near; ctx.stroke();
      ctx.beginPath(); for (const w of [.36, .68]) { ctx.moveTo(mix(a[0], e[0], w), mix(a[1], e[1], w)); ctx.lineTo(mix(b[0], c[0], w), mix(b[1], c[1], w)); } ctx.strokeStyle = hue(K.band, K.band, 0, (.1 + .16 * near + .2 * lit * lit) * fd * go); ctx.lineWidth = .8; ctx.stroke();
    }
    const spot = (p, s, a) => { ctx.fillStyle = hue(K.spot, K.spot, 0, a); ctx.beginPath(); ctx.arc(p[0], p[1], s, 0, 7); ctx.fill(); };
    if (rise > .95 && fade > .02) for (let i = 0; i < pulses; i++) { const k = i % 3, R = RR[k], th0 = PI * (.35 + 1.3 * ((i * .618) % 1)), pr = (t * .13 + i * .271) % 1, hh = HH[k] * low * Math.pow((1 - C(th0)) / 2, 1.06); let th = th0, Y = 0; if (pr < .3) Y = hh * (1 - pr / .3); else { const w = ez((pr - .3) / .7); th = th0 < PI ? th0 * (1 - w) : th0 + (2 * PI - th0) * w; } const p = P(R * S(th), Y, R - R * C(th)); spot(p, (1.5 + 1.1 * p[2]) * cl(scale, .8, 1), .95 * fade * Math.min(1, glow[k]) * Math.min(1, pr * 9)); }
    if (q > .5 && hi) for (let k = 0; k < 3; k++) { const on = cl((h4[k + 1] - .6) / .4) * (q - .5) * 2; if (on > .02) for (let i = 0; i < 12; i++) { const w = (t * .11 + i / 12) % 1, th = PI * (i % 2 ? 1 - w : 1 + w); spot(P(RR[k] * S(th), 0, RR[k] - RR[k] * C(th)), 3.4 * scale + 1, on * Math.min(1, w * 6, (1 - w) * 6)); } }
    // you: a sphere at the one point where every line meets. Seen from above it is the dot in the mark
    const seat = hi ? 3.2 * q : 0, you = P(0, 0, mix(0, 75 + seat, q)), rad = Math.max(light ? 5.5 : 6.5, mix(12.5, 75, q) * you[2] * scale) * pop * mix(1, Math.max(.9, glow[3]), .8);
    const skin = ctx.createRadialGradient(you[0] - rad * .4, you[1] - rad * .46, rad * .02, you[0] - rad * .14, you[1] - rad * .18, rad * 1.22);
    K.ball.forEach(([at, col]) => skin.addColorStop(at, 'rgb(' + col.map((v, i) => Math.round(mix(v, K.dot[i], q))).join() + ')'));
    ctx.fillStyle = skin; ctx.beginPath(); ctx.arc(you[0], you[1], rad, 0, 7); ctx.fill();
    if (labels > .01) { const F = cl(22 * scale, 13, 19); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.font = '500 ' + F + 'px Geist, system-ui, sans-serif'; ['The work', 'The memory', 'The record'].forEach((s, k) => { const p = P(0, 0, RR[k] * 2); ctx.fillStyle = 'rgba(255,255,255,' + (labels * mix(.5, 1, cl((h4[k + 1] - .25) / .5))).toFixed(3) + ')'; ctx.fillText(s, p[0], p[1] + F * 1.45); }); ctx.fillStyle = 'rgba(15,46,48,' + labels.toFixed(3) + ')'; ctx.fillText('You', you[0], you[1] + 1); }
  }
  renderVals() {
    const { sel, out, menu, step, paused, end, pin, tale, ch, src } = this.state;
    const pick = (n) => () => this.setState({ sel: n });
    const go = (n) => () => (pin ? window.scrollTo({ top: window.scrollY + this.el.run.getBoundingClientRect().top + 330 + n * 400 + 160, behavior: 'smooth' }) : this.setState({ step: n, held: true }, () => this.paint()));
    const tint = (n, c) => (sel === n ? c : 'transparent');
    return {
      hero: this.seat('hero'), why1: this.seat('why1'), why2: this.seat('why2'), why3: this.seat('why3'), how: this.seat('how'), list: this.keep('list'), run: this.keep('run'), say: this.keep('say'), head: this.keep('head'),
      pinned: pin ? 'pin' : '', runH: pin ? pin + 1960 + 'px' : 'auto', howH: pin ? pin + 'px' : 'auto', artH: pin ? Math.min(720, pin - 130) + 'px' : '', endRef: this.seat('end'), end,
      tale: this.seat('tale'), okc: tale === 'done' ? 'ok' : tale === 'play' ? 'pl' : '', tWait: tale === 'wait', tDone: tale === 'done', tPlay: tale === 'play', tRun: tale === 'play' && !paused, tHeld: tale === 'play' && paused, tOver: tale !== 'play',
      ...Object.fromEntries([0, 1, 2, 3, 4].flatMap((i) => [['s' + i, src === i], ['from' + i, (e) => this.trace(src === i ? -1 : i, e)]])),
      ch0: ch === 0, ch1: ch === 1, ch2: ch === 2, ch3: ch === 3, jump0: () => this.jump(0), jump1: () => this.jump(1), jump2: () => this.jump(2), jump3: () => this.jump(3), approve: () => this.jump(3),
      taleWord: tale !== 'play' ? 'Play it again' : paused ? 'Start the movement' : 'Stop the movement', talePress: () => (tale !== 'play' ? this.jump(0) : this.setState({ paused: !paused }, () => this.wake())),
      on0: step === 0, on1: step === 1, on2: step === 2, on3: step === 3, go0: go(0), go1: go(1), go2: go(2), go3: go(3),
      playing: !paused, paused, pauseWord: paused ? 'Start the movement' : 'Stop the movement', togglePause: () => this.setState({ paused: !paused }, () => this.wake()),
      p1: sel === 1, p2: sel === 2, p3: sel === 3, p4: sel === 4,
      b1: tint(1, '#D9EFEB'), b2: tint(2, '#D9EFEB'), b3: tint(3, '#D9EFEB'), b4: tint(4, '#ECE6FA'),
      c1: sel === 1, c2: sel === 2, c3: sel === 3, c4: sel === 4 && !out, c5: sel === 5,
      pick1: pick(1), pick2: pick(2), pick3: pick(3), pick4: pick(4),
      kept: !out,
      takeOut: () => this.setState({ out: true, sel: 5 }),
      putBack: () => this.setState({ out: false, sel: 4 }),
      count: out ? 'All three sentences have a source.' : 'Three of four sentences have a source. The hollow stop is waiting for a person.',
      menu, menuWord: menu ? 'Close' : 'Menu', toggleMenu: () => this.setState({ menu: !menu }), closeMenu: () => this.setState({ menu: false })
    };
  }
}

new Component().start();

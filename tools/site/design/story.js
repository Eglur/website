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

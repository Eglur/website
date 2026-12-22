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

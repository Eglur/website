/* Built from tools/site/building: the same drawing as in the app. */
(() => {
  // tools/site/building/orbits.ts
  var RADII = [150, 225, 300];
  var HEIGHTS = [250, 350, 455];
  var RINGS = [0.14, 0.28, 0.42, 0.56, 0.7, 0.85];
  var THREADS = [72, 96, 120];
  var TAU = Math.PI * 2;
  var mix = (a, b, k) => a + (b - a) * k;
  var smooth = (x) => {
    const v = Math.min(1, Math.max(0, x));
    return v * v * (3 - 2 * v);
  };
  var riseAt = (th) => ((1 - Math.cos(th)) / 2) ** 1.06;
  function seatAt({ k, v, th }) {
    const r = RADII[k];
    return [r * Math.sin(th), HEIGHTS[k] * riseAt(th) * v, r - r * Math.cos(th)];
  }
  var any = (n) => {
    const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
    return x - Math.floor(x);
  };
  var MOST = 60;
  var SOME = 42;
  var TAKES = [32, 42, 52];
  var [at, told] = [40, 0];
  var clock = {
    now: () => at,
    run(moment, rate = 1) {
      at += Math.min(0.05, Math.max(0, moment - told) / 1e3) * rate;
      told = moment;
      return at;
    }
  };
  var SLOWS = 13;
  var longOf = (l) => l.far + l.slow[0] + l.slow[1];
  function alongLeg({ far, slow: [a, b] }, time) {
    const left = far + a + b - time;
    if (time < 2 * a) return time ** 2 / (4 * a);
    if (left < 2 * b) return far - left ** 2 / (4 * b);
    return time - a;
  }
  function wayOf(i, life) {
    const dice = (n) => any(i * 17.13 + life * 7.77 + n * 3.31);
    const k = i % 3;
    const ring = (Math.floor(i / 3) * 5 + i + life * 2) % RINGS.length;
    const side = (Math.floor(i / 3) + life) % 2 ? 1 : -1;
    const round = (a) => side > 0 ? a : TAU - a;
    const start = 2.05 + (Math.PI - 2.05) * ((i * 0.618034 + life * 0.414214) % 1);
    const step = TAU / THREADS[k];
    const legs = [];
    let here = { v: RINGS[ring], a: start };
    const go = (to, last2 = false) => {
      const far = to.a === here.a ? HEIGHTS[k] * riseAt(here.a) * (here.v - to.v) : RADII[k] * (here.a - to.a);
      const ends = Math.min(SLOWS, far / 2);
      if (far > 0) legs.push({ from: { k, v: here.v, th: round(here.a) }, to: { k, v: to.v, th: round(to.a) }, far, slow: [legs.length ? ends : 0, last2 ? 0 : ends] });
      here = to;
    };
    const down = (on, v) => {
      go({ v: here.v, a: Math.floor((here.a - on) / step) * step });
      go({ v, a: here.a });
    };
    const by = dice(1);
    if (by < 0.4) down(0.2 + 0.9 * dice(2), 0);
    else if (by < 0.8 && ring > 0) {
      const lower = Math.max(0, ring - (dice(3) < 0.55 ? 1 : 2));
      down(0.2 + 0.6 * dice(2), RINGS[lower]);
      if (by > 0.62 && lower > 0) down(0.25 + 0.4 * dice(4), dice(5) < 0.5 ? 0 : RINGS[lower - 1]);
    }
    go({ v: here.v, a: 0 }, true);
    return { legs, long: legs.reduce((n, l) => n + longOf(l), 0) };
  }
  var ways = /* @__PURE__ */ new Map();
  var lifeOf = (i, t) => {
    const takes = TAKES[i % 3] * (0.86 + 0.28 * any(i + 400));
    const u = t / takes + i * 0.754878 % 1;
    return { takes, life: Math.floor(u), gone: u - Math.floor(u) };
  };
  function satellite(i, t, before = 0) {
    const { takes, life, gone } = lifeOf(i, t);
    let held = ways.get(i);
    if (held?.life !== life) ways.set(i, held = { life, way: wayOf(i, life) });
    const x = Math.max(0, gone - before / takes);
    let left = held.way.long * (0.86 * x + 0.14 * x * x);
    for (const l of held.way.legs) {
      const long = longOf(l);
      if (left < long) {
        const u = alongLeg(l, left) / l.far;
        return { k: l.to.k, v: mix(l.from.v, l.to.v, u), th: mix(l.from.th, l.to.th, u) };
      }
      left -= long;
    }
    return held.way.legs.at(-1).to;
  }
  function shown(i, t) {
    const { takes, gone } = lifeOf(i, t);
    return smooth(gone * takes / 5) * shows(satellite(i, t));
  }
  var DOT = 14;
  var shows = (s) => smooth((Math.hypot(...seatAt(s)) - DOT) / 52);
  var turnBetween = (a, b) => {
    const d = (b - a) % TAU;
    return d > Math.PI ? d - TAU : d < -Math.PI ? d + TAU : d;
  };
  var [BESIDE, ALONG] = [0.3, 0.68];
  var ONE_RING = 0.1;
  var TWO_RINGS = 0.28;
  function linksOf(seats2) {
    const out = [];
    const clear = seats2.map(shows);
    const nextTo = (p, q) => {
      const round = turnBetween(p.th, q.th);
      return seats2.reduce((free, r) => {
        if (r === p || r === q || r.k !== p.k || Math.abs(r.v - p.v) > ONE_RING) return free;
        const at2 = turnBetween(p.th, r.th) * Math.sign(round || 1);
        return free * (1 - smooth(1 - Math.abs(r.v - p.v) / ONE_RING) * smooth(at2 / 0.05) * smooth((Math.abs(round) - at2) / 0.05));
      }, 1);
    };
    for (let a = 0; a < seats2.length; a++)
      for (let b = a + 1; b < seats2.length; b++) {
        const [p, q] = [seats2[a], seats2[b]];
        if (p.k !== q.k) continue;
        const both = Math.min(clear[a], clear[b]);
        const [up, round] = [Math.abs(p.v - q.v), Math.abs(turnBetween(p.th, q.th))];
        if (both < 0.02 || up > TWO_RINGS + 0.08 || round > ALONG) continue;
        const level = smooth(1 - up / ONE_RING);
        const along = both * level * smooth((1 - round / ALONG) * 2.2) * (level > 0 ? nextTo(p, q) : 0);
        if (along > 0.02) out.push({ a, b, seen: along, by: "ring" });
        const beside = both * (1 - level) * smooth((1 - round / BESIDE) * 1.6) * smooth((TWO_RINGS + 0.08 - up) / 0.08);
        if (beside > 0.02) out.push({ a, b, seen: beside, by: "thread" });
      }
    return out;
  }
  function wayBetween(a, b, by) {
    const turn = turnBetween(a.th, b.th);
    const round = (v, parts) => Array.from({ length: parts + 1 }, (_, n) => ({ k: a.k, v, th: a.th + turn * n / parts }));
    const way = by === "ring" ? round(a.v, 14) : [a, ...round(b.v, 4)];
    const end = way.at(-1);
    return end.v === b.v ? way : [...way, { ...end, v: b.v }];
  }

  // tools/site/building/hall.ts
  var MINT = [143, 209, 198];
  var DAY = {
    glass: [[0, [96, 178, 165]], [0.35, [160, 217, 207]], [1, [230, 248, 244]]],
    clear: [0.46, 0.38],
    thread: [[0, [22, 92, 82]], [0.5, [44, 130, 116]], [1, [92, 178, 164]]],
    fine: [0.46, 0.22],
    ring: [44, 130, 116],
    rings: 0.5,
    rim: [22, 96, 86],
    rimSolid: [0.66, 0.24],
    link: [40, 134, 120],
    links: 0.17,
    floor: [96, 184, 170],
    lies: 0.34,
    behind: 1,
    light: MINT,
    halo: [48, 138, 124],
    dot: [[0, [214, 244, 238]], [0.24, [176, 228, 218]], [0.56, MINT], [0.82, [104, 178, 166]], [1, [66, 142, 130]]],
    under: [16, 70, 62]
  };
  var THROWN = [0.62, -0.56];
  var clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  var mix2 = (a, b, k) => a + (b - a) * k;
  var smooth2 = (v) => clamp(v) ** 2 * (3 - 2 * clamp(v));
  var settle = (v) => 1 - (1 - clamp(v)) ** 3;
  var ink = (a, b, k, alpha) => `rgba(${a.map((v, i) => Math.round(mix2(v, b[i], k))).join()},${clamp(alpha).toFixed(3)})`;
  var shade = (of, light, alpha) => {
    let i = 1;
    while (i < of.length - 1 && light > of[i][0]) i++;
    const [a, b] = [of[i - 1], of[i]];
    return ink(a[1], b[1], clamp((light - a[0]) / (b[0] - a[0])), alpha);
  };
  function eye(v) {
    const [ca, sa, ce, se] = [Math.cos(v.yaw), Math.sin(v.yaw), Math.cos(v.pitch), Math.sin(v.pitch)];
    return (X, Y, Z) => {
      const [a, b, c] = [X - v.aim[0], Y - v.aim[1], Z - v.aim[2]];
      const depth = a * sa * ce - b * se + c * ca * ce;
      const near = 1 / Math.max(1 + depth * v.close, 4e-3);
      return [v.x + (a * ca - c * sa) * near * v.scale, v.y - (a * sa * se + b * ce + c * ca * se) * near * v.scale, near, depth];
    };
  }
  function between(a, b, k) {
    const m = (p, q) => mix2(p, q, k);
    return { aim: [m(a.aim[0], b.aim[0]), m(a.aim[1], b.aim[1]), m(a.aim[2], b.aim[2])], yaw: m(a.yaw, b.yaw), pitch: m(a.pitch, b.pitch), scale: a.scale * (b.scale / a.scale) ** k, close: m(a.close, b.close), x: m(a.x, b.x), y: m(a.y, b.y) };
  }
  var risen = (rise, k, th) => settle((rise * 2.3 - k * 0.42 - (1 - Math.cos(th)) / 2 * 0.78) / 0.9);
  function drawRiders(ctx, s) {
    const place = eye(s.view);
    const all = riders({
      ...s,
      here: (p) => s.view.close <= 0 || 1 / s.view.close + p[3] > BESIDE2,
      standing: 1,
      scale: s.view.scale,
      tall: (k, th) => risen(s.rise, k, th),
      thread: (k, th) => {
        const [X, Z, high] = [RADII[k] * Math.sin(th), RADII[k] - RADII[k] * Math.cos(th), HEIGHTS[k] * riseAt(th) * risen(s.rise, k, th)];
        return [place(X, 0, Z), place(X, high, Z)];
      }
    });
    ctx.lineJoin = "round";
    ctx.lineCap = "butt";
    for (const r of all.sort((x, y) => y.depth - x.depth)) r.draw(ctx);
  }
  var THREE = { radii: RADII, heights: HEIGHTS, threads: THREADS };
  var BESIDE2 = 14;
  function drawWalls(ctx, s) {
    const { rise, look, view } = s;
    const { radii, heights, threads } = s.rounds ?? THREE;
    const q = s.above ?? 0;
    const place = eye(view);
    const here = (p) => view.close <= 0 || 1 / view.close + p[3] > BESIDE2;
    const flat = smooth2(q);
    const standing = 1 - smooth2(q * 1.25 - 0.1);
    const low = 1 - 0.72 * flat;
    const whole = standing * (s.glow ?? 1);
    ctx.lineJoin = "round";
    ctx.lineCap = "butt";
    const stand = (k, th) => {
      const back = (1 - Math.cos(th)) / 2;
      const [X, Z] = [radii[k] * Math.sin(th), radii[k] - radii[k] * Math.cos(th)];
      const up = risen(rise, k, th);
      const high = heights[k] * low * back ** 1.06 * up * (s.tall?.[k] ?? 1);
      return { th, up, high, X, Z, foot: place(X, 0, Z), head: place(X, high, Z) };
    };
    const litAt = (th) => Math.max(0, -0.78 * Math.sin(th) - 0.62 * Math.cos(th));
    const line = (a, b, colour, width) => {
      ctx.beginPath();
      ctx.moveTo(a[0], a[1]);
      ctx.lineTo(b[0], b[1]);
      ctx.strokeStyle = colour;
      ctx.lineWidth = width;
      ctx.stroke();
    };
    const halls = radii.map((_, i) => radii.length - 1 - i).map((k) => ({ k, n: threads[k], spots: Array.from({ length: threads[k] + 1 }, (_, j) => stand(k, TAU * j / threads[k])) }));
    for (const { k, n, spots } of halls) {
      const drawn = settle(rise * 2.3 - k * 0.42 + 0.15);
      if (drawn <= 0) continue;
      const a = [0.78, 0.56, 0.36][k] ?? 0.3;
      ctx.beginPath();
      let pen = false;
      for (let j = 0; j <= n * drawn; j++) {
        const { foot } = spots[j];
        if (here(foot)) ctx[pen ? "lineTo" : "moveTo"](foot[0], foot[1]);
        pen = here(foot);
      }
      if (drawn > 0.999 && flat > 0.5) ctx.closePath();
      ctx.strokeStyle = ink(look.ring, MINT, flat, mix2(0.45, look.under ? [1, 0.8, 0.62][k] ?? 0.55 : a, flat) * (s.halls?.[k] ?? 1));
      ctx.lineWidth = mix2(1, Math.max(1.4, (1.2 + 2 * a) * view.scale), flat);
      ctx.stroke();
    }
    const riding = s.moving ? riders({ ...s.moving, here, look, glow: s.glow ?? 1, standing, scale: view.scale, tall: (k, th) => low * stand(k, th).up * clamp((s.tall?.[k] ?? 1) * 1.7 - 0.7), thread: (k, th) => {
      const w = stand(k, th);
      return [w.foot, w.head];
    } }) : [];
    if (standing < 0.01) {
      for (const r of riding) r.draw(ctx);
      return;
    }
    const between2 = (k, a, b, wide, draw) => {
      draw(a, 1);
      for (let parts = 2; parts <= 32; parts *= 2) {
        const seen = clamp(wide / parts * 2 / s.gap - 1.1);
        if (seen <= 0.03) return;
        for (let i = 1; i < parts; i += 2) draw(stand(k, mix2(a.th, b.th, i / parts)), seen);
      }
    };
    const spans = halls.flatMap(
      ({ k, n, spots }) => Array.from({ length: n }, (_, j) => ({ k, a: spots[j], b: spots[j + 1] })).filter(({ a, b }) => a.up > 0.01 && here(a.foot) && here(b.foot)).map((x) => ({ ...x, wide: Math.max(Math.hypot(x.b.foot[0] - x.a.foot[0], x.b.foot[1] - x.a.foot[1]), Math.hypot(x.b.head[0] - x.a.head[0], x.b.head[1] - x.a.head[1])), depth: (x.a.foot[3] + x.b.foot[3]) / 2, near: clamp((x.a.foot[2] - 0.72) / 0.42) }))
    );
    for (const { k, a, b, wide } of spans)
      between2(k, a, b, wide, (p, seen) => {
        const shows2 = s.halls?.[k] ?? 1;
        const end = p.high < 1 ? null : place(p.X + p.high * THROWN[0], 0, p.Z + p.high * THROWN[1]);
        if (end && here(end)) line(p.foot, end, ink(look.floor, look.floor, 0, look.lies * seen * standing * shows2), 0.8);
      });
    spans.sort((x, y) => y.depth - x.depth);
    riding.sort((x, y) => y.depth - x.depth);
    let next = 0;
    for (const { k, a, b, wide, near, depth } of spans) {
      while (next < riding.length && riding[next].depth > depth) riding[next++].draw(ctx);
      const glow = whole * (s.halls?.[k] ?? 1);
      const lit = litAt((a.th + b.th) / 2);
      ctx.beginPath();
      ctx.moveTo(a.foot[0], a.foot[1]);
      for (const p of [b.foot, b.head, a.head]) ctx.lineTo(p[0], p[1]);
      ctx.closePath();
      ctx.fillStyle = shade(look.glass, lit, (look.clear[0] + look.clear[1] * lit) * glow * a.up);
      ctx.fill();
      between2(k, a, b, wide, (p, seen) => line(p.foot, p.head, shade(look.thread, litAt(p.th), (look.fine[0] + look.fine[1] * near) * seen * glow * p.up), 0.85 + 0.3 * near));
      ctx.beginPath();
      for (const v of RINGS) {
        ctx.moveTo(mix2(a.foot[0], a.head[0], v), mix2(a.foot[1], a.head[1], v));
        ctx.lineTo(mix2(b.foot[0], b.head[0], v), mix2(b.foot[1], b.head[1], v));
      }
      ctx.strokeStyle = ink(look.ring, look.ring, 0, look.rings * glow * a.up);
      ctx.lineWidth = 0.8;
      ctx.stroke();
      line(a.head, b.head, ink(look.rim, look.rim, 0, (look.rimSolid[0] + look.rimSolid[1] * near) * (s.rims ?? 1) * glow * a.up), 1.15 + 0.45 * near);
    }
    while (next < riding.length) riding[next++].draw(ctx);
  }
  var TRAIL_S = 5;
  var TRAIL = 4;
  var TRAILS = 0.2;
  var PASSED = 0.75;
  var [SOLID, LINED] = [0.95, 0.38];
  var OUT = 2;
  function riders(a) {
    const { look } = a;
    const along = (p, q, k) => [mix2(p[0], q[0], k), mix2(p[1], q[1], k), mix2(p[2], q[2], k), mix2(p[3], q[3], k)];
    const at2 = (x) => {
      const step = TAU / THREADS[x.k];
      const by = Math.floor(x.th / step + 1e-6);
      const over = x.th / step - by;
      const near = along(...a.thread(x.k, by * step), x.v);
      return over < 1e-5 ? near : along(near, along(...a.thread(x.k, (by + 1) * step), x.v), over);
    };
    const up = (x) => clamp(a.tall(x.k, x.th) * 1.6 - 0.6 * (1 - 0.7 * (1 - a.standing)));
    const seats2 = Array.from({ length: a.many }, (_, i) => satellite(i, a.t));
    const spots = seats2.map(at2);
    const seen = seats2.map((x, i) => shown(i, a.t) * (a.here(spots[i]) ? 1 : 0) * Math.min(1, up(x) * 2));
    const out = [];
    const faint = a.faint ?? (() => 1);
    const PIECE = a.faint ? 3 : Infinity;
    const through = (ctx, points, colour, alpha) => {
      for (let from = 0; from < points.length - 1; from += PIECE) {
        const some = points.slice(from, from + PIECE + 1);
        const shown2 = alpha * faint(some[Math.floor(some.length / 2)]);
        if (shown2 < 0.01) continue;
        ctx.strokeStyle = ink(colour, colour, 0, shown2);
        ctx.beginPath();
        let pen = false;
        for (const p of some) {
          const on = a.here(p);
          if (on) ctx[pen ? "lineTo" : "moveTo"](p[0], p[1]);
          pen = on;
        }
        ctx.stroke();
      }
    };
    for (const l of linksOf(seats2)) {
      const strong = l.seen * Math.min(seen[l.a], seen[l.b]) * a.standing;
      if (strong < 0.03) continue;
      const [p, q] = [seats2[l.a], seats2[l.b]];
      out.push({
        depth: (spots[l.a][3] + spots[l.b][3]) / 2 - OUT,
        draw: (ctx) => {
          ctx.lineWidth = 0.9;
          through(ctx, wayBetween(p, q, l.by).map(at2), look.link, look.links * strong * a.glow);
        }
      });
    }
    seats2.forEach((x, i) => {
      if (seen[i] < 0.03) return;
      const here = spots[i];
      out.push({
        depth: here[3] - OUT,
        draw: (ctx) => {
          const bright = seen[i] * a.glow * faint(here);
          if (bright < 0.01) return;
          const [k, step] = [x.k, TAU / (THREADS[x.k] * 2)];
          const nearest = Math.round(x.th / step);
          ctx.lineWidth = 0.9;
          for (const j of [nearest - 1, nearest, nearest + 1]) {
            const lit = clamp(1 - Math.abs(x.th / step - j) / 1.3) * a.standing;
            if (lit < 0.04) continue;
            const [foot, head] = a.thread(k, j * step);
            if (!a.here(foot)) continue;
            ctx.strokeStyle = ink(look.link, look.link, 0, PASSED * look.links * lit * bright);
            ctx.beginPath();
            ctx.moveTo(foot[0], foot[1]);
            ctx.lineTo(head[0], head[1]);
            ctx.stroke();
          }
          ctx.lineWidth = 1;
          for (let n = 0; n < TRAIL; n++) through(ctx, Array.from({ length: 4 }, (_, m) => at2(satellite(i, a.t, TRAIL_S * (n + m / 3) / TRAIL))), look.link, TRAILS * (1 - n / TRAIL) ** 1.4 * seen[i] * a.glow);
          const r = clamp(1.15 + 0.8 * here[2] * clamp(a.scale, 0.5, 1.2), 1.4, 2.6);
          ctx.beginPath();
          ctx.arc(here[0], here[1], r, 0, 7);
          ctx.fillStyle = ink(look.light, look.light, 0, SOLID * bright);
          ctx.fill();
          ctx.lineWidth = 0.75;
          ctx.strokeStyle = ink(look.halo, look.halo, 0, LINED * bright);
          ctx.stroke();
        }
      });
    });
    return out;
  }
  function drawDot(ctx, look, x, y, r, flat, lit, rests = 1 - flat) {
    if (look.under && rests > 0.01) {
      ctx.save();
      ctx.translate(x + r * 0.5, y + r * 0.98);
      ctx.scale(1, 0.24);
      const dark = ctx.createRadialGradient(0, 0, 0, 0, 0, r * 1.7);
      dark.addColorStop(0, ink(look.under, look.under, 0, 0.45 * rests));
      dark.addColorStop(1, ink(look.under, look.under, 0, 0));
      ctx.fillStyle = dark;
      ctx.beginPath();
      ctx.arc(0, 0, r * 1.7, 0, 7);
      ctx.fill();
      ctx.restore();
    }
    if (lit > 0.01) {
      const wide = r * mix2(4.2, 1.7, flat);
      const halo = ctx.createRadialGradient(x, y, r * 0.6, x, y, wide);
      halo.addColorStop(0, ink(MINT, MINT, 0, 0.4 * lit * mix2(1, 0.5, flat)));
      halo.addColorStop(1, ink(MINT, MINT, 0, 0));
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(x, y, wide, 0, 7);
      ctx.fill();
    }
    const skin = ctx.createRadialGradient(x - r * 0.4, y - r * 0.46, r * 0.02, x - r * 0.14, y - r * 0.18, r * 1.22);
    for (const [stop, colour] of look.dot) skin.addColorStop(stop, ink(colour, MINT, flat, 1));
    ctx.fillStyle = skin;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, 7);
    ctx.fill();
  }
  var LOOKING = { aim: [0, 150, 250], yaw: -0.62, pitch: 0.16, close: 1 / 1180 };
  var REACH = (() => {
    const place = eye({ ...LOOKING, scale: 1, x: 0, y: 0 });
    const all = RADII.flatMap(
      (R, k) => Array.from({ length: 72 }, (_, j) => {
        const th = TAU * j / 72;
        const [X, Z, high] = [R * Math.sin(th), R - R * Math.cos(th), HEIGHTS[k] * ((1 - Math.cos(th)) / 2) ** 1.06];
        return [place(X, 0, Z), place(X, high, Z), place(X + high * THROWN[0], 0, Z + high * THROWN[1])];
      }).flat()
    );
    const [xs, ys] = [all.map((p) => p[0]), all.map((p) => p[1])];
    return { left: -Math.min(...xs), right: Math.max(...xs), up: -Math.min(...ys), down: Math.max(...ys) };
  })();
  function standIn(box) {
    const scale = 0.97 * Math.min(box.width / (REACH.left + REACH.right), box.height / (REACH.up + REACH.down));
    return { cx: box.x + box.width - REACH.right * scale, cy: box.y + box.height - REACH.down * scale, scale };
  }
  var WITHIN = { at: [-62, 38, -104], facing: -0.22, ahead: 400, lens: 700 };
  function fromWithin(s) {
    const { at: at2, facing, ahead, lens } = WITHIN;
    const yaw = facing + (s.turn ?? 0);
    return { aim: [at2[0] + ahead * Math.sin(yaw), at2[1], at2[2] + ahead * Math.cos(yaw)], yaw, pitch: 0, scale: lens * s.scale / ahead, close: 1 / ahead, x: s.x, y: s.y };
  }
  function fromTheDoor(s) {
    const q = smooth2(s.top);
    const { aim, yaw, pitch, close } = LOOKING;
    return {
      aim: [0, mix2(aim[1], 0, q), mix2(aim[2], 300, q)],
      yaw: mix2(yaw + s.turn + 0.07 * Math.sin(s.t * 0.21), 0, q),
      pitch: mix2(pitch + 0.012 * Math.sin(s.t * 0.17), Math.PI / 2, q),
      scale: s.scale * mix2(1, 0.8, q),
      close: (1 - q) * close,
      x: s.cx,
      y: s.cy
    };
  }
  function drawHall(ctx, s) {
    const { t, rise, gap, lit, look } = s;
    const q = smooth2(s.top);
    ctx.setTransform(s.dpr, 0, 0, s.dpr, 0, 0);
    ctx.clearRect(0, 0, s.width, s.height);
    const door2 = fromTheDoor(s);
    const view = s.going ? between(door2, s.going.to, s.going.k) : door2;
    const place = eye(view);
    drawWalls(ctx, { view, look, rise, gap, above: s.top, glow: 1 + 0.32 * lit, moving: { t: clock.now(), many: gap > 10 ? SOME / 2 : MOST } });
    const at2 = place(0, 0, mix2(0, 75, q));
    const r = Math.max(4.5, mix2(13.5, 75, q) * at2[2] * view.scale) * (1 + 0.12 * lit * (1 - q));
    drawDot(ctx, look, at2[0], at2[1], r, q, lit);
    return { x: at2[0], y: at2[1], r };
  }

  // tools/site/building/site.ts
  var less = window.matchMedia("(prefers-reduced-motion: reduce)");
  var RISEN = 1.15;
  var chip = null;
  function hasChip() {
    if (chip === null) {
      const gl = document.createElement("canvas").getContext("webgl", { failIfMajorPerformanceCaveat: true });
      chip = gl !== null || new URLSearchParams(location.search).has("moves");
      gl?.getExtension("WEBGL_lose_context")?.loseContext();
    }
    return chip;
  }
  var stopped = false;
  var pace = 1;
  var seats = [];
  var frame = 0;
  var last = 0;
  var calm = less.matches;
  function tick(ms) {
    frame = 0;
    if (less.matches !== calm) tell();
    clock.run(ms, stopped || less.matches || !hasChip() ? 0 : pace);
    let more = false;
    for (const s of seats) if (s.inSight) more = s.draw(ms) || more;
    last = ms;
    if (more) wake();
  }
  var wake = () => {
    frame || (frame = requestAnimationFrame(tick));
  };
  function size(el, most = 5e6, sharpest = 2) {
    const [w, h] = [el.clientWidth, el.clientHeight];
    if (!w || !h) return null;
    const dpr = Math.min(window.devicePixelRatio || 1, sharpest, Math.sqrt(most / (w * h)));
    const [pw, ph] = [Math.round(w * dpr), Math.round(h * dpr)];
    if (el.width !== pw || el.height !== ph) [el.width, el.height] = [pw, ph];
    return { w, h, dpr };
  }
  var fromNextDoor = document.referrer.startsWith(location.origin + "/") || "next" in document.documentElement.dataset;
  var mayMove = () => !stopped && !less.matches && hasChip();
  function boxOf(el, w, h) {
    const leave = el.parentElement?.querySelector("[data-leave]");
    if (leave) {
      const [a, b] = [el.getBoundingClientRect(), leave.getBoundingClientRect()];
      return { x: b.left - a.left, y: b.top - a.top, width: b.width, height: b.height };
    }
    return { x: 0, y: 0, width: w, height: h };
  }
  function door(el, ctx) {
    let [began, drawn] = [0, 0];
    let [turn, goal] = [0, 0];
    if (!less.matches)
      window.addEventListener("pointermove", (e) => {
        if (e.pointerType !== "mouse") return;
        goal = (e.clientX / window.innerWidth - 0.5) * 0.12;
        wake();
      }, { passive: true });
    return {
      el,
      ctx,
      inSight: true,
      draw(ms) {
        const s = size(el);
        if (!s) return false;
        began || (began = ms);
        const rise = less.matches ? RISEN : RISEN * clamp((ms - began) / 1500);
        const steady = rise >= RISEN && Math.abs(goal - turn) < 4e-4;
        if (steady && drawn && ms - drawn < 32 && mayMove()) return true;
        drawn = ms;
        turn += (goal - turn) * (last ? 1 - Math.exp(-Math.min(0.05, (ms - last) / 1e3) * 3) : 0);
        const { cx, cy, scale } = standIn(boxOf(el, s.w, s.h));
        drawHall(ctx, { t: 0, width: s.w, height: s.h, dpr: s.dpr, look: DAY, cx, cy, scale, rise, top: 0, turn, gap: s.w < 700 ? 9 : 7, lit: 0 });
        return rise < RISEN || Math.abs(goal - turn) > 4e-4 || mayMove();
      }
    };
  }
  var blend = (a, b, k) => ({
    view: between(a.view, b.view, k),
    tall: a.tall.map((v, i) => mix2(v, b.tall[i], k)),
    rims: mix2(a.rims, b.rims, k),
    shows: mix2(a.shows, b.shows, k),
    dot: mix2(a.dot, b.dot, k)
  });
  var FRONT_DOOR = {
    /** Its box on the page: beside the words, or under them. */
    wide: (w, h) => ({ x: w * 0.445, y: h * 0.04, width: w * 0.55, height: h * 0.85 }),
    slim: (w, h, under) => {
      const y = Math.max(h * 0.6 + 10, under + 12);
      return { x: 14, y, width: w - 28, height: Math.max(150, h - 12 - y) };
    },
    gap: { wide: 9.5, slim: 8, slow: 17 },
    rises: { after: 0.25, over: 2.4 },
    turns: 0.24,
    pace: 1.3
  };
  var UNDER_WORDS = 346;
  function walk(el, ctx) {
    const root = el.closest("[data-walk]");
    root.dataset.walks = "";
    const beats = [...root.querySelectorAll("[data-beat]")];
    const words = beats.map((b) => b.firstElementChild);
    const lines = [...root.querySelectorAll("[data-rises]")];
    const first = beats[0].querySelector(".acts");
    const bloom = root.querySelector("[data-bloom]");
    const stop = [...root.querySelectorAll("[data-last] .stop")].at(-1);
    const top = document.querySelector(".hdr");
    const stage = el.parentElement;
    let [drawn, turn, goal, seen] = [0, 0, 0, -1];
    let t = fromNextDoor ? FRONT_DOOR.rises.after + FRONT_DOOR.rises.over * RISEN : 0;
    let [took, frames, slow] = [0, 0, false];
    pace = FRONT_DOOR.pace;
    if (!less.matches)
      window.addEventListener("pointermove", (e) => {
        if (e.pointerType !== "mouse" || !el.isConnected) return;
        goal = (e.clientX / window.innerWidth - 0.5) * FRONT_DOOR.turns;
        wake();
      }, { passive: true });
    window.addEventListener("scroll", wake, { passive: true });
    let follows = -1;
    const got = (h) => {
      const behind = window.scrollY - follows;
      const tops = beats.map((b) => {
        const r = b.getBoundingClientRect();
        return { top: r.top + behind, height: r.height };
      });
      let i = tops.length - 1;
      while (i > 0 && tops[i].top > 0) i--;
      const holds = tops[i].height - h;
      const gone = -tops[i].top;
      return { i, through: holds > 1 ? clamp(gone / holds) : 1, on: clamp((gone - Math.max(0, holds)) / h) };
    };
    const scene = (i, q, w, h) => {
      const slim = w < 900;
      const tall = Math.min(h, slim ? w * 1.75 : w * 0.72);
      const from = (yaw, pitch, size2, x, y, far = 900) => ({ aim: [0, 0, 0], yaw: yaw + turn / 2, pitch, scale: tall * size2, close: 1 / far, x: w * x, y: h * y });
      if (i === 0) {
        const { cx, cy, scale } = standIn(slim ? FRONT_DOOR.slim(w, h, (first?.getBoundingClientRect().bottom ?? 0) - beats[0].getBoundingClientRect().top) : FRONT_DOOR.wide(w, h));
        return { view: fromTheDoor({ t, cx, cy, scale, top: 0, turn }), tall: [1, 1, 1], rims: 1, shows: 1, dot: 1 };
      }
      if (i === 1) return { view: slim ? from(-0.3, 0.05, 21e-4, 0.5, 0.86) : from(-0.56, 0.06, 222e-5, 0.7, 0.85, 1e3), tall: [1, 1, 1], rims: 1, shows: 1, dot: 1 };
      if (i === 2) return { view: slim ? from(-0.12, 0.1, 21e-4, 0.5, 0.74) : from(-0.16, 0.1, 236e-5, 0.675, 0.7), tall: [0, 0, 0], rims: 0.12, shows: 0.5, dot: 1 };
      if (i === 3) {
        const up = (n) => settle((q * 3.5 - n) / 1.15);
        const top2 = slim ? words[3].lastElementChild.getBoundingClientRect().bottom - words[3].getBoundingClientRect().top + 18 : 0;
        const size2 = Math.min(138e-5 * tall, Math.max(0.3, (h - 44 - top2) / UNDER_WORDS));
        return { view: slim ? from(0.3, 0.13, size2 / tall, 0.5, Math.min(h - 22, Math.max(h * 0.885, top2 + size2 * UNDER_WORDS)) / h) : from(0.13, 0.12, 182e-5, 0.765, 0.83), tall: [up(2), up(1), up(0)], rims: mix2(0.12, 1, up(0)), shows: mix2(0.5, 1, clamp(q * 3)), dot: 1 };
      }
      return { view: fromWithin({ x: w * (slim ? 0.84 : 0.755), y: Math.max(h, 520) * 0.62, scale: 1.46 * (Math.max(h, 520) / 1e3), turn: turn / 2 }), tall: [1, 1, 1], rims: 0.62, shows: 0.62, dot: 1 };
    };
    const grow = (h, w) => {
      if (!bloom || !stop) return 1;
      const end = beats[beats.length - 1].getBoundingClientRect().top + window.scrollY - follows;
      const k = clamp((h * 0.92 - end) / (h * 0.72));
      top?.toggleAttribute("data-sea", less.matches ? end < 60 : k > 0.93);
      if (less.matches) return 1;
      const box = stop.getBoundingClientRect();
      const [x, y, r] = [box.left + box.width / 2, box.bottom - box.height * 0.26, Math.max(3, box.width * 0.27)];
      const e = k * k * (3 - 2 * k);
      const [cx, cy] = [mix2(x, w / 2, e), mix2(y, h * 0.5, e)];
      bloom.hidden = k <= 0;
      if (k > 0) bloom.style.clipPath = `circle(${(r + (Math.hypot(w, h) * 0.62 + Math.hypot(cx - w / 2, cy - h / 2)) * e ** 1.7).toFixed(1)}px at ${cx.toFixed(1)}px ${cy.toFixed(1)}px)`;
      return k;
    };
    const show = (h, w, bloomed) => {
      const tale = words.length - 2;
      words.forEach((x, n) => {
        if (n > tale) {
          const seen3 = less.matches ? 1 : smooth2((bloomed - 0.5) / 0.32);
          x.style.opacity = seen3 > 0.995 ? "" : seen3.toFixed(3);
          return;
        }
        const box = x.getBoundingClientRect();
        const middle = (box.top + box.height / 2) / h;
        const comes = n === 0 ? 1 : w >= 900 ? smooth2((1.06 - middle) / 0.34) : n === tale ? 1 : smooth2((h * 0.52 - (x.firstElementChild ?? x).getBoundingClientRect().top) / (h * 0.2));
        const goes = n === tale ? 1 : smooth2(w >= 900 ? (middle - 0.02) / 0.28 : (box.bottom / h - 0.08) / 0.26);
        const seen2 = less.matches ? 1 : comes * goes;
        x.style.opacity = seen2 > 0.995 ? "" : seen2.toFixed(3);
      });
    };
    return {
      el,
      ctx,
      inSight: true,
      draw(ms) {
        const s = size(el, 5e6, slow ? 1 : 2);
        if (!s) return false;
        const h = window.innerHeight;
        const by = window.scrollY - follows;
        follows = follows < 0 || !mayMove() || Math.abs(by) < 0.4 ? window.scrollY : follows + by * (1 - Math.exp(-Math.min(0.05, (ms - last) / 1e3) * 8.5));
        const { i, through: q, on } = got(h);
        show(h, s.w, grow(h, s.w));
        const at2 = i + (on > 0 ? on : q * 1e-4) + q;
        const dt = last ? Math.min(0.05, (ms - last) / 1e3) : 0;
        if (mayMove() || t < FRONT_DOOR.rises.after + FRONT_DOOR.rises.over * RISEN) t += dt;
        const rise = less.matches ? RISEN : Math.min(RISEN, Math.max(0, t - FRONT_DOOR.rises.after) / FRONT_DOOR.rises.over);
        const steady = rise >= RISEN && Math.abs(goal - turn) < 4e-4 && at2 === seen;
        if (steady && drawn && (i > 0 || on > 0 || slow) && ms - drawn < 32 && mayMove()) return true;
        if (steady && drawn && !mayMove()) return false;
        [drawn, seen] = [ms, at2];
        turn += (goal - turn) * (1 - Math.exp(-dt * 3));
        lines.forEach((l, n) => l.toggleAttribute("data-on", less.matches || i > 3 || i === 3 && q > 0.04 + n * 0.87 / lines.length));
        const step = less.matches ? Math.round(on) : smooth2((on - 0.08) / 0.84);
        const here = scene(i, less.matches ? 1 : q, s.w, h);
        const now = step > 0 && i < beats.length - 1 ? blend(here, scene(i + 1, less.matches ? 1 : 0, s.w, h), step) : here;
        stage.style.setProperty("--haze", (i > 0 ? 1 : smooth2(step * 1.6)).toFixed(3));
        ctx.setTransform(s.dpr, 0, 0, s.dpr, 0, 0);
        ctx.clearRect(0, 0, s.w, s.h);
        const chip2 = hasChip();
        ctx.globalAlpha = 1;
        drawWalls(ctx, { view: now.view, look: DAY, rise, gap: !chip2 ? 13 : slow ? FRONT_DOOR.gap.slow : s.w < 900 ? FRONT_DOOR.gap.slim : mix2(FRONT_DOOR.gap.wide, 11, clamp(i - 3 + step)), tall: now.tall, rims: now.rims, glow: now.shows, moving: { t: clock.now(), many: slow ? SOME / 2 : MOST } });
        const you = eye(now.view)(0, 0, 0);
        const far = 1 / now.view.close + you[3];
        const r = Math.max(4.5, 13.5 * you[2] * now.view.scale) * now.dot;
        if (far > 40 && you[0] > -r * 2 && you[0] < s.w + r * 2) drawDot(ctx, DAY, you[0], you[1], r, 0, 0);
        if (frames < 40 && i === 0 && on === 0 && last) {
          took += Math.min(ms - last, 100);
          if (++frames === 40) slow = took / frames > 26;
        }
        return rise < RISEN || Math.abs(goal - turn) > 4e-4 || mayMove();
      }
    };
  }
  function within(el, ctx) {
    const over = el.cloneNode();
    over.removeAttribute("data-hall");
    el.after(over);
    const light = over.getContext("2d");
    let drawn = "";
    let shown2 = 0;
    return {
      el,
      ctx,
      inSight: true,
      draw(ms) {
        const [s] = [size(el), size(over)];
        if (!s) return false;
        const slim = s.w < 900;
        const view = fromWithin({ x: s.w * (slim ? 0.84 : 0.79), y: Math.max(s.h, 520) * 0.62, scale: 1.46 * (Math.max(s.h, 520) / 1e3) });
        const [most, from, to] = slim ? [0.3, 0.3, 1] : [0.66, 0.24, 0.8];
        const key = `${s.w} ${s.h} ${s.dpr}`;
        if (key !== drawn) {
          drawn = key;
          ctx.setTransform(s.dpr, 0, 0, s.dpr, 0, 0);
          ctx.clearRect(0, 0, s.w, s.h);
          drawWalls(ctx, { view, look: DAY, rise: RISEN, gap: 11, rims: 0.62 });
          ctx.globalCompositeOperation = "destination-in";
          for (const [x, y, a, b, p, q] of [[s.w, 0, from, to, 0, most], [0, s.h, 0.7, 1, 1, 0]]) {
            const fade = ctx.createLinearGradient(0, 0, x, y);
            fade.addColorStop(a, `rgba(0,0,0,${p})`);
            fade.addColorStop(b, `rgba(0,0,0,${q})`);
            ctx.fillStyle = fade;
            ctx.fillRect(0, 0, s.w, s.h);
          }
          ctx.globalCompositeOperation = "source-over";
          shown2 = 0;
        }
        if (shown2 && ms - shown2 < 46) return mayMove();
        shown2 = ms;
        light.setTransform(s.dpr, 0, 0, s.dpr, 0, 0);
        light.clearRect(0, 0, s.w, s.h);
        const faint = ([x, y]) => x < -20 || y < -20 || x > s.w + 20 || y > s.h ? 0 : clamp((x / s.w - from) / (to - from)) * clamp(1 - (y / s.h - 0.7) / 0.3);
        drawRiders(light, { view, look: DAY, rise: RISEN, t: clock.now(), many: SOME, glow: most, faint });
        return mayMove();
      }
    };
  }
  var ROUNDS = { radii: [...RADII, 375, 450, 525], heights: [...HEIGHTS, 565, 680, 800], threads: [...THREADS, 144, 168, 192] };
  var ROUND_FROM = { aim: [0, 256, 443], yaw: -0.62, pitch: 0.16, close: 1 / 1980 };
  var ROUND_BOX = { left: 478, right: 660, up: 524, down: 427, names: 800 };
  function rounds(el, ctx) {
    const many = ROUNDS.radii.length;
    const names = [...el.parentElement?.querySelectorAll("[data-name]") ?? []];
    const tall = Array.from({ length: many }, (_, n) => fromNextDoor && n < RADII.length ? 1 : 0);
    const shows2 = Array.from({ length: many }, () => 1);
    const [goes, lights] = [tall, shows2].map((x) => x.map(() => 0));
    const [person, comes] = [[0], [0]];
    const other = (k) => many - 1 - k;
    let [began, drawn, wide] = [0, 0, ""];
    el.addEventListener("reads", wake);
    return {
      el,
      ctx,
      inSight: true,
      draw(ms) {
        const s = size(el);
        if (!s) return false;
        began || (began = ms);
        const on = Number(el.dataset.on ?? -1);
        const beside = getComputedStyle(names[0]).position === "absolute";
        const { left, right, up, down } = ROUND_BOX;
        const from = beside ? ROUND_BOX.names : left;
        const scale = Math.min(s.w / (from + right), s.h / (up + down));
        const view = { ...ROUND_FROM, scale, x: s.w - right * scale - (beside ? 0 : (s.w - (left + right) * scale) / 2), y: (s.h - (up + down) * scale) / 2 + up * scale };
        const still = less.matches;
        const dt = Math.min(0.034, last ? (ms - last) / 1e3 : 0.016);
        const drawnTo = (at2, fast, n, to, pull) => {
          if (still) [at2[n], fast[n]] = [to, 0];
          else {
            fast[n] += ((to - at2[n]) * pull * pull - 2 * pull * fast[n]) * dt;
            at2[n] = Math.max(0, at2[n] + fast[n] * dt);
          }
        };
        let moves = false;
        for (let n = 0; n < many; n++) {
          const stands = on < 0 ? still || tall[n] > 0.99 || ms - began > n * 190 ? 1 : 0 : other(n) <= on ? 1 : 0;
          const lit = on < 0 ? 0.92 : other(n) === on ? 1.12 : on === many ? 0.6 : other(n) < on ? 0.42 : 0.5;
          drawnTo(tall, goes, n, stands, 6);
          drawnTo(shows2, lights, n, lit, 7);
          if (Math.abs(stands - tall[n]) > 2e-3 || Math.abs(goes[n]) > 4e-3 || Math.abs(lit - shows2[n]) > 4e-3 || on < 0 && !stands) moves = true;
        }
        const told2 = on === many ? 1 : 0;
        drawnTo(person, comes, 0, told2, 5);
        if (Math.abs(told2 - person[0]) > 3e-3 || Math.abs(comes[0]) > 4e-3) moves = true;
        if (!moves && drawn && ms - drawn < 40 && mayMove() && wide === `${s.w} ${s.h}`) return true;
        drawn = ms;
        ctx.setTransform(s.dpr, 0, 0, s.dpr, 0, 0);
        ctx.clearRect(0, 0, s.w, s.h);
        const place = eye(view);
        const tops = ROUNDS.radii.map((r, n) => place(0, ROUNDS.heights[n], 2 * r));
        drawWalls(ctx, { view, look: DAY, rise: 9, gap: hasChip() ? 7 : 11, tall, halls: shows2, rounds: ROUNDS, moving: { t: clock.now(), many: SOME } });
        const you = place(0, 0, 0);
        drawDot(ctx, DAY, you[0], you[1], Math.max(5, 15 * you[2] * scale) * (1 + 0.55 * person[0]), 0, person[0]);
        if (beside)
          names.forEach((name, k) => {
            const dot = k === many;
            const [x, y] = dot ? [you[0] - Math.max(5, 15 * you[2] * scale) * (1 + 0.55 * person[0]) - 5, you[1]] : tops[other(k)];
            const strong = (dot ? 1 : tall[other(k)] ** 3) * (k === on ? 1 : on < 0 ? 0.55 : 0.3);
            if (strong < 0.02) return;
            const begins = name.offsetLeft + name.offsetWidth + 10;
            ctx.strokeStyle = `rgba(44,124,113,${(0.75 * strong).toFixed(3)})`;
            ctx.fillStyle = `rgba(44,124,113,${strong.toFixed(3)})`;
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(begins, y);
            ctx.lineTo(x, y);
            ctx.stroke();
            if (dot) return;
            ctx.beginPath();
            ctx.arc(x, y, 2.4, 0, 7);
            ctx.fill();
          });
        if (wide !== `${s.w} ${s.h}`) {
          wide = `${s.w} ${s.h}`;
          names.forEach((x, k) => beside ? x.style.setProperty("top", `${(k === many ? you : tops[other(k)])[1].toFixed(1)}px`) : x.style.removeProperty("top"));
        }
        return moves || mayMove();
      }
    };
  }
  var kinds = { door, walk, rounds, within };
  document.querySelectorAll("canvas[data-hall]").forEach((el) => {
    const ctx = el.getContext("2d");
    const kind = kinds[el.dataset.hall];
    if (!ctx || !kind) return;
    const seat = kind(el, ctx);
    seats.push(seat);
    new IntersectionObserver(([x]) => {
      seat.inSight = x.isIntersecting;
      if (seat.inSight) wake();
    }, { rootMargin: "120px" }).observe(el);
    new ResizeObserver(wake).observe(el);
  });
  if (seats.length) wake();
  var buttons = [...document.querySelectorAll("[data-still]")];
  var tell = () => {
    calm = less.matches;
    const can = !calm && hasChip();
    document.documentElement.toggleAttribute("data-moves", can && !stopped);
    document.documentElement.toggleAttribute("data-stopped", stopped);
    for (const b of buttons) {
      b.hidden = !can;
      b.setAttribute("aria-pressed", String(stopped));
    }
    wake();
  };
  for (const b of buttons)
    b.addEventListener("click", () => {
      stopped = !stopped;
      tell();
    });
  less.addEventListener("change", tell);
  tell();
})();

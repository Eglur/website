// The Eglur building, as on the website (product/look.md; Toby, 23 Dec 2026): one dot, and three great halls of columns
// that stand behind it. Seen from above, the floor plan is the Eglur mark. Drawn on a canvas, by hand: no library, no
// picture to load, nothing from anywhere else. One building, in daylight or by night (25 Dec 2026), and one way of looking at
// it: whole, from the front door; from within, behind a page (room.ts); and all the way in between (app/auth/walk.ts).

import { clock, HEIGHTS, linksOf, MOST, RADII, RINGS, riseAt, satellite, shown, SOME, TAU, THREADS, wayBetween, type Seat } from "./orbits";

export type RGB = readonly [number, number, number];
type Shades = readonly (readonly [light: number, colour: RGB])[];

/** The colours of one building: from the side in shade to the side in the light. The dot's mint is in the middle of both. */
export interface Look {
  /** The walls: clear, and shaded softly, which is what gives the building its shape. */
  glass: Shades;
  clear: readonly [shade: number, lit: number];
  /** The threads they are woven of: fine, and much the same everywhere. */
  thread: Shades;
  fine: readonly [far: number, near: number];
  /** Rings round a wall, one above another; and the floor plan, which from above is the mark. */
  ring: RGB;
  rings: number;
  rim: RGB;
  rimSolid: readonly [far: number, near: number];
  /** What joins one light to another along its rings and threads, and how strongly: barely. */
  link: RGB;
  links: number;
  /** Daylight comes between the threads and lies on the floor. */
  floor: RGB;
  lies: number;
  /** How much fainter it is behind the words of a page. */
  behind: number;
  /** The lights that ride its rings: the dot, very small, and the fine line round it. */
  light: RGB;
  halo: RGB;
  dot: Shades;
  /** Under the dot, where it touches the floor. */
  under: RGB | null;
}

export const MINT: RGB = [143, 209, 198];
export const WHITE: RGB = [255, 255, 255];

export const DAY: Look = {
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
  under: [16, 70, 62],
};

export const NIGHT: Look = {
  glass: [[0, [40, 92, 90]], [0.35, [74, 142, 134]], [1, [128, 196, 185]]],
  clear: [0.2, 0.2],
  thread: [[0, [96, 170, 160]], [0.5, MINT], [1, [206, 242, 235]]],
  fine: [0.3, 0.32],
  ring: MINT,
  rings: 0.3,
  rim: [206, 242, 235],
  rimSolid: [0.6, 0.24],
  link: MINT,
  links: 0.17,
  floor: MINT,
  lies: 0.1,
  behind: 0.5,
  light: MINT,
  halo: [206, 242, 235],
  dot: [[0, [200, 238, 230]], [0.24, [168, 224, 214]], [0.56, [133, 201, 190]], [0.82, [86, 156, 149]], [1, [42, 104, 101]]],
  under: null,
};

/** The building that goes with the page's colours (globals.css), light or dark. */
export const lookOf = (el: Element): Look => (getComputedStyle(el).colorScheme === "dark" ? NIGHT : DAY);

export { HEIGHTS, RADII, TAU };
/** How far the light throws a column's shadow over the floor, for each unit of its height. */
const THROWN = [0.62, -0.56] as const;

export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const mix = (a: number, b: number, k: number) => a + (b - a) * k;
export const smooth = (v: number) => clamp(v) ** 2 * (3 - 2 * clamp(v));
export const settle = (v: number) => 1 - (1 - clamp(v)) ** 3;
export const ink = (a: RGB, b: RGB, k: number, alpha: number) => `rgba(${a.map((v, i) => Math.round(mix(v, b[i], k))).join()},${clamp(alpha).toFixed(3)})`;
const shade = (of: Shades, light: number, alpha: number) => {
  let i = 1;
  while (i < of.length - 1 && light > of[i][0]) i++;
  const [a, b] = [of[i - 1], of[i]];
  return ink(a[1], b[1], clamp((light - a[0]) / (b[0] - a[0])), alpha);
};

/** Where someone stands: what they look at, from which side and how high up, how big it is there, and how near they are. */
export interface View {
  aim: readonly [x: number, y: number, z: number];
  yaw: number;
  pitch: number;
  /** Pixels to a unit, at what they look at. */
  scale: number;
  /** One over how far away it is: 0, so far that nothing is nearer than anything else, as on a plan. */
  close: number;
  /** Where on the screen it is. */
  x: number;
  y: number;
}
export type Point = readonly [x: number, y: number, near: number, depth: number];

/** A point in the building, on the screen: how much bigger it is there for being nearer, and how deep. */
export function eye(v: View): (X: number, Y: number, Z: number) => Point {
  const [ca, sa, ce, se] = [Math.cos(v.yaw), Math.sin(v.yaw), Math.cos(v.pitch), Math.sin(v.pitch)];
  return (X, Y, Z) => {
    const [a, b, c] = [X - v.aim[0], Y - v.aim[1], Z - v.aim[2]];
    const depth = a * sa * ce - b * se + c * ca * ce;
    const near = 1 / Math.max(1 + depth * v.close, 0.004);
    return [v.x + (a * ca - c * sa) * near * v.scale, v.y - (a * sa * se + b * ce + c * ca * se) * near * v.scale, near, depth];
  };
}
/** From one place to another, looking all the way. */
export function between(a: View, b: View, k: number): View {
  const m = (p: number, q: number) => mix(p, q, k);
  return { aim: [m(a.aim[0], b.aim[0]), m(a.aim[1], b.aim[1]), m(a.aim[2], b.aim[2])], yaw: m(a.yaw, b.yaw), pitch: m(a.pitch, b.pitch), scale: a.scale * (b.scale / a.scale) ** k, close: m(a.close, b.close), x: m(a.x, b.x), y: m(a.y, b.y) };
}

/** From one place to another by way of a third, reached half way. */
export function through(a: View, by: View, b: View, k: number): View {
  const [p, q, r] = [2 * (k - 0.5) * (k - 1), 4 * k * (1 - k), 2 * k * (k - 0.5)];
  const m = (x: number, y: number, z: number) => p * x + q * y + r * z;
  const at = (i: 0 | 1 | 2) => m(a.aim[i], by.aim[i], b.aim[i]);
  return { aim: [at(0), at(1), at(2)], yaw: m(a.yaw, by.yaw, b.yaw), pitch: m(a.pitch, by.pitch, b.pitch), scale: Math.exp(m(Math.log(a.scale), Math.log(by.scale), Math.log(b.scale))), close: m(a.close, by.close, b.close), x: m(a.x, by.x, b.x), y: m(a.y, by.y, b.y) };
}

/** How tall a wall has risen at a place on it: from the near side round to the back, the first hall first. */
const risen = (rise: number, k: number, th: number) => settle((rise * 2.3 - k * 0.42 - ((1 - Math.cos(th)) / 2) * 0.78) / 0.9);

/** The lights alone, over walls that are already there (room.ts): the same ones, in the same places. */
export function drawRiders(ctx: CanvasRenderingContext2D, s: { view: View; look: Look; rise: number; t: number; many: number; glow: number; faint: (p: Point) => number }): void {
  const place = eye(s.view);
  const all = riders({
    ...s,
    here: (p) => s.view.close <= 0 || 1 / s.view.close + p[3] > BESIDE,
    standing: 1,
    scale: s.view.scale,
    tall: (k, th) => risen(s.rise, k, th),
    thread: (k, th) => {
      const [X, Z, high] = [RADII[k] * Math.sin(th), RADII[k] - RADII[k] * Math.cos(th), HEIGHTS[k] * riseAt(th) * risen(s.rise, k, th)];
      return [place(X, 0, Z), place(X, high, Z)];
    },
  });
  ctx.lineJoin = "round";
  ctx.lineCap = "butt";
  for (const r of all.sort((x, y) => y.depth - x.depth)) r.draw(ctx);
}

export interface Walls {
  view: View;
  look: Look;
  /** 0, an empty floor; 1.15, the whole building. */
  rise: number;
  /** How far apart its threads are on the screen, wherever they are, near or far. Wider for a phone or a slow machine. */
  gap: number;
  /** 0, standing before it; 1, straight above, where the walls are gone and the rings are the mark. */
  above?: number;
  /** Brighter, while something is happening. */
  glow?: number;
  /** How strong the line along the top of the walls is, where words are read over it. */
  rims?: number;
  /** On the website: how much of each hall shows, the innermost first, so that one can be lit by itself (site.ts). */
  halls?: readonly number[];
  /** On the website: how much of its height each hall has, the innermost first (site.ts, gap). */
  tall?: readonly number[];
  /** On the website's Product page: further rounds, built about the three (site.ts, ROUNDS). */
  rounds?: Rounds;
  /** The lights that ride its rings (orbits.ts): the time, and how many. Drawn among the walls, so what stands in front of one is in front of it. */
  moving?: { t: number; many: number };
}

/** How wide and how high each round is, and the threads it always has, the innermost first. */
export interface Rounds {
  radii: readonly number[];
  heights: readonly number[];
  threads: readonly number[];
}
const THREE: Rounds = { radii: RADII, heights: HEIGHTS, threads: THREADS };

/** Closer than this, a wall is beside us, not in front. */
const BESIDE = 14;

/**
 * The three halls, woven: clear walls, shaded softly; fine threads up them, as close together where a wall is near as where it is
 * far, so no line ever grows into a stripe (Toby, 25 Dec 2026: "keep them closer to the same … an advanced and intricate
 * information and data network"); rings round them; and the lights that ride the rings, each behind the glass it is behind.
 */
export function drawWalls(ctx: CanvasRenderingContext2D, s: Walls): void {
  const { rise, look, view } = s;
  const { radii, heights, threads } = s.rounds ?? THREE;
  const q = s.above ?? 0;
  const place = eye(view);
  const here = (p: Point) => view.close <= 0 || 1 / view.close + p[3] > BESIDE;
  const flat = smooth(q);
  const standing = 1 - smooth(q * 1.25 - 0.1); // the walls go as we rise above them, and the rings stay
  const low = 1 - 0.72 * flat;
  const whole = standing * (s.glow ?? 1);
  ctx.lineJoin = "round";
  ctx.lineCap = "butt";

  interface Spot {
    th: number;
    up: number;
    high: number;
    X: number;
    Z: number;
    foot: Point;
    head: Point;
  }
  const stand = (k: number, th: number): Spot => {
    const back = (1 - Math.cos(th)) / 2;
    const [X, Z] = [radii[k] * Math.sin(th), radii[k] - radii[k] * Math.cos(th)];
    const up = risen(rise, k, th);
    const high = heights[k] * low * back ** 1.06 * up * (s.tall?.[k] ?? 1);
    return { th, up, high, X, Z, foot: place(X, 0, Z), head: place(X, high, Z) };
  };
  const litAt = (th: number) => Math.max(0, -0.78 * Math.sin(th) - 0.62 * Math.cos(th));
  const line = (a: Point, b: Point, colour: string, width: number) => {
    ctx.beginPath();
    ctx.moveTo(a[0], a[1]);
    ctx.lineTo(b[0], b[1]);
    ctx.strokeStyle = colour;
    ctx.lineWidth = width;
    ctx.stroke();
  };

  const halls = radii.map((_, i) => radii.length - 1 - i).map((k) => ({ k, n: threads[k], spots: Array.from({ length: threads[k] + 1 }, (_, j) => stand(k, (TAU * j) / threads[k])) }));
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
    ctx.strokeStyle = ink(look.ring, MINT, flat, mix(0.45, look.under ? ([1, 0.8, 0.62][k] ?? 0.55) : a, flat) * (s.halls?.[k] ?? 1));
    ctx.lineWidth = mix(1, Math.max(1.4, (1.2 + 2 * a) * view.scale), flat);
    ctx.stroke();
  }
  const riding = s.moving
    ? riders({ ...s.moving, here, look, glow: s.glow ?? 1, standing, scale: view.scale, tall: (k, th) => low * stand(k, th).up * clamp((s.tall?.[k] ?? 1) * 1.7 - 0.7), thread: (k, th) => { const w = stand(k, th); return [w.foot, w.head]; } })
    : [];
  if (standing < 0.01) {
    for (const r of riding) r.draw(ctx);
    return;
  }

  // The threads between one spot and the next: twice as many each time there is room for them, coming in as it opens up.
  const between = (k: number, a: Spot, b: Spot, wide: number, draw: (p: Spot, seen: number) => void) => {
    draw(a, 1);
    for (let parts = 2; parts <= 32; parts *= 2) {
      const seen = clamp(((wide / parts) * 2) / s.gap - 1.1);
      if (seen <= 0.03) return;
      for (let i = 1; i < parts; i += 2) draw(stand(k, mix(a.th, b.th, i / parts)), seen);
    }
  };
  const spans = halls.flatMap(({ k, n, spots }) =>
    Array.from({ length: n }, (_, j) => ({ k, a: spots[j], b: spots[j + 1] }))
      .filter(({ a, b }) => a.up > 0.01 && here(a.foot) && here(b.foot))
      .map((x) => ({ ...x, wide: Math.max(Math.hypot(x.b.foot[0] - x.a.foot[0], x.b.foot[1] - x.a.foot[1]), Math.hypot(x.b.head[0] - x.a.head[0], x.b.head[1] - x.a.head[1])), depth: (x.a.foot[3] + x.b.foot[3]) / 2, near: clamp((x.a.foot[2] - 0.72) / 0.42) })),
  );
  // The light on the floor, then the walls, the far side first.
  for (const { k, a, b, wide } of spans)
    between(k, a, b, wide, (p, seen) => {
      const shows = s.halls?.[k] ?? 1;
      const end = p.high < 1 ? null : place(p.X + p.high * THROWN[0], 0, p.Z + p.high * THROWN[1]);
      if (end && here(end)) line(p.foot, end, ink(look.floor, look.floor, 0, look.lies * seen * standing * shows), 0.8);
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
    between(k, a, b, wide, (p, seen) => line(p.foot, p.head, shade(look.thread, litAt(p.th), (look.fine[0] + look.fine[1] * near) * seen * glow * p.up), 0.85 + 0.3 * near));
    ctx.beginPath();
    for (const v of RINGS) {
      ctx.moveTo(mix(a.foot[0], a.head[0], v), mix(a.foot[1], a.head[1], v));
      ctx.lineTo(mix(b.foot[0], b.head[0], v), mix(b.foot[1], b.head[1], v));
    }
    ctx.strokeStyle = ink(look.ring, look.ring, 0, look.rings * glow * a.up);
    ctx.lineWidth = 0.8;
    ctx.stroke();
    line(a.head, b.head, ink(look.rim, look.rim, 0, (look.rimSolid[0] + look.rimSolid[1] * near) * (s.rims ?? 1) * glow * a.up), 1.15 + 0.45 * near);
  }
  while (next < riding.length) riding[next++].draw(ctx);
}

/** Something that moves among the walls, and how deep in it is. */
interface Rider {
  depth: number;
  draw: (ctx: CanvasRenderingContext2D) => void;
}
/** How much of where a light has just been still shows, in seconds, and in how many pieces it is drawn: a breath of it, never a streak (Toby, 26 Dec 2026). */
const TRAIL_S = 5;
const TRAIL = 4;
const TRAILS = 0.2;
/** How strongly a thread catches the light of what goes by it. */
const PASSED = 0.75;
/** How solid a light is, and the fine line round it: they are the dot, very small. */
const [SOLID, LINED] = [0.95, 0.38];
/** Drawn a little in front of the wall it rides. */
const OUT = 2;

/** The lights on the rings, with where each has just been; what joins one to another; and the threads they pass, which catch the light. */
export function riders(a: {
  t: number;
  many: number;
  here: (p: Point) => boolean;
  look: Look;
  glow: number;
  standing: number;
  scale: number;
  /** How much of its height a wall has there now: it rises, and lies flat from above. */
  tall: (k: number, th: number) => number;
  /** The thread that stands there: its foot and its head. */
  thread: (k: number, th: number) => readonly [Point, Point];
  /** How much of it shows at a place on the screen, where it is drawn over the page by itself (room.ts). */
  faint?: (p: Point) => number;
}): Rider[] {
  const { look } = a;
  const along = (p: Point, q: Point, k: number): Point => [mix(p[0], q[0], k), mix(p[1], q[1], k), mix(p[2], q[2], k), mix(p[3], q[3], k)];
  /** On the line itself, as it is drawn: so far up a thread, and so far from it to the next (Toby, 26 Dec 2026: "the dots should not leave the grid"). */
  const at = (x: Seat): Point => {
    const step = TAU / THREADS[x.k];
    const by = Math.floor(x.th / step + 1e-6);
    const over = x.th / step - by;
    const near = along(...a.thread(x.k, by * step), x.v);
    return over < 1e-5 ? near : along(near, along(...a.thread(x.k, (by + 1) * step), x.v), over);
  };
  const up = (x: Seat) => clamp(a.tall(x.k, x.th) * 1.6 - 0.6 * (1 - 0.7 * (1 - a.standing)));
  const seats = Array.from({ length: a.many }, (_, i) => satellite(i, a.t));
  const spots = seats.map(at);
  const seen = seats.map((x, i) => shown(i, a.t) * (a.here(spots[i]) ? 1 : 0) * Math.min(1, up(x) * 2));
  const out: Rider[] = [];
  const faint = a.faint ?? (() => 1);
  /** In pieces, where it grows fainter along the way. */
  const PIECE = a.faint ? 3 : Infinity;
  const through = (ctx: CanvasRenderingContext2D, points: readonly Point[], colour: RGB, alpha: number) => {
    for (let from = 0; from < points.length - 1; from += PIECE) {
      const some = points.slice(from, from + PIECE + 1);
      const shown = alpha * faint(some[Math.floor(some.length / 2)]);
      if (shown < 0.01) continue;
      ctx.strokeStyle = ink(colour, colour, 0, shown);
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
  for (const l of linksOf(seats)) {
    const strong = l.seen * Math.min(seen[l.a], seen[l.b]) * a.standing;
    if (strong < 0.03) continue;
    const [p, q] = [seats[l.a], seats[l.b]];
    out.push({
      depth: (spots[l.a][3] + spots[l.b][3]) / 2 - OUT,
      draw: (ctx) => {
        ctx.lineWidth = 0.9;
        through(ctx, wayBetween(p, q, l.by).map(at), look.link, look.links * strong * a.glow);
      },
    });
  }
  seats.forEach((x, i) => {
    if (seen[i] < 0.03) return;
    const here = spots[i];
    out.push({
      depth: here[3] - OUT,
      draw: (ctx) => {
        const bright = seen[i] * a.glow * faint(here);
        if (bright < 0.01) return;
        // The nearest threads, as it goes by.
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
        // Where it has just been.
        ctx.lineWidth = 1;
        for (let n = 0; n < TRAIL; n++) through(ctx, Array.from({ length: 4 }, (_, m) => at(satellite(i, a.t, (TRAIL_S * (n + m / 3)) / TRAIL))), look.link, TRAILS * (1 - n / TRAIL) ** 1.4 * seen[i] * a.glow);
        const r = clamp(1.15 + 0.8 * here[2] * clamp(a.scale, 0.5, 1.2), 1.4, 2.6);
        ctx.beginPath();
        ctx.arc(here[0], here[1], r, 0, 7);
        ctx.fillStyle = ink(look.light, look.light, 0, SOLID * bright);
        ctx.fill();
        ctx.lineWidth = 0.75;
        ctx.strokeStyle = ink(look.halo, look.halo, 0, LINED * bright);
        ctx.stroke();
      },
    });
  });
  return out;
}

/** The dot: a sphere where we stand, and from above the full stop in the mark. It throws its shadow where it rests on the floor. */
export function drawDot(ctx: CanvasRenderingContext2D, look: Look, x: number, y: number, r: number, flat: number, lit: number, rests = 1 - flat): void {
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
    const wide = r * mix(4.2, 1.7, flat);
    const halo = ctx.createRadialGradient(x, y, r * 0.6, x, y, wide);
    halo.addColorStop(0, ink(MINT, MINT, 0, 0.4 * lit * mix(1, 0.5, flat)));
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

/** Where we stand to see the whole of it: in front, to one side, and a little above. */
const LOOKING = { aim: [0, 150, 250], yaw: -0.62, pitch: 0.16, close: 1 / 1180 } as const;

/** How far it reaches each way from what is looked at, with the light it throws on the floor, for each pixel to a unit. */
const REACH = (() => {
  const place = eye({ ...LOOKING, scale: 1, x: 0, y: 0 });
  const all = RADII.flatMap((R, k) =>
    Array.from({ length: 72 }, (_, j) => {
      const th = (TAU * j) / 72;
      const [X, Z, high] = [R * Math.sin(th), R - R * Math.cos(th), HEIGHTS[k] * ((1 - Math.cos(th)) / 2) ** 1.06];
      return [place(X, 0, Z), place(X, high, Z), place(X + high * THROWN[0], 0, Z + high * THROWN[1])];
    }).flat(),
  );
  const [xs, ys] = [all.map((p) => p[0]), all.map((p) => p[1])];
  return { left: -Math.min(...xs), right: Math.max(...xs), up: -Math.min(...ys), down: Math.max(...ys) };
})();

/** Stands it in a box, as large as it goes, on the box's floor and to its right: the whole of it, never cut off. */
export function standIn(box: { x: number; y: number; width: number; height: number }): { cx: number; cy: number; scale: number } {
  // A little to spare, for the few degrees it turns.
  const scale = 0.97 * Math.min(box.width / (REACH.left + REACH.right), box.height / (REACH.up + REACH.down));
  return { cx: box.x + box.width - REACH.right * scale, cy: box.y + box.height - REACH.down * scale, scale };
}
/** From the floor within, looking along the walls as they sweep round: where we stand, which way we face, and how far ahead we look. */
const WITHIN = { at: [-62, 38, -104], facing: -0.22, ahead: 400, lens: 700 } as const;
/** How it is seen behind a page: `x`, `y`, where the far wall stands on the floor; `scale`, how big. */
export function fromWithin(s: { x: number; y: number; scale: number; turn?: number }): View {
  const { at, facing, ahead, lens } = WITHIN;
  const yaw = facing + (s.turn ?? 0);
  return { aim: [at[0] + ahead * Math.sin(yaw), at[1], at[2] + ahead * Math.cos(yaw)], yaw, pitch: 0, scale: (lens * s.scale) / ahead, close: 1 / ahead, x: s.x, y: s.y };
}

export interface HallScene {
  /** Seconds since it began, for the slow sway and the lights. */
  t: number;
  width: number;
  height: number;
  /** Device pixels for each CSS pixel. */
  dpr: number;
  look: Look;
  /** Where the middle of it stands, and how big (standIn). */
  cx: number;
  cy: number;
  scale: number;
  rise: number;
  /** 0, standing in front of it; 1, straight above, where it is the mark. */
  top: number;
  /** A few degrees, following the mouse. */
  turn: number;
  gap: number;
  /** 0 to 1: brighter, with more light running down to the dot. */
  lit: number;
  /** Coming nearer, on the way in (app/auth/walk.ts): to where, and how much of the way. */
  going?: { to: View; k: number };
}

/** Where we stand in front of it, or straight overhead. */
export function fromTheDoor(s: Pick<HallScene, "t" | "cx" | "cy" | "scale" | "top" | "turn">): View {
  const q = smooth(s.top);
  const { aim, yaw, pitch, close } = LOOKING;
  return {
    aim: [0, mix(aim[1], 0, q), mix(aim[2], 300, q)],
    yaw: mix(yaw + s.turn + 0.07 * Math.sin(s.t * 0.21), 0, q),
    pitch: mix(pitch + 0.012 * Math.sin(s.t * 0.17), Math.PI / 2, q),
    scale: s.scale * mix(1, 0.8, q),
    close: (1 - q) * close,
    x: s.cx,
    y: s.cy,
  };
}

/** Draws one moment of it, and says where the dot is: its middle and its size. */
export function drawHall(ctx: CanvasRenderingContext2D, s: HallScene): { x: number; y: number; r: number } {
  const { t, rise, gap, lit, look } = s;
  const q = smooth(s.top);
  ctx.setTransform(s.dpr, 0, 0, s.dpr, 0, 0);
  ctx.clearRect(0, 0, s.width, s.height);
  const door = fromTheDoor(s);
  const view = s.going ? between(door, s.going.to, s.going.k) : door;
  const place = eye(view);
  drawWalls(ctx, { view, look, rise, gap, above: s.top, glow: 1 + 0.32 * lit, moving: { t: clock.now(), many: gap > 10 ? SOME / 2 : MOST } });

  const at = place(0, 0, mix(0, 75, q));
  const r = Math.max(4.5, mix(13.5, 75, q) * at[2] * view.scale) * (1 + 0.12 * lit * (1 - q));
  drawDot(ctx, look, at[0], at[1], r, q, lit);
  return { x: at[0], y: at[1], r };
}

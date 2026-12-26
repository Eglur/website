// What moves in the building: small lights, each on its way to the dot, and only ever along the building's own lines (Toby, 26 Dec
// 2026: "the dots should not leave the grid building structure. They don't levitate across, they go along the matrix structure
// lines"; "moving down the vertical lines and then across to the centre sphere, and also all the data points should be moving
// towards that"). They come up out of the walls towards the back, on a ring. Some ride it all the way: every ring of all three halls
// ends at the dot. Some come to a thread, go straight down it to a lower ring, and on along that; and some go down to the foot of the
// wall, and along the line on the floor. Each slows for a corner, and turns it on the line. Two near each other are joined, along
// the ring or up the thread they share. Worked out from the time alone, so the front door, the way in and every page after it are
// one building with the same lights in it. Pure.

/** The three halls: how far across, and how high. All three touch the floor at the dot. */
export const RADII = [150, 225, 300];
export const HEIGHTS = [250, 350, 455];
/** The rings round a wall, by how far up it. */
export const RINGS = [0.14, 0.28, 0.42, 0.56, 0.7, 0.85];
/** The threads each hall always has. Between them there are more, where there is room (hall.ts). */
export const THREADS = [72, 96, 120];
export const TAU = Math.PI * 2;

/** A place on the walls: which hall, how far up (0 is its foot, on the floor), and how far round. */
export interface Seat {
  k: number;
  v: number;
  th: number;
}
const mix = (a: number, b: number, k: number) => a + (b - a) * k;
const smooth = (x: number) => { const v = Math.min(1, Math.max(0, x)); return v * v * (3 - 2 * v); };
/** How much of the wall's height it has there: nothing at the dot, all of it at the back. */
export const riseAt = (th: number): number => ((1 - Math.cos(th)) / 2) ** 1.06;
/** Where that is, in the building's own units. */
export function seatAt({ k, v, th }: Seat): [x: number, y: number, z: number] {
  const r = RADII[k];
  return [r * Math.sin(th), HEIGHTS[k] * riseAt(th) * v, r - r * Math.cos(th)];
}

/** The same for the same number, and like any other: nothing here is ever thrown afresh. */
const any = (n: number) => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
/** How many: enough to see what they are doing, and not so many as to be a crowd (Toby, 26 Dec 2026: "perhaps just a little too many there? It might seem a bit overwhelming"). */
export const MOST = 60;
/** Fewer behind a page. */
export const SOME = 42;
/** How long one takes to reach the dot, in seconds, in each hall: they are further off in the outer ones. */
const TAKES = [32, 42, 52];

/**
 * One clock for all of them, wherever they are drawn: at the front door, on the way in, behind every page after it. So a light is
 * where it was when the page changes. It runs only while somebody draws; told twice of one moment, it moves once.
 */
let [at, told] = [40, 0];
export const clock = {
  now: (): number => at,
  run(moment: number, rate = 1): number {
    at += Math.min(0.05, Math.max(0, moment - told) / 1000) * rate;
    told = moment;
    return at;
  },
};

/** How far from a corner one begins to slow, in the building's units; and how long before it is going again. */
const SLOWS = 13;
interface Leg {
  from: Seat;
  to: Seat;
  /** How far, in the building's units; and how far of it goes in slowing at either end. */
  far: number;
  slow: readonly [number, number];
}
const longOf = (l: Leg) => l.far + l.slow[0] + l.slow[1];
/** How far along a leg, so long after it was begun: from a stand at a corner, and to one. */
function alongLeg({ far, slow: [a, b] }: Leg, time: number): number {
  const left = far + a + b - time;
  if (time < 2 * a) return time ** 2 / (4 * a);
  if (left < 2 * b) return far - left ** 2 / (4 * b);
  return time - a;
}

/** One light's whole way, from where it comes out of the wall to the dot: along a ring, down a thread, along another. Never anywhere there is no line. */
function wayOf(i: number, life: number): { legs: Leg[]; long: number } {
  const dice = (n: number) => any(i * 17.13 + life * 7.77 + n * 3.31);
  const k = i % 3;
  // Taken in turn, so there are some on every ring; and from the back of the wall, on either side of it.
  const ring = (Math.floor(i / 3) * 5 + i + life * 2) % RINGS.length;
  const side = (Math.floor(i / 3) + life) % 2 ? 1 : -1;
  const round = (a: number) => (side > 0 ? a : TAU - a);
  const start = 2.05 + (Math.PI - 2.05) * ((i * 0.618034 + life * 0.414214) % 1);
  const step = TAU / THREADS[k];
  const legs: Leg[] = [];
  let here = { v: RINGS[ring], a: start };
  const go = (to: { v: number; a: number }, last = false) => {
    const far = to.a === here.a ? HEIGHTS[k] * riseAt(here.a) * (here.v - to.v) : RADII[k] * (here.a - to.a);
    const ends = Math.min(SLOWS, far / 2);
    if (far > 0) legs.push({ from: { k, v: here.v, th: round(here.a) }, to: { k, v: to.v, th: round(to.a) }, far, slow: [legs.length ? ends : 0, last ? 0 : ends] });
    here = to;
  };
  /** Along to a thread some way on, and down it. */
  const down = (on: number, v: number) => {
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
const ways = new Map<number, { life: number; way: ReturnType<typeof wayOf> }>();
/** Which of its lives it is in, how much of that has gone, and how long each is. */
const lifeOf = (i: number, t: number) => {
  const takes = TAKES[i % 3] * (0.86 + 0.28 * any(i + 400));
  const u = t / takes + ((i * 0.754878) % 1);
  return { takes, life: Math.floor(u), gone: u - Math.floor(u) };
};

/** Where one of them is at a moment: `t`, in seconds. `before`: where it was so long before that, on the same way. */
export function satellite(i: number, t: number, before = 0): Seat {
  const { takes, life, gone } = lifeOf(i, t);
  let held = ways.get(i);
  if (held?.life !== life) ways.set(i, (held = { life, way: wayOf(i, life) }));
  const x = Math.max(0, gone - before / takes);
  // Quicker as it comes near, but not by much.
  let left = held.way.long * (0.86 * x + 0.14 * x * x);
  for (const l of held.way.legs) {
    const long = longOf(l);
    if (left < long) {
      const u = alongLeg(l, left) / l.far;
      return { k: l.to.k, v: mix(l.from.v, l.to.v, u), th: mix(l.from.th, l.to.th, u) };
    }
    left -= long;
  }
  return held.way.legs.at(-1)!.to;
}
/** How much of one there is to see: it comes slowly out of the wall, and is lost in the dot. */
export function shown(i: number, t: number): number {
  const { takes, gone } = lifeOf(i, t);
  return smooth((gone * takes) / 5) * shows(satellite(i, t));
}
/** The dot is as big as this; and near it they are too close together to tell apart. */
const DOT = 14;
export const shows = (s: Seat): number => smooth((Math.hypot(...seatAt(s)) - DOT) / 52);

export const turnBetween = (a: number, b: number): number => { const d = (b - a) % TAU; return d > Math.PI ? d - TAU : d < -Math.PI ? d + TAU : d; };
/** Side by side, or nearly: this far round from one another, two on neighbouring rings are joined; and this far apart on one ring. */
const [BESIDE, ALONG] = [0.3, 0.68];
/** On one ring, but for the first or the last of a climb: this much of a wall apart, or less. */
const ONE_RING = 0.1;
/** Never up a thread past more than one ring between. */
const TWO_RINGS = 0.28;
export interface Link {
  a: number;
  b: number;
  /** 0 to 1: it comes as they draw level, and goes as they part. */
  seen: number;
  /** Along the ring they share, or up the thread between two rings. From hall to hall every ring already meets, at the dot. */
  by: "ring" | "thread";
}
/** What joins one to another, always by the building's own lines: two near each other on a ring, along it; and two that draw level in one hall, by the thread between. */
export function linksOf(seats: readonly Seat[]): Link[] {
  const out: Link[] = [];
  const clear = seats.map(shows);
  /** Only to the next one along: with another between them, it is joined to that, so no stretch of a ring is ever gone over twice. */
  const nextTo = (p: Seat, q: Seat) => {
    const round = turnBetween(p.th, q.th);
    return seats.reduce((free, r) => {
      if (r === p || r === q || r.k !== p.k || Math.abs(r.v - p.v) > ONE_RING) return free;
      const at = turnBetween(p.th, r.th) * Math.sign(round || 1);
      return free * (1 - smooth(1 - Math.abs(r.v - p.v) / ONE_RING) * smooth(at / 0.05) * smooth((Math.abs(round) - at) / 0.05));
    }, 1);
  };
  for (let a = 0; a < seats.length; a++)
    for (let b = a + 1; b < seats.length; b++) {
      const [p, q] = [seats[a], seats[b]];
      // From hall to hall there is no line of the building's.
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
/** The way from one to another, by the building's own lines alone: along the one's ring, and then to where the other is; or up or down its thread first, and along the other's. */
export function wayBetween(a: Seat, b: Seat, by: Link["by"]): Seat[] {
  const turn = turnBetween(a.th, b.th);
  const round = (v: number, parts: number): Seat[] => Array.from({ length: parts + 1 }, (_, n) => ({ k: a.k, v, th: a.th + (turn * n) / parts }));
  const way = by === "ring" ? round(a.v, 14) : [a, ...round(b.v, 4)];
  const end = way.at(-1)!;
  return end.v === b.v ? way : [...way, { ...end, v: b.v }];
}

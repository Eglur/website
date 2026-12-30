// The Eglur building on the website: the same drawing as in the app (hall.ts and orbits.ts are its own files), one dot and the
// three halls of columns that stand behind it. Four ways of seeing it, by data-hall on a canvas:
//   door    whole, from in front, its walls rising once as the page opens, with small lights going along its lines to the dot;
//   walk    the front page: one building, and the reader walks up to it, sees it go, sees it rise again behind them, and goes in;
//   rounds  the Product page: the same three halls, and three more built about them. One for each layer, rising as it is read about;
//   within  from the floor inside, very large, behind the title of a page.
// By hand: no library, nothing loaded from anywhere else. It holds still for anyone who has asked their computer for less motion
// or pressed the button, when it is out of sight, and on a computer with no graphics chip.
import { between, clamp, DAY, drawDot, drawHall, drawRiders, drawWalls, eye, fromTheDoor, fromWithin, mix, settle, smooth, standIn, type Point, type Rounds, type View } from "./hall";
import { clock, HEIGHTS, MOST, RADII, SOME, THREADS } from "./orbits";

const less = window.matchMedia("(prefers-reduced-motion: reduce)");
const RISEN = 1.15;
let chip: boolean | null = null;
/** Whether there is a graphics chip to draw with. */
function hasChip(): boolean {
  if (chip === null) {
    const gl = document.createElement("canvas").getContext("webgl", { failIfMajorPerformanceCaveat: true });
    chip = gl !== null || new URLSearchParams(location.search).has("moves");
    (gl as WebGLRenderingContext | null)?.getExtension("WEBGL_lose_context")?.loseContext();
  }
  return chip;
}
let stopped = false;
/** How fast the lights go. On the front page, as fast as on the app's front door. */
let pace = 1;

interface Seat {
  el: HTMLCanvasElement;
  ctx: CanvasRenderingContext2D;
  draw: (ms: number) => boolean;
  inSight: boolean;
}
const seats: Seat[] = [];
let frame = 0;
let last = 0;
/** Whether less motion was asked for when the page was last told. */
let calm = less.matches;
function tick(ms: number): void {
  frame = 0;
  // A browser may not tell of a change that has been read here first, so it is looked for as well as listened for.
  if (less.matches !== calm) tell();
  clock.run(ms, stopped || less.matches || !hasChip() ? 0 : pace);
  let more = false;
  for (const s of seats) if (s.inSight) more = s.draw(ms) || more;
  last = ms;
  if (more) wake();
}
const wake = () => {
  frame ||= requestAnimationFrame(tick);
};
/** As sharp as the screen, up to a sensible number of dots. */
function size(el: HTMLCanvasElement, most = 5_000_000, sharpest = 2): { w: number; h: number; dpr: number } | null {
  const [w, h] = [el.clientWidth, el.clientHeight];
  if (!w || !h) return null;
  const dpr = Math.min(window.devicePixelRatio || 1, sharpest, Math.sqrt(most / (w * h)));
  const [pw, ph] = [Math.round(w * dpr), Math.round(h * dpr)];
  if (el.width !== pw || el.height !== ph) [el.width, el.height] = [pw, ph];
  return { w, h, dpr };
}
/** Whether somebody has come here from another page of the site: they have seen the building rise, so it is standing when they come. (`next`: the private preview, which is one page.) */
const fromNextDoor = document.referrer.startsWith(location.origin + "/") || "next" in document.documentElement.dataset;
const mayMove = () => !stopped && !less.matches && hasChip();

/** Where the building stands in its canvas: the box the page leaves for it. */
function boxOf(el: HTMLCanvasElement, w: number, h: number): { x: number; y: number; width: number; height: number } {
  const leave = el.parentElement?.querySelector<HTMLElement>("[data-leave]");
  if (leave) {
    const [a, b] = [el.getBoundingClientRect(), leave.getBoundingClientRect()];
    return { x: b.left - a.left, y: b.top - a.top, width: b.width, height: b.height };
  }
  return { x: 0, y: 0, width: w, height: h };
}

function door(el: HTMLCanvasElement, ctx: CanvasRenderingContext2D): Seat {
  let [began, drawn] = [0, 0];
  let [turn, goal] = [0, 0];
  if (!less.matches)
    window.addEventListener("pointermove", (e) => {
      if (e.pointerType !== "mouse") return;
      goal = (e.clientX / window.innerWidth - 0.5) * 0.12;
      wake();
    }, { passive: true });
  return {
    el, ctx, inSight: true,
    draw(ms) {
      const s = size(el);
      if (!s) return false;
      began ||= ms;
      const rise = less.matches ? RISEN : RISEN * clamp((ms - began) / 1500);
      const steady = rise >= RISEN && Math.abs(goal - turn) < 0.0004;
      // The lights go so slowly that thirty times a second is as smooth as sixty.
      if (steady && drawn && ms - drawn < 32 && mayMove()) return true;
      drawn = ms;
      turn += (goal - turn) * (last ? 1 - Math.exp(-Math.min(0.05, (ms - last) / 1000) * 3) : 0);
      const { cx, cy, scale } = standIn(boxOf(el, s.w, s.h));
      drawHall(ctx, { t: 0, width: s.w, height: s.h, dpr: s.dpr, look: DAY, cx, cy, scale, rise, top: 0, turn, gap: s.w < 700 ? 9 : 7, lit: 0 });
      return rise < RISEN || Math.abs(goal - turn) > 0.0004 || mayMove();
    },
  };
}

/** One place to stand on the front page, and what is to be seen from it. */
interface Scene {
  view: View;
  /** How much of its height each hall has, the innermost first. */
  tall: number[];
  /** How strong the line along the top of the walls is, and all of it. */
  rims: number;
  shows: number;
  /** The dot, and how much bigger than it would be there. */
  dot: number;
}
const blend = (a: Scene, b: Scene, k: number): Scene => ({
  view: between(a.view, b.view, k),
  tall: a.tall.map((v, i) => mix(v, b.tall[i], k)),
  rims: mix(a.rims, b.rims, k),
  shows: mix(a.shows, b.shows, k),
  dot: mix(a.dot, b.dot, k),
});

/**
 * The front page (Toby, 26 Dec 2026: "a simple explanation and have people intrigued", and "a little more visually interesting,
 * creative"): the drawing says it, and a sentence at a time goes by. A whole department stands behind a Minister; the walls sink, and
 * that is you; they rise again, one by one; you go in; and the last full stop grows until it is the page. Where the page has got to is
 * worked out from its scroll and nothing else, so it goes back as it came.
 *
 * It starts as the building on the app's own front door, and moves as that one does (Toby, 26 Dec 2026: "the animated building should be
 * the same on the sign in page and the website. I prefer the sign in page"): the same place and size, as finely woven, rising as slowly,
 * swaying, and turning as far with the mouse. FRONT_DOOR is app/auth/building.tsx's own numbers, but for `wide`: it stands a little further to the right
 * here, because the words beside it are larger (Toby, 30 Dec 2026: "bigger").
 */
const FRONT_DOOR = {
  /** Its box on the page: beside the words, or under them. */
  wide: (w: number, h: number) => ({ x: w * 0.445, y: h * 0.04, width: w * 0.55, height: h * 0.85 }),
  slim: (w: number, h: number, under: number) => {
    const y = Math.max(h * 0.6 + 10, under + 12);
    return { x: 14, y, width: w - 28, height: Math.max(150, h - 12 - y) };
  },
  gap: { wide: 9.5, slim: 8, slow: 17 },
  rises: { after: 0.25, over: 2.4 },
  turns: 0.24,
  pace: 1.3,
} as const;
/** On a narrow screen, how high it stands in the third beat for each pixel to a unit, from the floor to the top of the far wall. */
const UNDER_WORDS = 346;
function walk(el: HTMLCanvasElement, ctx: CanvasRenderingContext2D): Seat {
  const root = el.closest<HTMLElement>("[data-walk]")!;
  root.dataset.walks = "";
  const beats = [...root.querySelectorAll<HTMLElement>("[data-beat]")];
  const words = beats.map((b) => b.firstElementChild as HTMLElement);
  const lines = [...root.querySelectorAll<HTMLElement>("[data-rises]")];
  const first = beats[0].querySelector<HTMLElement>(".acts");
  const bloom = root.querySelector<HTMLElement>("[data-bloom]");
  const stop = [...root.querySelectorAll<HTMLElement>("[data-last] .stop")].at(-1);
  const top = document.querySelector<HTMLElement>(".hdr");
  const stage = el.parentElement!;
  let [drawn, turn, goal, seen] = [0, 0, 0, -1];
  /** Seconds since it began, while it may move. */
  let t = fromNextDoor ? FRONT_DOOR.rises.after + FRONT_DOOR.rises.over * RISEN : 0;
  /** An old office laptop gets fewer threads, never a stutter: how far apart its first frames came. */
  let [took, frames, slow] = [0, 0, false];
  pace = FRONT_DOOR.pace;
  if (!less.matches)
    window.addEventListener("pointermove", (e) => {
      if (e.pointerType !== "mouse" || !el.isConnected) return;
      goal = (e.clientX / window.innerWidth - 0.5) * FRONT_DOOR.turns;
      wake();
    }, { passive: true });
  window.addEventListener("scroll", wake, { passive: true });

  /** Where the building thinks the page has got to. It follows the page as something with weight would, so the turn of a wheel, which comes in
      jumps, is one movement (Toby, 30 Dec 2026: "moving through the web is smoother and more beautiful"). The words go with the page itself. */
  let follows = -1;
  /** Which beat, how far through it while it holds still, and how far on the way to the next. */
  const got = (h: number): { i: number; through: number; on: number } => {
    const behind = window.scrollY - follows;
    const tops = beats.map((b) => { const r = b.getBoundingClientRect(); return { top: r.top + behind, height: r.height }; });
    let i = tops.length - 1;
    while (i > 0 && tops[i].top > 0) i--;
    const holds = tops[i].height - h;
    const gone = -tops[i].top;
    return { i, through: holds > 1 ? clamp(gone / holds) : 1, on: clamp((gone - Math.max(0, holds)) / h) };
  };
  const scene = (i: number, q: number, w: number, h: number): Scene => {
    const slim = w < 900;
    // As big as the screen is high, but on a narrow one no bigger than it is wide.
    const tall = Math.min(h, slim ? w * 1.75 : w * 0.72);
    const from = (yaw: number, pitch: number, size: number, x: number, y: number, far = 900): View => ({ aim: [0, 0, 0], yaw: yaw + turn / 2, pitch, scale: tall * size, close: 1 / far, x: w * x, y: h * y });
    if (i === 0) {
      // On a phone it stands under the last of the words, and the button.
      const { cx, cy, scale } = standIn(slim ? FRONT_DOOR.slim(w, h, (first?.getBoundingClientRect().bottom ?? 0) - beats[0].getBoundingClientRect().top) : FRONT_DOOR.wide(w, h));
      return { view: fromTheDoor({ t, cx, cy, scale, top: 0, turn }), tall: [1, 1, 1], rims: 1, shows: 1, dot: 1 };
    }
    if (i === 1) return { view: slim ? from(-0.3, 0.05, 0.0021, 0.5, 0.86) : from(-0.56, 0.06, 0.00222, 0.7, 0.85, 1000), tall: [1, 1, 1], rims: 1, shows: 1, dot: 1 };
    if (i === 2) return { view: slim ? from(-0.12, 0.1, 0.0021, 0.5, 0.74) : from(-0.16, 0.1, 0.00236, 0.675, 0.7), tall: [0, 0, 0], rims: 0.12, shows: 0.5, dot: 1 };
    if (i === 3) {
      // The outer hall first, then the next, then the one nearest to you.
      const up = (n: number) => settle((q * 3.5 - n) / 1.15);
      // On a narrow screen it stands under the words, in the room they leave.
      const top = slim ? words[3].lastElementChild!.getBoundingClientRect().bottom - words[3].getBoundingClientRect().top + 18 : 0;
      const size = Math.min(0.00138 * tall, Math.max(0.3, (h - 44 - top) / UNDER_WORDS));
      return { view: slim ? from(0.3, 0.13, size / tall, 0.5, Math.min(h - 22, Math.max(h * 0.885, top + size * UNDER_WORDS)) / h) : from(0.13, 0.12, 0.00182, 0.765, 0.83), tall: [up(2), up(1), up(0)], rims: mix(0.12, 1, up(0)), shows: mix(0.5, 1, clamp(q * 3)), dot: 1 };
    }
    return { view: fromWithin({ x: w * (slim ? 0.84 : 0.755), y: Math.max(h, 520) * 0.62, scale: 1.46 * (Math.max(h, 520) / 1000), turn: turn / 2 }), tall: [1, 1, 1], rims: 0.62, shows: 0.62, dot: 1 };
  };
  /** The last full stop of the story, which grows until it is the page. */
  const grow = (h: number, w: number): number => {
    if (!bloom || !stop) return 1;
    const end = beats[beats.length - 1].getBoundingClientRect().top + window.scrollY - follows;
    const k = clamp((h * 0.92 - end) / (h * 0.72));
    top?.toggleAttribute("data-sea", less.matches ? end < 60 : k > 0.93);
    if (less.matches) return 1;
    const box = stop.getBoundingClientRect();
    // The round of the full stop sits at the foot of its letter.
    const [x, y, r] = [box.left + box.width / 2, box.bottom - box.height * 0.26, Math.max(3, box.width * 0.27)];
    const e = k * k * (3 - 2 * k);
    const [cx, cy] = [mix(x, w / 2, e), mix(y, h * 0.5, e)];
    bloom.hidden = k <= 0;
    if (k > 0) bloom.style.clipPath = `circle(${(r + (Math.hypot(w, h) * 0.62 + Math.hypot(cx - w / 2, cy - h / 2)) * e ** 1.7).toFixed(1)}px at ${cx.toFixed(1)}px ${cy.toFixed(1)}px)`;
    return k;
  };
  /** Words are read on the white, never over the building: on a narrow screen they come out of it as they rise, and on the last page once the dot is there. */
  const show = (h: number, w: number, bloomed: number): void => {
    const tale = words.length - 2;
    words.forEach((x, n) => {
      if (n > tale) {
        const seen = less.matches ? 1 : smooth((bloomed - 0.5) / 0.32);
        x.style.opacity = seen > 0.995 ? "" : seen.toFixed(3);
        return;
      }
      // One thought goes as the next comes: each is faint at the foot of the screen, whole through the middle, and faint again at the top.
      // The last of the story stays, because its full stop is what grows.
      const box = x.getBoundingClientRect();
      const middle = (box.top + box.height / 2) / h;
      const comes = n === 0 ? 1 : w >= 900 ? smooth((1.06 - middle) / 0.34) : n === tale ? 1 : smooth((h * 0.52 - (x.firstElementChild ?? x).getBoundingClientRect().top) / (h * 0.2));
      const goes = n === tale ? 1 : smooth(w >= 900 ? (middle - 0.02) / 0.28 : (box.bottom / h - 0.08) / 0.26);
      const seen = less.matches ? 1 : comes * goes;
      x.style.opacity = seen > 0.995 ? "" : seen.toFixed(3);
    });
  };
  return {
    el, ctx, inSight: true,
    draw(ms) {
      const s = size(el, 5_000_000, slow ? 1 : 2);
      if (!s) return false;
      const h = window.innerHeight;
      const by = window.scrollY - follows;
      follows = follows < 0 || !mayMove() || Math.abs(by) < 0.4 ? window.scrollY : follows + by * (1 - Math.exp(-Math.min(0.05, (ms - last) / 1000) * 8.5));
      const { i, through: q, on } = got(h);
      show(h, s.w, grow(h, s.w));
      const at = i + (on > 0 ? on : q * 0.0001) + q;
      const dt = last ? Math.min(0.05, (ms - last) / 1000) : 0;
      // It rises whether or not it goes on moving after that.
      if (mayMove() || t < FRONT_DOOR.rises.after + FRONT_DOOR.rises.over * RISEN) t += dt;
      const rise = less.matches ? RISEN : Math.min(RISEN, Math.max(0, t - FRONT_DOOR.rises.after) / FRONT_DOOR.rises.over);
      const steady = rise >= RISEN && Math.abs(goal - turn) < 0.0004 && at === seen;
      // Before the door it sways, and is drawn as often as the screen is; further on, half as often looks the same.
      if (steady && drawn && (i > 0 || on > 0 || slow) && ms - drawn < 32 && mayMove()) return true;
      if (steady && drawn && !mayMove()) return false;
      [drawn, seen] = [ms, at];
      turn += (goal - turn) * (1 - Math.exp(-dt * 3));
      lines.forEach((l, n) => l.toggleAttribute("data-on", less.matches || i > 3 || (i === 3 && q > 0.04 + (n * 0.87) / lines.length)));
      // Still for anyone who has asked for less motion: one place, then the next.
      const step = less.matches ? Math.round(on) : smooth((on - 0.08) / 0.84);
      const here = scene(i, less.matches ? 1 : q, s.w, h);
      const now = step > 0 && i < beats.length - 1 ? blend(here, scene(i + 1, less.matches ? 1 : 0, s.w, h), step) : here;
      // Nothing is over it while it stands beside the words; the white they are read on comes as it comes nearer.
      stage.style.setProperty("--haze", (i > 0 ? 1 : smooth(step * 1.6)).toFixed(3));
      ctx.setTransform(s.dpr, 0, 0, s.dpr, 0, 0);
      ctx.clearRect(0, 0, s.w, s.h);
      const chip = hasChip();
      ctx.globalAlpha = 1;
      drawWalls(ctx, { view: now.view, look: DAY, rise, gap: !chip ? 13 : slow ? FRONT_DOOR.gap.slow : s.w < 900 ? FRONT_DOOR.gap.slim : mix(FRONT_DOOR.gap.wide, 11, clamp(i - 3 + step)), tall: now.tall, rims: now.rims, glow: now.shows, moving: { t: clock.now(), many: slow ? SOME / 2 : MOST } });
      const you = eye(now.view)(0, 0, 0);
      const far = 1 / now.view.close + you[3];
      const r = Math.max(4.5, 13.5 * you[2] * now.view.scale) * now.dot;
      if (far > 40 && you[0] > -r * 2 && you[0] < s.w + r * 2) drawDot(ctx, DAY, you[0], you[1], r, 0, 0);
      // Told from the frames at the front door, which are drawn as often as they can be.
      if (frames < 40 && i === 0 && on === 0 && last) {
        took += Math.min(ms - last, 100);
        if (++frames === 40) slow = took / frames > 26;
      }
      return rise < RISEN || Math.abs(goal - turn) > 0.0004 || mayMove();
    },
  };
}

/** Behind a page's title, as in the app (room.ts): the walls drawn once, the lights over them on a canvas of their own. */
function within(el: HTMLCanvasElement, ctx: CanvasRenderingContext2D): Seat {
  const over = el.cloneNode() as HTMLCanvasElement;
  over.removeAttribute("data-hall");
  el.after(over);
  const light = over.getContext("2d")!;
  let drawn = "";
  let shown = 0;
  return {
    el, ctx, inSight: true,
    draw(ms) {
      const [s] = [size(el), size(over)];
      if (!s) return false;
      const slim = s.w < 900;
      const view = fromWithin({ x: s.w * (slim ? 0.84 : 0.79), y: Math.max(s.h, 520) * 0.62, scale: 1.46 * (Math.max(s.h, 520) / 1000) });
      const [most, from, to] = slim ? [0.3, 0.3, 1] : [0.66, 0.24, 0.8];
      const key = `${s.w} ${s.h} ${s.dpr}`;
      if (key !== drawn) {
        drawn = key;
        ctx.setTransform(s.dpr, 0, 0, s.dpr, 0, 0);
        ctx.clearRect(0, 0, s.w, s.h);
        drawWalls(ctx, { view, look: DAY, rise: RISEN, gap: 11, rims: 0.62 });
        ctx.globalCompositeOperation = "destination-in";
        for (const [x, y, a, b, p, q] of [[s.w, 0, from, to, 0, most], [0, s.h, 0.7, 1, 1, 0]] as const) {
          const fade = ctx.createLinearGradient(0, 0, x, y);
          fade.addColorStop(a, `rgba(0,0,0,${p})`);
          fade.addColorStop(b, `rgba(0,0,0,${q})`);
          ctx.fillStyle = fade;
          ctx.fillRect(0, 0, s.w, s.h);
        }
        ctx.globalCompositeOperation = "source-over";
        shown = 0;
      }
      // Twenty-odd times a second is as smooth as sixty, for a third of the work.
      if (shown && ms - shown < 46) return mayMove();
      shown = ms;
      light.setTransform(s.dpr, 0, 0, s.dpr, 0, 0);
      light.clearRect(0, 0, s.w, s.h);
      const faint = ([x, y]: Point): number => (x < -20 || y < -20 || x > s.w + 20 || y > s.h ? 0 : clamp((x / s.w - from) / (to - from)) * clamp(1 - (y / s.h - 0.7) / 0.3));
      drawRiders(light, { view, look: DAY, rise: RISEN, t: clock.now(), many: SOME, glow: most, faint });
      return mayMove();
    },
  };
}

/** The building with three rounds more: the first three are its own. (Toby, 30 Dec 2026: "Use the Eglur building with additional rounds.") */
const ROUNDS: Rounds = { radii: [...RADII, 375, 450, 525], heights: [...HEIGHTS, 565, 680, 800], threads: [...THREADS, 144, 168, 192] };
/** Where it is seen from, and how far it reaches from there, for each pixel to a unit. `names`: how far to the left its names begin. */
const ROUND_FROM = { aim: [0, 256, 443], yaw: -0.62, pitch: 0.16, close: 1 / 1980 } as const;
const ROUND_BOX = { left: 478, right: 660, up: 524, down: 427, names: 800 } as const;
/**
 * The Product page: a round for each layer, from the outermost in, and the dot is the last of them: the person, whom every layer stands about
 * (Toby, 30 Dec 2026: "these should be sort of in reverse, and the 7th layer is the dot - you, making every decision"). The one being read
 * about is lit, those before it stand round it, and the rest are still only lines on the floor.
 */
function rounds(el: HTMLCanvasElement, ctx: CanvasRenderingContext2D): Seat {
  const many = ROUNDS.radii.length;
  const names = [...(el.parentElement?.querySelectorAll<HTMLElement>("[data-name]") ?? [])];
  // Its own three stand already for somebody who has come from the front page, and the others are built about them.
  const tall = Array.from({ length: many }, (_, n) => (fromNextDoor && n < RADII.length ? 1 : 0));
  const shows = Array.from({ length: many }, () => 1);
  /** How fast each is rising, and coming to light: they start and stop gently, as something with weight does. */
  const [goes, lights] = [tall, shows].map((x) => x.map(() => 0));
  /** The dot: how much it is the one being read about. */
  const [person, comes] = [[0], [0]];
  /** Which round a layer is, and which layer a round is: the first is the outermost. */
  const other = (k: number) => many - 1 - k;
  let [began, drawn, wide] = [0, 0, ""];
  el.addEventListener("reads", wake);
  return {
    el, ctx, inSight: true,
    draw(ms) {
      const s = size(el);
      if (!s) return false;
      began ||= ms;
      const on = Number(el.dataset.on ?? -1);
      const beside = getComputedStyle(names[0]).position === "absolute";
      const { left, right, up, down } = ROUND_BOX;
      const from = beside ? ROUND_BOX.names : left;
      const scale = Math.min(s.w / (from + right), s.h / (up + down));
      const view: View = { ...ROUND_FROM, scale, x: s.w - right * scale - (beside ? 0 : (s.w - (left + right) * scale) / 2), y: (s.h - (up + down) * scale) / 2 + up * scale };
      const still = less.matches;
      const dt = Math.min(0.034, last ? (ms - last) / 1000 : 0.016);
      const drawnTo = (at: number[], fast: number[], n: number, to: number, pull: number): void => {
        if (still) [at[n], fast[n]] = [to, 0];
        else {
          fast[n] += ((to - at[n]) * pull * pull - 2 * pull * fast[n]) * dt;
          at[n] = Math.max(0, at[n] + fast[n] * dt);
        }
      };
      let moves = false;
      for (let n = 0; n < many; n++) {
        // As the page opens they go up one after another, from the dot outwards.
        const stands = on < 0 ? (still || tall[n] > 0.99 || ms - began > n * 190 ? 1 : 0) : other(n) <= on ? 1 : 0;
        const lit = on < 0 ? 0.92 : other(n) === on ? 1.12 : on === many ? 0.6 : other(n) < on ? 0.42 : 0.5;
        drawnTo(tall, goes, n, stands, 6);
        drawnTo(shows, lights, n, lit, 7);
        if (Math.abs(stands - tall[n]) > 0.002 || Math.abs(goes[n]) > 0.004 || Math.abs(lit - shows[n]) > 0.004 || (on < 0 && !stands)) moves = true;
      }
      const told = on === many ? 1 : 0;
      drawnTo(person, comes, 0, told, 5);
      if (Math.abs(told - person[0]) > 0.003 || Math.abs(comes[0]) > 0.004) moves = true;
      if (!moves && drawn && ms - drawn < 40 && mayMove() && wide === `${s.w} ${s.h}`) return true;
      drawn = ms;
      ctx.setTransform(s.dpr, 0, 0, s.dpr, 0, 0);
      ctx.clearRect(0, 0, s.w, s.h);
      const place = eye(view);
      const tops = ROUNDS.radii.map((r, n) => place(0, ROUNDS.heights[n], 2 * r));
      drawWalls(ctx, { view, look: DAY, rise: 9, gap: hasChip() ? 7 : 11, tall, halls: shows, rounds: ROUNDS, moving: { t: clock.now(), many: SOME } });
      const you = place(0, 0, 0);
      drawDot(ctx, DAY, you[0], you[1], Math.max(5, 15 * you[2] * scale) * (1 + 0.55 * person[0]), 0, person[0]);
      if (beside)
        // From each name, a fine line to the top of its own round, and from the last to the dot.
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
        names.forEach((x, k) => (beside ? x.style.setProperty("top", `${(k === many ? you : tops[other(k)])[1].toFixed(1)}px`) : x.style.removeProperty("top")));
      }
      return moves || mayMove();
    },
  };
}

const kinds = { door, walk, rounds, within } as const;
document.querySelectorAll<HTMLCanvasElement>("canvas[data-hall]").forEach((el) => {
  const ctx = el.getContext("2d");
  const kind = kinds[el.dataset.hall as keyof typeof kinds];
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

// The button that stops it, wherever on the page it is. It is there only where something moves; and what else moves asks the page
// (data-moves, data-stopped), so that one press stops all of it.
const buttons = [...document.querySelectorAll<HTMLButtonElement>("[data-still]")];
const tell = (): void => {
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

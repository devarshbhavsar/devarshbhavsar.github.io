// Buckets stop scene: while the stage is on screen in full motion, copies of the files fly
// from the first bucket to the second, round after round, on the stop's own clock.
// Design: docs/intent/journey/buckets/buckets-design.md § The copy
import type { StopScene } from '../../scene';
import type { Visitor } from '../../visitor/visitor';

/**
 * One bucket, a pail, in drawing units: the rim's middle at (W/2, 0), the bottom's at (W/2, BOTTOM_Y).
 * From the top of the rim to the bottom of the base it is as tall as it is wide.
 */
export const BUCKET = { W: 150, RIM_RY: 20, BOTTOM_Y: 116, BOTTOM_RX: 57, BOTTOM_RY: 14 };
/** The pair: the buckets stand one and a half buckets' width apart; the second's right side is at W. */
export const PAIR = { W: 2 * BUCKET.W + 1.5 * BUCKET.W };
/** A file: a sheet with a folded corner. */
export const FILE = { W: 46, H: 84, FOLD: 11 };
/** The strokes standing for lines of text on a file, top to bottom: the top one red. */
export const LINES = [{ y: 22, x2: 34 }, { y: 36, x2: 38 }, { y: 50, x2: 30 }].map((l) => ({ ...l, x1: 8 }));
/** Where each file stands in a bucket: its top, staggered so the three read apart. */
export const FILES = [{ top: -50 }, { top: -58 }, { top: -53 }];
/** A file's left side in its bucket: the three side by side about the bucket's middle. */
export const fileX = (i: number) => BUCKET.W / 2 + (i - 1) * 40 - FILE.W / 2;
/** The wire's height on a bucket: the middle of its body, from the top of the rim to the bottom of the base. */
export const WIRE_Y = (BUCKET.BOTTOM_Y + BUCKET.BOTTOM_RY - BUCKET.RIM_RY) / 2;
/** How far in from a bucket's widest point its side is at the wire's height, where the wire meets it. */
export const WALL_AT_WIRE = ((BUCKET.W / 2 - BUCKET.BOTTOM_RX) * WIRE_Y) / BUCKET.BOTTOM_Y;

/** How far a copy travels: from the first bucket to the same place in the second. */
const ACROSS = PAIR.W - BUCKET.W;
/** How high a copy's arc rises above where it started. */
const ARC = 110;
/** How far a copy leans forward at most, in degrees. */
const LEAN = 20;

// The round, in milliseconds from its start.
const START_GAP = 450;
const FLIGHT = 1500;
const SQUASH = 250;
const PAUSE = 600;
const LAST_LAND = (FILES.length - 1) * START_GAP + FLIGHT;
const ROUND = LAST_LAND + PAUSE;

const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

let section: HTMLElement | null = null;
let copies: SVGGElement[] = [];
let landed: SVGGElement[] = [];
/** Which files have arrived in the second bucket: once there, a file stays for the life of the page. */
const arrived = FILES.map(() => false);
let frame: number | null = null;
let roundStart = 0;

// The visitor's data arriving: the red dot rides the wire in from the chat, then the files rise.
const RISE_GAP = 200;
const RISE = 450;
/** How far below its place a file starts rising, inside the bucket. */
const RISE_FROM = 70;
let visitor: Visitor | null = null;
let dot: HTMLElement | null = null;
let wireIn: HTMLElement | null = null;
let chat: HTMLElement | null = null;
let originals: SVGGElement[] = [];
/** The data has arrived in the first bucket (once in a page load), and its files stand. */
let dataArrived = false;
let risen = false;
let onScreen = false;

const easeOutBack = (t: number) => 1 + 2.2 * Math.pow(t - 1, 3) + 1.2 * Math.pow(t - 1, 2);

const place = (el: SVGGElement, x: number, y: number, sx = 1, sy = 1) => {
  // Squash about the file's bottom middle.
  el.style.transform = sx === 1 && sy === 1
    ? `translate(${x}px, ${y}px)`
    : `translate(${x}px, ${y}px) translate(${FILE.W / 2}px, ${FILE.H}px) scale(${sx}, ${sy}) translate(${-FILE.W / 2}px, ${-FILE.H}px)`;
};

const lean = (el: SVGGElement, x: number, y: number, deg: number) => {
  // Turn about the file's middle; clockwise tips its top toward the second bucket.
  el.style.transform = `translate(${x}px, ${y}px) translate(${FILE.W / 2}px, ${FILE.H / 2}px) rotate(${deg}deg) translate(${-FILE.W / 2}px, ${-FILE.H / 2}px)`;
};

/** Draw the round at `t` milliseconds from its start. */
// @spec JOURNEY-BUCKETS-COPY-002, JOURNEY-BUCKETS-COPY-003, JOURNEY-BUCKETS-COPY-004, JOURNEY-BUCKETS-COPY-005, JOURNEY-BUCKETS-COPY-006, JOURNEY-BUCKETS-COPY-008, JOURNEY-BUCKETS-COPY-011
function draw(t: number) {
  FILES.forEach((f, i) => {
    const u = (t - i * START_GAP) / FLIGHT;
    const copy = copies[i], file = landed[i];
    // The second bucket is empty only until each file first arrives; a copy then lands on its twin.
    file.style.opacity = arrived[i] ? '1' : '0';
    if (u < 0) {
      copy.dataset.state = 'waiting';
      place(file, fileX(i), f.top);
    } else if (u < 1) {
      const s = easeInOut(u);
      copy.dataset.state = 'flying';
      // Leaning most a little past the top of the arc, upright as it leaves and lands.
      lean(copy, fileX(i) + ACROSS * s, f.top - 4 * ARC * s * (1 - s), LEAN * Math.sin(Math.PI * Math.pow(u, 1.3)));
      place(file, fileX(i), f.top);
    } else {
      copy.dataset.state = 'landed';
      arrived[i] = true;
      file.style.opacity = '1';
      const v = Math.min(1, (t - i * START_GAP - FLIGHT) / SQUASH);
      const k = Math.sin(Math.PI * v);
      place(file, fileX(i), f.top, 1 + 0.08 * k, 1 - 0.12 * k);
    }
  });
}

function tick(now: number) {
  if (!section) return;
  if (now - roundStart >= ROUND) {
    roundStart += ROUND * Math.floor((now - roundStart) / ROUND);
    section.dataset.round = String(Number(section.dataset.round ?? 0) + 1);
  }
  draw(now - roundStart);
  frame = requestAnimationFrame(tick);
}

// @spec JOURNEY-BUCKETS-COPY-001, JOURNEY-BUCKETS-COPY-009
function start() {
  if (!section || frame !== null || !risen) return;
  roundStart = performance.now();
  section.dataset.round = String(Number(section.dataset.round ?? 0) + 1);
  draw(0);
  frame = requestAnimationFrame(tick);
}

/** Between rounds: no copy in the air, the second bucket as it stands. */
const idle = () => draw(-1);

function stop() {
  if (frame !== null) cancelAnimationFrame(frame);
  frame = null;
  idle();
}

/** The files rise out of the first bucket into their places, one after another, then the copy begins. */
// @spec JOURNEY-BUCKETS-ARRIVE-005
function arrive() {
  if (!section || dataArrived) return;
  dataArrived = true;
  section.dataset.arrived = 'true';
  const t0 = performance.now();
  const rise = (now: number) => {
    const t = now - t0;
    FILES.forEach((f, i) => {
      const u = Math.min(1, Math.max(0, (t - i * RISE_GAP) / RISE));
      originals[i].style.opacity = u > 0 ? '1' : '0';
      place(originals[i], fileX(i), f.top + RISE_FROM * (1 - easeOutBack(u)));
    });
    if (t < (FILES.length - 1) * RISE_GAP + RISE) {
      requestAnimationFrame(rise);
      return;
    }
    risen = true;
    section!.dataset.risen = 'true';
    if (onScreen) start();
  };
  requestAnimationFrame(rise);
}

/** A device's box at the wire's height: a laptop's lid (its base is wider), or the whole phone. */
function deviceSide(): DOMRect | null {
  const d = [...(chat?.querySelectorAll<HTMLElement>('[data-device]') ?? [])].find((x) => x.offsetParent !== null);
  return d ? (d.querySelector<HTMLElement>('.lid') ?? d).getBoundingClientRect() : null;
}

/** How far into the pan the dot has eased out to the middle of the screen; smooth at both ends. */
const OUT = 0.5;
const smooth = (t: number) => t * t * (3 - 2 * t);
/** The red dot's core radius, in pixels. */
const DOT_R = 14;

/**
 * The red dot eases out of the chat device's right side to the middle of the screen over the first
 * half of the pan from the chat stop, then holds the middle while the wire slides under it, until
 * the first bucket arrives and passes in front of it.
 * @spec JOURNEY-BUCKETS-ARRIVE-001, JOURNEY-BUCKETS-ARRIVE-002, JOURNEY-BUCKETS-ARRIVE-003, JOURNEY-BUCKETS-ARRIVE-004, JOURNEY-BUCKETS-ARRIVE-006, JOURNEY-BUCKETS-ARRIVE-007
 */
function ride() {
  if (!section || !dot || !wireIn) return;
  const vw = document.documentElement.clientWidth;
  const vh = window.innerHeight;
  const left = section.getBoundingClientRect().left;
  const pan = Math.min(1, Math.max(0, 1 - left / vw));
  // The stage in its place: the data is in the bucket, whether or not the pan was seen.
  if (Math.abs(left) < 1) arrive();
  const answered = (visitor?.read().name ?? '') !== '';
  const device = deviceSide();
  if (!answered || !device || pan <= 0 || pan >= 1) {
    delete dot.dataset.shown;
    return;
  }
  const from = device.right;
  const to = wireIn.getBoundingClientRect().right;
  // Eased on the screen from where the dot's start stood when the pan began to the middle.
  const start = from + pan * vw;
  const x = start + smooth(Math.min(1, pan / OUT)) * (vw / 2 - start);
  dot.dataset.shown = '';
  dot.style.setProperty('--dot-x', `${x - left}px`);
  dot.style.setProperty('--tail', (2 * Math.min(pan, 1 - pan)).toFixed(3));
  // Nothing of the dot, its glow or its tail shows over the chat device or the first bucket.
  // (Relative to the dot's own box, at x.)
  dot.style.clipPath = `inset(${-vh}px ${x - to}px ${-vh}px ${from - x}px)`;
  // The dot wholly inside the first bucket: the data has arrived.
  if (to <= x - DOT_R) {
    delete dot.dataset.shown;
    arrive();
  }
}

/**
 * The picture never follows the scroll position: in full motion the copy runs on its own clock
 * while the stage is on screen; otherwise the finished picture, from the markup, stays.
 * @spec JOURNEY-BUCKETS-COPY-010, JOURNEY-BUCKETS-MODE-001
 */
export const scene: StopScene = {
  mount(el, ctx) {
    section = el;
    el.dataset.round = '0';
    if (document.documentElement.dataset.mode !== 'full') return;
    visitor = ctx.visitor;
    dot = el.querySelector<HTMLElement>('[data-arrival-dot]');
    wireIn = el.querySelector<HTMLElement>('[data-wire="in"]');
    chat = document.querySelector<HTMLElement>('section[data-stop="chat"]');
    copies = [...el.querySelectorAll<SVGGElement>('[data-copy]')];
    landed = [...el.querySelectorAll<SVGGElement>('[data-file][data-in="second"]')];
    originals = [...el.querySelectorAll<SVGGElement>('[data-file][data-in="first"]')];
    // Until the visitor's data arrives, both buckets are empty.
    for (const f of originals) f.style.opacity = '0';
    idle();
    // Start once the stage is half in view and stop once none of it shows. A stage only touching
    // the screen's edge, as this one does while the chat stop rests, counts as off screen.
    new IntersectionObserver((entries) => {
      for (const e of entries) {
        if (e.intersectionRatio >= 0.5) {
          onScreen = true;
          start();
        } else if (e.intersectionRatio === 0) {
          onScreen = false;
          stop();
        }
      }
    }, { threshold: [0, 0.5] }).observe(el);
  },
  render() {
    ride();
  },
};

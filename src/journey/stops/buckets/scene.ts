// Buckets stop scene: while the stage is on screen in full motion, copies of the files fly
// from the first bucket to the second, round after round, on the stop's own clock.
// Design: docs/intent/journey/buckets/buckets-design.md § The copy
import type { StopScene } from '../../scene';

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
  if (!section || frame !== null) return;
  roundStart = performance.now();
  section.dataset.round = String(Number(section.dataset.round ?? 0) + 1);
  draw(0);
  frame = requestAnimationFrame(tick);
}

function stop() {
  if (frame !== null) cancelAnimationFrame(frame);
  frame = null;
  draw(0);
}

/**
 * The picture never follows the scroll position: in full motion the copy runs on its own clock
 * while the stage is on screen; otherwise the finished picture, from the markup, stays.
 * @spec JOURNEY-BUCKETS-COPY-010, JOURNEY-BUCKETS-MODE-001
 */
export const scene: StopScene = {
  mount(el) {
    section = el;
    el.dataset.round = '0';
    if (document.documentElement.dataset.mode !== 'full') return;
    copies = [...el.querySelectorAll<SVGGElement>('[data-copy]')];
    landed = [...el.querySelectorAll<SVGGElement>('[data-file][data-in="second"]')];
    draw(0);
    // Start once the stage is half in view and stop once none of it shows. A stage only touching
    // the screen's edge, as this one does while the chat stop rests, counts as off screen.
    new IntersectionObserver((entries) => {
      for (const e of entries) {
        if (e.intersectionRatio >= 0.5) start();
        else if (e.intersectionRatio === 0) stop();
      }
    }, { threshold: [0, 0.5] }).observe(el);
  },
  render() {},
};

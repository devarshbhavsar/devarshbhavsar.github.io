// Lineage stop scene: the map slides in with its stage; the red dot rides in from the buckets,
// holds the middle of the screen and, as the calendar node passes under it, splits into the red rings, which slide out
// to the places holding the visitor's name; as the visitor moves on, the rings gather into one dot at
// the gathering point and the map slides off with its stage.
// Design: docs/intent/journey/lineage/lineage-design.md
import type { StopScene } from '../../scene';
import { LIT, RING_R, nodeX, GATHER_X } from './geometry';

/** The stop's progress at which the rings have gathered into the dot. */
const GATHERED = 0.85;
/** The rings splitting out of the dot and sliding to their nodes. */
const SPLIT = 700;

const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const clamp = (t: number) => Math.min(1, Math.max(0, t));

let section: HTMLElement | null = null;
let stage: HTMLElement | null = null;
let rings: SVGCircleElement[] = [];
let dot: HTMLElement | null = null;
let gather: SVGCircleElement | null = null;
let arrival: HTMLElement | null = null;
/** Where the wire leaves the second bucket, on the buckets stop's stage. */
let bucketsOut: Element | null = null;
/** How far into the pan the dot has eased out to the middle of the screen; smooth at both ends. */
const OUT = 0.5;
const smooth = (t: number) => t * t * (3 - 2 * t);
/** The split has started (once per page load); `lit` once every ring has reached its node. */
let splitting = false;
let lit = false;
let lastProgress = 0;

/** The map counts as in view once every ring has reached its node. */
function markInView() {
  if (!stage) return;
  if (lit) stage.dataset.inView = '';
  else delete stage.dataset.inView;
}

/** The dot's place, the screen's middle, in the map's units as it stands now; and the dot's size as a ring's scale. */
function dotInMap() {
  const m = section?.querySelector<SVGSVGElement>('[data-map]')?.getScreenCTM();
  if (!m) return { splitX: 0, dotScale: 0.2 };
  // The dot's core is 28 pixels across.
  return { splitX: (document.documentElement.clientWidth / 2 - m.e) / m.a, dotScale: Math.min(1, 14 / m.a / RING_R) };
}

/** Whether the calendar node's middle has passed the dot, at the screen's middle. */
function calendarPassed() {
  const cal = section?.querySelector('[data-node][data-index="0"] [data-node-circle]')?.getBoundingClientRect();
  return !!cal && cal.left + cal.width / 2 <= document.documentElement.clientWidth / 2;
}

/** The rings `u` of the way from the dot, at its place on the screen and its size, to their nodes at full size. */
function placeSplit(u: number) {
  const e = easeInOut(u);
  const { splitX, dotScale } = dotInMap();
  rings.forEach((ring, k) => {
    ring.style.transform = `translate(${(splitX - nodeX(LIT[k])) * (1 - e)}px, 0) scale(${dotScale + (1 - dotScale) * e})`;
    ring.style.opacity = '1';
  });
}

/** Place ring `k`: `g` of the way from its node to the gathering point, at scale `s`. */
function placeRing(k: number, g: number, s: number) {
  const ring = rings[k];
  if (!ring) return;
  const dx = (GATHER_X - nodeX(LIT[k])) * g;
  // Shrinking to the dot's size as it goes.
  const shrink = 1 - g * (1 - 7 / RING_R);
  ring.style.transform = `translate(${dx}px, 0) scale(${s * shrink})`;
  ring.style.opacity = g >= 1 ? '0' : '1';
}

/**
 * The dot eases out of the second bucket to the middle of the screen over the first half of the pan
 * here and holds the middle while the wire and the map slide under it; when the split starts it
 * gives way to the rings, and is gone from then on.
 * @spec JOURNEY-LINEAGE-ARRIVE-001, JOURNEY-LINEAGE-ARRIVE-003, JOURNEY-LINEAGE-ARRIVE-004, JOURNEY-LINEAGE-ARRIVE-006
 */
function arrive() {
  if (!section || !arrival || !bucketsOut) return;
  const vw = document.documentElement.clientWidth;
  const vh = window.innerHeight;
  const left = section.getBoundingClientRect().left;
  const pan = clamp(1 - left / vw);
  if (splitting || pan <= 0) {
    delete arrival.dataset.shown;
    return;
  }
  const from = bucketsOut.getBoundingClientRect().left;
  // Eased on the screen from where the dot's start stood when the pan began to the middle.
  const start = from + pan * vw;
  const x = start + smooth(Math.min(1, pan / OUT)) * (vw / 2 - start);
  arrival.dataset.shown = '';
  arrival.style.setProperty('--dot-x', `${x - left}px`);
  arrival.style.setProperty('--tail', (2 * Math.min(pan, 1 - pan)).toFixed(3));
  // Nothing of the dot, its glow or its tail shows over the second bucket.
  arrival.style.clipPath = `inset(${-vh}px ${-vw}px ${-vh}px ${from - x}px)`;
}

/** The dot splitting into the rings, which slide out to their nodes. Once per page load. */
// @spec JOURNEY-LINEAGE-REVEAL-003, JOURNEY-LINEAGE-REVEAL-004, JOURNEY-LINEAGE-ARRIVE-005
function split() {
  if (!section || splitting) return;
  splitting = true;
  placeSplit(0);
  arrive();
  section.dataset.reveal = 'splitting';
  const t0 = performance.now();
  const step = (now: number) => {
    const u = clamp((now - t0) / SPLIT);
    placeSplit(u);
    if (u < 1) {
      requestAnimationFrame(step);
      return;
    }
    lit = true;
    section!.dataset.reveal = 'done';
    markInView();
    handOff(lastProgress);
  };
  requestAnimationFrame(step);
}

/**
 * The hand-off, following the stop's progress: the rings gather into one red dot at the gathering
 * point by GATHERED; the whole map stays and slides off with its stage.
 * @spec JOURNEY-LINEAGE-HAND-001, JOURNEY-LINEAGE-HAND-002, JOURNEY-LINEAGE-HAND-003, JOURNEY-LINEAGE-HAND-004, JOURNEY-LINEAGE-HAND-005
 */
function handOff(p: number) {
  if (!section || !stage || section.dataset.reveal !== 'done') return;
  const g = easeInOut(clamp(p / GATHERED));
  rings.forEach((_, k) => placeRing(k, g, 1));
  // The dot, at the gathering point, until this stage starts leaving to the left.
  const left = section.getBoundingClientRect().left;
  if (!dot || !gather || p < GATHERED || left < -1) {
    if (dot) delete dot.dataset.shown;
    return;
  }
  const at = gather.getBoundingClientRect();
  dot.style.setProperty('--dot-x', `${at.left + at.width / 2 - left}px`);
  dot.dataset.shown = '';
}

/**
 * The map arrives whole with its stage, with no rings until the split. In reduced motion and without
 * script, the markup's finished picture stays.
 * @spec JOURNEY-LINEAGE-ARRIVE-007, JOURNEY-LINEAGE-ARRIVE-008, JOURNEY-LINEAGE-MODE-001
 */
export const scene: StopScene = {
  mount(el) {
    section = el;
    if (document.documentElement.dataset.mode !== 'full') return;
    stage = el.querySelector<HTMLElement>('.lineage-stage');
    rings = [...el.querySelectorAll<SVGCircleElement>('[data-ring]')];
    dot = el.querySelector<HTMLElement>('[data-gather-dot]');
    gather = el.querySelector<SVGCircleElement>('[data-gather]');
    arrival = el.querySelector<HTMLElement>('[data-arrival-dot]');
    bucketsOut = document.querySelector('section[data-stop="buckets"] [data-wire="out"]');
    section.dataset.reveal = 'waiting';
    rings.forEach((_, k) => placeRing(k, 0, 0));
    markInView();
  },
  render(p) {
    if (!section || !stage) return;
    lastProgress = p;
    // The calendar node passing under the dot: the dot splits into the rings, once.
    if (calendarPassed()) split();
    arrive();
    handOff(p);
  },
};

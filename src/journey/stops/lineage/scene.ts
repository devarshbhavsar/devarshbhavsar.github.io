// Lineage stop scene: the map slides in with its stage; the red dot rides in from the buckets,
// holds the middle of the screen and goes in behind the calendar node's circle, and then the red
// rings and the border show at once; as the visitor moves on, the rings gather into one dot at the
// gathering point and the map slides off with its stage. All of it follows the scroll both ways.
// Design: docs/intent/journey/lineage/lineage-design.md
import type { StopScene } from '../../scene';
import { LAYOUTS, LIT, NODES, R, type Layout, type LayoutName } from './geometry';
import { clamp01, easeInOutCubic } from '../../motion';

/** The stop's progress at which the rings have gathered into the dot. */
const GATHERED = 0.85;
/** The red dot's core radius, in pixels. */
const DOT_R = 14;


let section: HTMLElement | null = null;
let stage: HTMLElement | null = null;
/** Each spacing's drawing of the map; only the one for the screen's shape shows. */
interface Drawing { l: Layout; svg: SVGSVGElement | null; rings: SVGCircleElement[]; gather: SVGCircleElement | null; calendar: Element | null }
let drawings: Drawing[] = [];
let dot: HTMLElement | null = null;
let arrival: HTMLElement | null = null;
const tall = window.matchMedia('(max-aspect-ratio: 999/1000)');
/** The drawing showing now. */
const shown = (): Drawing | undefined => drawings.find((d) => d.l === LAYOUTS[tall.matches ? 'tall' : 'wide']);
/** Where the wire leaves the second bucket, on the buckets stop's stage. */
let bucketsOut: Element | null = null;
/** How far into the pan the dot has eased out to the middle of the screen; smooth at both ends. */
const OUT = 0.5;
const smooth = (t: number) => t * t * (3 - 2 * t);
/** The dot has gone in behind the calendar node's circle: the map is in view. */
let lit = false;

/**
 * Whether the dot has gone in: the calendar circle's left edge a dot's radius left of the screen's
 * middle, or the stage in place or past it.
 */
function goneIn() {
  const calendar = shown()?.calendar;
  if (!section || !calendar) return false;
  const vw = document.documentElement.clientWidth;
  return section.getBoundingClientRect().left <= 0.5 || calendar.getBoundingClientRect().left <= vw / 2 - DOT_R;
}

/**
 * The map in view: the rings, the border and the text show together, at once; out of view, none.
 * @spec JOURNEY-LINEAGE-ARRIVE-008, JOURNEY-LINEAGE-ARRIVE-009
 */
function setLit(on: boolean) {
  lit = on;
  if (!stage || !section) return;
  section.dataset.reveal = on ? 'done' : 'waiting';
  if (on) stage.dataset.inView = '';
  else {
    delete stage.dataset.inView;
    placeRings(0, 0);
  }
}

/**
 * The gathering point in a drawing's units: a dot resting there stands the layout's set distance
 * clear of the last circle, whatever the drawing's scale; the drawing's point is kept on it.
 * @spec JOURNEY-LINEAGE-MAP-013
 */
function gatherX(d: Drawing) {
  const { l } = d;
  if (!d.svg) return l.gatherX;
  const scale = d.svg.getBoundingClientRect().width / l.box.w;
  if (!scale) return l.gatherX;
  const x = l.nodeX(NODES - 1) + R + (DOT_R + l.dotClear) / scale;
  d.gather?.setAttribute('cx', `${x}`);
  return x;
}

/** Place every ring, in both drawings: `g` of the way from its node to the gathering point, at scale `s`. */
function placeRings(g: number, s: number) {
  for (const d of drawings) {
    const { l, rings } = d;
    const to = gatherX(d);
    rings.forEach((ring, k) => {
      const dx = (to - l.nodeX(LIT[k])) * g;
      // Shrinking to the dot's size as it goes.
      const shrink = 1 - g * (1 - 7 / l.ringR);
      ring.style.transform = `translate(${dx}px, 0) scale(${s * shrink})`;
      ring.style.opacity = g >= 1 ? '0' : '1';
    });
  }
}

/**
 * The dot eases out of the second bucket to the middle of the screen over the first half of the pan
 * here and holds the middle while the wire and the map slide under it, until the calendar node's
 * circle passes in front of it. It follows the pan both ways.
 * @spec JOURNEY-LINEAGE-ARRIVE-001, JOURNEY-LINEAGE-ARRIVE-003, JOURNEY-LINEAGE-ARRIVE-004, JOURNEY-LINEAGE-ARRIVE-005, JOURNEY-LINEAGE-ARRIVE-006, JOURNEY-LINEAGE-ARRIVE-010
 */
function arrive() {
  const calendar = shown()?.calendar;
  if (!section || !arrival || !bucketsOut || !calendar) return;
  const vw = document.documentElement.clientWidth;
  const vh = window.innerHeight;
  const left = section.getBoundingClientRect().left;
  const pan = clamp01(1 - left / vw);
  if (lit || pan <= 0) {
    delete arrival.dataset.shown;
    return;
  }
  const from = bucketsOut.getBoundingClientRect().left;
  const to = calendar.getBoundingClientRect().left;
  // Eased on the screen from where the dot's start stood when the pan began to the middle.
  const start = from + pan * vw;
  const x = start + smooth(Math.min(1, pan / OUT)) * (vw / 2 - start);
  arrival.dataset.shown = '';
  arrival.style.setProperty('--dot-x', `${x - left}px`);
  arrival.style.setProperty('--tail', (2 * Math.min(pan, 1 - pan)).toFixed(3));
  // Nothing of the dot, its glow or its tail shows over the second bucket or the calendar's circle.
  arrival.style.clipPath = `inset(${-vh}px ${Math.max(x - to, -vw)}px ${-vh}px ${from - x}px)`;
}

/**
 * The hand-off, following the stop's progress: the rings gather into one red dot at the gathering
 * point by GATHERED; the whole map stays and slides off with its stage.
 * @spec JOURNEY-LINEAGE-HAND-001, JOURNEY-LINEAGE-HAND-002, JOURNEY-LINEAGE-HAND-003, JOURNEY-LINEAGE-HAND-004, JOURNEY-LINEAGE-HAND-005
 */
function handOff(p: number) {
  if (!section || !stage || !lit) return;
  const g = easeInOutCubic(clamp01(p / GATHERED));
  placeRings(g, 1);
  // The dot, at the gathering point, until this stage starts leaving to the left.
  const left = section.getBoundingClientRect().left;
  const gather = shown()?.gather;
  if (!dot || !gather || p < GATHERED || left < -1) {
    if (dot) delete dot.dataset.shown;
    return;
  }
  const at = gather.getBoundingClientRect();
  dot.style.setProperty('--dot-x', `${at.left + at.width / 2 - left}px`);
  dot.dataset.shown = '';
}

/**
 * The map arrives whole with its stage, with no rings until the dot has gone in. In reduced motion
 * and without script, the markup's finished picture stays.
 * @spec JOURNEY-LINEAGE-ARRIVE-007, JOURNEY-LINEAGE-MODE-001
 */
export const scene: StopScene = {
  mount(el) {
    section = el;
    if (document.documentElement.dataset.mode !== 'full') return;
    stage = el.querySelector<HTMLElement>('.lineage-stage');
    drawings = [...el.querySelectorAll<HTMLElement>('[data-layout]')].map((d) => ({
      l: LAYOUTS[d.dataset.layout as LayoutName],
      svg: d.querySelector<SVGSVGElement>('[data-map]'),
      rings: [...d.querySelectorAll<SVGCircleElement>('[data-ring]')],
      gather: d.querySelector<SVGCircleElement>('[data-gather]'),
      calendar: d.querySelector('[data-node][data-index="0"] [data-node-circle]'),
    }));
    dot = el.querySelector<HTMLElement>('[data-gather-dot]');
    arrival = el.querySelector<HTMLElement>('[data-arrival-dot]');
    bucketsOut = document.querySelector('section[data-stop="buckets"] [data-wire="out"]');
    setLit(false);
  },
  render(p) {
    if (!section || !stage) return;
    const now = goneIn();
    if (now !== lit) setLit(now);
    arrive();
    handOff(p);
  },
};

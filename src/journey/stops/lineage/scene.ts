// Lineage stop scene: when the stage first reaches its place, the view pulls back from the wire to
// reveal the lineage map and the places holding the visitor's name light up; as the visitor moves
// on, the red rings gather into one dot at the gathering point and the map slides off with its stage.
// Design: docs/intent/journey/lineage/lineage-design.md
import type { StopScene } from '../../scene';
import { LIT, RING_R, nodeX, GATHER_X, ZOOM_IN } from './geometry';

const PULL_BACK = 1200;
/** The stop's progress at which the rings have gathered into the dot. */
const GATHERED = 0.85;
/** How far the pan into the stage has gone when the reveal starts: before the glide has slowed into place. */
const REVEAL_AT = 0.75;
const LIGHT_GAP = 250;
const POP = 300;

const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);
const easeOutBack = (t: number) => 1 + 2.2 * Math.pow(t - 1, 3) + 1.2 * Math.pow(t - 1, 2);
const clamp = (t: number) => Math.min(1, Math.max(0, t));

let section: HTMLElement | null = null;
let stage: HTMLElement | null = null;
let zoomEl: HTMLElement | null = null;
let rings: SVGCircleElement[] = [];
let dot: HTMLElement | null = null;
let gather: SVGCircleElement | null = null;
/** The reveal has started (once per page load); `revealed` once its pull-back has finished; `lit` once
 *  every ring has lit too. */
let revealing = false;
let revealed = false;
let lit = false;
let lastProgress = 0;

/**
 * Zoom the view `inward` of the way into the gathering point (0: the whole map; 1: ZOOM_IN), evenly
 * in log space. The map fades out as it grows, so the zoom reads as moving toward the wire rather
 * than as giant outlines sweeping past; and the map counts as in view only once every ring has lit
 * and while barely zoomed.
 */
function setZoom(inward: number) {
  if (!zoomEl || !stage) return;
  zoomEl.style.transform = inward <= 0 ? '' : `scale(${Math.pow(ZOOM_IN, inward)})`;
  const t = clamp((inward - 0.4) / 0.45);
  const opacity = 1 - t * t * (3 - 2 * t);
  zoomEl.style.opacity = String(opacity);
  // Fully faded, the scaled-up map is not painted at all.
  zoomEl.style.visibility = opacity <= 0 ? 'hidden' : '';
  if (lit && inward < 0.05) stage.dataset.inView = '';
  else delete stage.dataset.inView;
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

/** The pull-back, then the rings lighting one by one. Once per page load. */
// @spec JOURNEY-LINEAGE-REVEAL-002, JOURNEY-LINEAGE-REVEAL-003, JOURNEY-LINEAGE-REVEAL-004, JOURNEY-LINEAGE-REVEAL-005
function reveal() {
  if (!section || !stage || revealing) return;
  revealing = true;
  section.dataset.reveal = 'pulling';
  const t0 = performance.now();
  const step = (now: number) => {
    const t = now - t0;
    if (t < PULL_BACK) {
      // Fast at first, settling into the whole map.
      setZoom(1 - easeOut(t / PULL_BACK));
      rings.forEach((_, k) => placeRing(k, 0, 0));
      requestAnimationFrame(step);
      return;
    }
    if (!revealed) {
      revealed = true;
      section!.dataset.reveal = 'lighting';
      setZoom(0);
    }
    const u = t - PULL_BACK;
    rings.forEach((_, k) => placeRing(k, 0, easeOutBack(clamp((u - k * LIGHT_GAP) / POP))));
    if (u < (rings.length - 1) * LIGHT_GAP + POP) {
      requestAnimationFrame(step);
      return;
    }
    lit = true;
    section!.dataset.reveal = 'done';
    handOff(lastProgress);
  };
  requestAnimationFrame(step);
}

/**
 * The hand-off, following the stop's progress: the rings gather into one red dot at the gathering
 * point by GATHERED; the view stays on the whole map.
 * @spec JOURNEY-LINEAGE-HAND-001, JOURNEY-LINEAGE-HAND-002, JOURNEY-LINEAGE-HAND-003, JOURNEY-LINEAGE-HAND-004, JOURNEY-LINEAGE-HAND-005
 */
function handOff(p: number) {
  if (!section || !stage || section.dataset.reveal !== 'done') return;
  const g = easeInOut(clamp(p / GATHERED));
  rings.forEach((_, k) => placeRing(k, g, 1));
  // The view stays on the whole map: the stage carries it off to the side.
  setZoom(0);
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
 * Before the reveal, the view is zoomed into the gathering point: the stage shows only the wire.
 * In reduced motion and without script, the markup's finished picture stays.
 * @spec JOURNEY-LINEAGE-REVEAL-001, JOURNEY-LINEAGE-MODE-001
 */
export const scene: StopScene = {
  mount(el) {
    section = el;
    if (document.documentElement.dataset.mode !== 'full') return;
    stage = el.querySelector<HTMLElement>('.lineage-stage');
    zoomEl = el.querySelector<HTMLElement>('[data-zoom]');
    rings = [...el.querySelectorAll<SVGCircleElement>('[data-ring]')];
    dot = el.querySelector<HTMLElement>('[data-gather-dot]');
    gather = el.querySelector<SVGCircleElement>('[data-gather]');
    section.dataset.reveal = 'waiting';
    setZoom(1);
  },
  render(p) {
    if (!section || !stage) return;
    lastProgress = p;
    // The stage three quarters of the way in: the map is revealed, once.
    const vw = document.documentElement.clientWidth;
    if (1 - section.getBoundingClientRect().left / vw >= REVEAL_AT) reveal();
    handOff(p);
  },
};

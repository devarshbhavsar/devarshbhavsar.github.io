// The sideways camera: in full motion the journey runs left to right while the page still
// scrolls down. Every stop's section is its stage, one screen in size, with its own place on
// a sideways strip; the camera draws each stage where it would sit if the stops were stacked
// top to bottom, turned sideways (a stop may steer the view over its own stretch instead), and gives the browser a sideways scroll to make when it
// brings something into view itself (find in page, keyboard focus).
// Design: docs/intent/journey/flow/flow-design.md § The sideways camera

import { clamp01 } from '../motion';

export interface CameraStage {
  el: HTMLElement;
  /** The stop's stretch, in page scroll positions. */
  top: number;
  length: number;
  /** A stop that steers the view: how far along the strip the view is at its progress, in
   *  screens from the previous stop's screen (0) through its own (1) to the next stop's (2). */
  view?: (progress: number) => number;
}

export interface CameraOptions {
  strip: HTMLElement;
  stages: () => CameraStage[];
  /** The browser scrolled the strip to the stage at this index. `byTab` when the Tab key moved focus there. */
  reached(index: number, byTab: boolean): void;
}

export interface Camera {
  /** Draw every stage for the scroll position. */
  update(): void;
}

/** How recently a Tab press or a focus change must have happened to explain a strip scroll. */
const CAUSE_MS = 400;

// @spec JOURNEY-FLOW-CAMERA-001, JOURNEY-FLOW-CAMERA-002, JOURNEY-FLOW-CAMERA-011, JOURNEY-FLOW-CAMERA-012, JOURNEY-FLOW-CAMERA-013, JOURNEY-FLOW-CAMERA-004, JOURNEY-FLOW-CAMERA-005, JOURNEY-FLOW-CAMERA-006, JOURNEY-FLOW-CAMERA-007, JOURNEY-FLOW-CAMERA-009
export function startCamera(opts: CameraOptions): Camera {
  const { strip } = opts;
  /** The strip's scroll position as the camera left it: the place of the stage most on screen. */
  let expected = 0;
  let lastTab = -Infinity;
  let lastFocus = -Infinity;

  const width = () => strip.clientWidth;
  const height = () => window.innerHeight;

  /** Where a stage would sit if the stops were stacked: below the window's top, negative above it. */
  function stacked(s: CameraStage, y: number) {
    const max = s.top + s.length - height();
    return y < s.top ? s.top - y : y > max ? max - y : 0;
  }

  function update() {
    const stages = opts.stages();
    const w = width();
    const y = window.scrollY;
    const xs = stages.map((s) => (stacked(s, y) * w) / height());
    stages.forEach((s, i) => {
      if (!s.view) return;
      const max = s.top + s.length - height();
      if (y >= s.top && y <= max) {
        // Through its stretch the stop steers the view, and the whole strip moves as one.
        const shift = s.view(clamp01((y - s.top) / Math.max(1, max - s.top))) * w;
        stages.forEach((_, j) => (xs[j] = (j - i + 1) * w - shift));
      } else if (i > 0 && Math.abs(xs[i - 1]) <= w) {
        // Outside it, its stage keeps edge to edge with its neighbors, never on top of them.
        xs[i] = xs[i - 1] + w;
      } else if (i + 1 < stages.length && Math.abs(xs[i + 1]) <= w) {
        xs[i] = xs[i + 1] - w;
      }
    });
    // The strip rests on the place of the stage most on screen; the stages near the screen are
    // drawn where the scroll position puts them, and the rest stay in their own places.
    let k = 0;
    xs.forEach((x, i) => {
      if (Math.abs(x) < Math.abs(xs[k])) k = i;
    });
    expected = k * w;
    if (strip.scrollLeft !== expected) strip.scrollLeft = expected;
    stages.forEach((s, i) => {
      const rest = (i - k) * w;
      const near = Math.abs(xs[i]) <= w;
      // Whole pixels, so two stages meeting edge to edge leave no hairline between them.
      s.el.style.transform = near ? `translate3d(${Math.round(xs[i]) - rest}px, 0, 0)` : '';
    });
  }

  // The browser scrolls the strip itself only to bring something into view.
  strip.addEventListener('scroll', () => {
    if (Math.abs(strip.scrollLeft - expected) < 1) return;
    const now = performance.now();
    const byTab = now - lastTab < CAUSE_MS;
    const focusMoved = now - lastFocus < CAUSE_MS;
    const stages = opts.stages();
    let index: number | null = null;
    if (byTab || focusMoved) {
      const focused = document.activeElement;
      const i = stages.findIndex((s) => s.el.contains(focused));
      index = i === -1 ? null : i;
    } else {
      // Find in page: the stage now most inside the window, among those resting in their places.
      const left = strip.scrollLeft;
      let best = 0;
      stages.forEach((s, i) => {
        if (s.el.style.transform) return;
        const place = i * width();
        const overlap = Math.min(place + width(), left + width()) - Math.max(place, left);
        if (overlap > best) {
          best = overlap;
          index = i;
        }
      });
    }
    // Focus that moved any other way than by Tab moves nothing. @spec JOURNEY-FLOW-CAMERA-009
    if (index !== null && (byTab || !focusMoved)) opts.reached(index, byTab);
    update();
  }, { passive: true });

  window.addEventListener('keydown', (e) => {
    if (e.key === 'Tab') lastTab = performance.now();
  }, true);
  document.addEventListener('focusin', () => {
    lastFocus = performance.now();
  }, true);

  update();
  return { update };
}

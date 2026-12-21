// Laptop stop scene: fills the calendar copies, and drives the zoom-out from progress.
// Design: docs/intent/journey/laptop/laptop-design.md § The zoom-out
import type { StopScene } from '../../scene';
import { fillCalendar } from '../calendar/scene';

/** The zoom-out plays over this share of the stretch; the device rests after it. */
const ZOOM_END = 0.6;
const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);

let section: HTMLElement | null = null;
let object: HTMLElement | null = null;
/** At progress 0: how much bigger the device is, and how far its screen's center moves. */
let start: { scale: number; dx: number; dy: number } | null = null;
let last = 1;

/**
 * Measure the resting device: its visible screen, against the stage it sits in.
 * The stage is pinned to the top of the viewport while the stop plays, so the
 * stage's box is the visitor's screen.
 */
function measure() {
  if (!section || !object) return;
  const before = object.style.transform;
  object.style.transform = 'none';
  const screen = [...section.querySelectorAll<HTMLElement>('[data-device-screen]')].find((el) => el.offsetParent !== null);
  const stage = section.querySelector<HTMLElement>('.stage')!;
  if (!screen) return;
  const s = screen.getBoundingClientRect();
  const st = stage.getBoundingClientRect();
  const o = object.getBoundingClientRect();
  const vw = document.documentElement.clientWidth;
  const vh = window.innerHeight;
  object.style.transformOrigin = `${s.left - o.left + s.width / 2}px ${s.top - o.top + s.height / 2}px`;
  start = {
    scale: vw / s.width,
    dx: vw / 2 - (s.left - st.left + s.width / 2),
    dy: vh / 2 - (s.top - st.top + s.height / 2),
  };
  object.style.transform = before;
}

// @spec JOURNEY-LAPTOP-ZOOM-001, JOURNEY-LAPTOP-ZOOM-002, JOURNEY-LAPTOP-ZOOM-003, JOURNEY-LAPTOP-ZOOM-004
function render(progress: number) {
  last = progress;
  if (!section || !object) return;
  if (!start) measure();
  if (!start) return;
  const k = progress >= ZOOM_END ? 0 : 1 - easeOut(progress / ZOOM_END);
  section.dataset.zoom = progress >= ZOOM_END ? 'rest' : progress > 0 ? 'moving' : 'start';
  // The transform stays set even at rest (scale 1): removing it on the last frame makes Safari
  // re-render the device, which shows as a flicker just as it settles.
  object.style.transform = `translate(${start.dx * k}px, ${start.dy * k}px) scale(${1 + (start.scale - 1) * k})`;
}

export const scene: StopScene = {
  // @spec JOURNEY-LAPTOP-SCREEN-002
  mount(el, { visitor }) {
    section = el;
    object = el.querySelector<HTMLElement>('[data-main-object]');
    const date = visitor.read().journeyDate;
    for (const cal of el.querySelectorAll<HTMLElement>('[data-device-screen] [data-calendar]')) fillCalendar(cal, date);
    // The resting position changes with the screen's size and shape (a rotation swaps the device).
    window.addEventListener('resize', () => {
      start = null;
      render(last);
    });
  },
  render,
};

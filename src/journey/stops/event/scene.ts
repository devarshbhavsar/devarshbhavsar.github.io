// Event stop scene: steers the view along the wire from progress, so the red dot stays in the
// middle of the screen while the wire and the devices move past it.
// Design: docs/intent/journey/event/event-design.md § The journey of the dot
import type { StopScene } from '../../scene';

/** The view travels until here, holds still until PAUSE_END, then travels on. */
const PAUSE_START = 0.25;
const PAUSE_END = 0.5;
const easeInOut = (t: number) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);

let section: HTMLElement | null = null;
let stage: HTMLElement | null = null;
let laptop: HTMLElement | null = null;
let host: HTMLElement | null = null;

/**
 * How far along the strip the view is, in screens: the laptop stop's screen at 0, this stop's
 * through the pause, the chat stop's at 1. Each leg eases in and out.
 * @spec JOURNEY-EVENT-TRAVEL-003, JOURNEY-EVENT-TRAVEL-004, JOURNEY-EVENT-TRAVEL-005, JOURNEY-EVENT-TRAVEL-006, JOURNEY-EVENT-TRAVEL-007
 */
function view(progress: number): number {
  if (progress < PAUSE_START) return easeInOut(Math.max(0, progress) / PAUSE_START);
  if (progress <= PAUSE_END) return 1;
  return 1 + easeInOut(Math.min(1, (progress - PAUSE_END) / (1 - PAUSE_END)));
}

/** A device's box at the wire's height: a laptop's lid (its base is wider), or the whole phone. */
function sideOf(device: HTMLElement | null | undefined): DOMRect | null {
  if (!device) return null;
  const lid = [...device.querySelectorAll<HTMLElement>('.lid')].find((l) => l.offsetParent !== null);
  return (lid ?? [...device.querySelectorAll<HTMLElement>('[data-device]')].find((d) => d.offsetParent !== null) ?? device).getBoundingClientRect();
}

// @spec JOURNEY-EVENT-TRAVEL-001, JOURNEY-EVENT-TRAVEL-002, JOURNEY-EVENT-CONTROL-002, JOURNEY-EVENT-CONTROL-003, JOURNEY-EVENT-TEXT-005, JOURNEY-EVENT-MODE-001
function render(progress: number) {
  if (!section || !stage) return;
  const vw = document.documentElement.clientWidth;
  const vh = window.innerHeight;
  const full = document.documentElement.dataset.mode === 'full';
  const phase = progress <= 0 ? 'start' : progress < PAUSE_START ? 'travel' : progress <= PAUSE_END ? 'pause' : 'continue';
  section.dataset.phase = full ? phase : 'pause';
  if (!full) {
    // Reduced motion: the finished picture, the dot paused in the middle of the stage.
    stage.style.removeProperty('--dot-x');
    host?.style.removeProperty('clip-path');
    host?.removeAttribute('data-inside');
    return;
  }
  // The dot is placed in the stage's own coordinates at the middle of the screen. Through the
  // stretch the stage's left edge is (1 - view) screens from the window's; outside it the
  // dot keeps that place on its stage and moves with it.
  const stageLeft = section.getBoundingClientRect().left;
  const x = vw * (view(progress) - 0.5);
  // The tail's length follows how fast the wire moves under the dot: an ease-in-out's speed,
  // rising to the middle of each leg and falling to nothing at its ends.
  // @spec JOURNEY-EVENT-DOT-006, JOURNEY-EVENT-DOT-007, JOURNEY-EVENT-DOT-008
  let tail = 0;
  if (progress < PAUSE_START) {
    const t = progress / PAUSE_START;
    tail = 2 * Math.min(t, 1 - t);
  } else if (progress > PAUSE_END) {
    const t = (progress - PAUSE_END) / (1 - PAUSE_END);
    tail = 2 * Math.min(t, 1 - t);
  }
  stage.style.setProperty('--tail', tail.toFixed(3));
  // At progress 1 the dot is inside the chat device, and it stays out of sight past the stretch:
  // there the camera rests this stage off screen while the dot, drawn outside it, would land on screen.
  // @spec JOURNEY-EVENT-TRAVEL-008
  if (progress >= 1) host?.setAttribute('data-inside', '');
  else host?.removeAttribute('data-inside');
  stage.style.setProperty('--dot-x', `${x}px`);
  // The laptop's device is drawn in front of the dot: nothing of the dot, its glow or its tail
  // shows left of the device's right side, so the dot comes out from under it. (The clip is
  // relative to the dot's own box, at x.) The chat device is drawn in front by stacking.
  // @spec JOURNEY-EVENT-DOT-005
  const right = (sideOf(laptop?.querySelector<HTMLElement>('[data-main-object]'))?.right ?? -vw) - stageLeft;
  host?.style.setProperty('clip-path', `inset(${-vh}px ${-vw}px ${-vh}px ${right - x}px)`);
}

let last = 0;
export const scene: StopScene = {
  mount(el) {
    section = el;
    stage = el.querySelector<HTMLElement>('.event-stage');
    host = el.querySelector<HTMLElement>('[data-event-dot]');
    laptop = document.querySelector<HTMLElement>('section[data-stop="laptop"]');
    window.addEventListener('resize', () => requestAnimationFrame(() => render(last)));
  },
  render(p) {
    last = p;
    render(p);
  },
  view,
};

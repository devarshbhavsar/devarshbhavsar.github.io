// Event stop scene: moves the red dot down the wire from progress.
// Design: docs/intent/journey/event/event-design.md § The journey of the dot
import type { StopScene } from '../../scene';

/** The dot travels until here, pauses until PAUSE_END, then continues. */
const PAUSE_START = 0.4;
const PAUSE_END = 0.7;
const easeInOut = (t: number) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);

let section: HTMLElement | null = null;
let stage: HTMLElement | null = null;
let laptop: HTMLElement | null = null;
let host: HTMLElement | null = null;

/** Where the laptop stop's device's bottom edge is on screen now. Once this stop's
 *  progress passes 0 the laptop is at rest and scrolls up with the page. */
function deviceBottomOnScreen(): number {
  const device = laptop?.querySelector<HTMLElement>('[data-main-object]');
  return device ? device.getBoundingClientRect().bottom : window.innerHeight;
}

// @spec JOURNEY-EVENT-TRAVEL-001, JOURNEY-EVENT-TRAVEL-002, JOURNEY-EVENT-TRAVEL-003, JOURNEY-EVENT-TRAVEL-004, JOURNEY-EVENT-TRAVEL-005, JOURNEY-EVENT-CONTROL-002, JOURNEY-EVENT-CONTROL-003, JOURNEY-EVENT-TEXT-005, JOURNEY-EVENT-MODE-001
/** At the end of the stretch the dot is this far inside the chat device, out of sight. */
const INSIDE_DEVICE_PX = 40;

/** Where the chat stop's device's top edge is on screen; it moves up with the page as the view pans. */
function chatDeviceTopOnScreen(): number {
  const shown = [...document.querySelectorAll<HTMLElement>('section[data-stop="chat"] [data-device]')].find((d) => d.offsetParent !== null);
  return shown ? shown.getBoundingClientRect().top : window.innerHeight * 1.5;
}

/** The chat device's top edge on screen when this stop is at progress p (the page scrolls one pixel per pixel). */
function chatDeviceTopAt(p: number): number {
  if (!section) return window.innerHeight;
  const span = Math.max(1, section.offsetHeight - window.innerHeight);
  const now = -section.getBoundingClientRect().top / span;
  return chatDeviceTopOnScreen() + (now - p) * span;
}

function render(progress: number) {
  if (!section || !stage) return;
  const vh = window.innerHeight;
  const full = document.documentElement.dataset.mode === 'full';
  const phase = progress <= 0 ? 'start' : progress < PAUSE_START ? 'travel' : progress <= PAUSE_END ? 'pause' : 'continue';
  section.dataset.phase = full ? phase : 'pause';
  if (!full) {
    // Reduced motion: the finished picture, the dot paused in the middle of the stage.
    stage.style.removeProperty('--dot-y');
    stage.style.removeProperty('--wire-top');
    host?.style.removeProperty('clip-path');
    return;
  }
  // The stage is pinned to the screen, so stage coordinates are screen coordinates.
  // The device scrolls up with the page as the view follows the dot.
  const bottomOnScreen = deviceBottomOnScreen();
  let y: number;
  // The tail's length follows the dot's speed: it grows out as the dot speeds up and
  // shrinks to nothing as it slows, so it never appears or vanishes all at once.
  // @spec JOURNEY-EVENT-DOT-006, JOURNEY-EVENT-DOT-007
  let tail = 0;
  if (progress < PAUSE_START) {
    const t = progress / PAUSE_START;
    const e = easeInOut(t);
    y = (1 - e) * bottomOnScreen + e * (vh / 2);
    tail = 2 * Math.min(t, 1 - t); // an ease-in-out's speed: rising to its middle, then falling
  } else if (progress <= PAUSE_END) {
    y = vh / 2;
  } else {
    // The view pans on and the chat device rises into view; the dot travels down the wire to
    // meet it and slows into it, ending inside the device, behind its top edge.
    // @spec JOURNEY-EVENT-TRAVEL-005, JOURNEY-EVENT-DOT-008
    // Measured from the device, which rises with the page: the dot closes in on it steadily and
    // goes in only at the end, rather than the rising device swallowing it early.
    const t = (progress - PAUSE_END) / (1 - PAUSE_END);
    const e = easeInOut(t);
    const deviceTop = chatDeviceTopOnScreen();
    const startGap = vh / 2 - chatDeviceTopAt(PAUSE_END);
    y = deviceTop + startGap + e * (INSIDE_DEVICE_PX - startGap);
    tail = 2 * Math.min(t, 1 - t);
  }
  stage.style.setProperty('--tail', tail.toFixed(3));
  // The wire's top end overlaps the device's bottom outline by a few pixels, so they join.
  const wireTop = Math.max(0, bottomOnScreen - 3);
  stage.style.setProperty('--dot-y', `${y}px`);
  stage.style.setProperty('--wire-top', `${wireTop}px`);
  // Nothing of the dot, its glow or its tail is drawn above the top of the wire, so the dot
  // emerges from under the device. (The clip is relative to the dot's own box, at y.)
  // @spec JOURNEY-EVENT-DOT-005
  host?.style.setProperty('clip-path', `inset(${wireTop - y}px -100vw -100vh -100vw)`);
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
};

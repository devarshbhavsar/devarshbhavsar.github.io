// Machine stop scene: the red dot rides in from the lineage stop's gathering point during the pan;
// when the stage first reaches its place, the lamps blink and the beam masks the name in the window.
// Design: docs/intent/journey/machine/machine-design.md
import type { StopScene } from '../../scene';
import type { VisitorData } from '../../visitor/visitor';

const LAMP_GAP = 120;
const LAMP_ON = 200;
const NAME_AT = 450;
const BEAM_AT = 700;
const BEAM = 1600;

const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

let section: HTMLElement | null = null;
let dot: HTMLElement | null = null;
let intake: SVGElement | null = null;
let lineage: HTMLElement | null = null;
let windowEl: HTMLElement | null = null;
let beam: HTMLElement | null = null;
let lamps: SVGCircleElement[] = [];
let started = false;

/** Show the visitor's data, and again whenever it changes. @spec JOURNEY-VISITOR-API-004 */
function show(data: VisitorData) {
  if (!section) return;
  for (const s of section.querySelectorAll<HTMLElement>('[data-visitor="name"]')) s.textContent = data.name;
  for (const s of section.querySelectorAll<HTMLElement>('[data-visitor="masked-name"]')) s.textContent = data.maskedName;
  windowEl?.style.setProperty('--len', String([...data.name].length));
}

/** The scan: lamps, the name, then the beam masking it. Once per page load. */
// @spec JOURNEY-MACHINE-SCAN-001, JOURNEY-MACHINE-SCAN-003, JOURNEY-MACHINE-SCAN-004, JOURNEY-MACHINE-SCAN-005, JOURNEY-MACHINE-SCAN-006
function scan() {
  if (!section || started) return;
  started = true;
  section.dataset.scan = 'lamps';
  const t0 = performance.now();
  const step = (now: number) => {
    const t = now - t0;
    lamps.forEach((l, i) => {
      const on = t >= i * LAMP_GAP && t < i * LAMP_GAP + LAMP_ON;
      if (on) l.dataset.on = 'accent';
      else delete l.dataset.on;
    });
    // Until the name shows, the window stays empty.
    if (t < NAME_AT) windowEl?.style.setProperty('--beam', '0%');
    if (t >= NAME_AT) {
      section!.dataset.scan = 'scanning';
      const u = Math.min(1, Math.max(0, (t - BEAM_AT) / BEAM));
      if (t >= BEAM_AT) beam?.setAttribute('data-moving', '');
      windowEl?.style.setProperty('--beam', `${(easeInOut(u) * 100).toFixed(2)}%`);
      if (u >= 1) {
        beam?.removeAttribute('data-moving');
        section!.dataset.scan = 'done';
        lamps[0].dataset.on = 'ink';
        return;
      }
    }
    requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

/** How far into the pan the dot has eased out to the middle of the screen; smooth at both ends. */
const OUT = 0.5;
const smooth = (t: number) => t * t * (3 - 2 * t);
/** The red dot's core radius, in pixels. */
const DOT_R = 14;

/**
 * The red dot eases from the lineage stop's gathering point to the middle of the screen over the
 * first half of the pan, then holds the middle while the wire slides under it, until the machine
 * arrives and takes it in at the intake. The ride follows the scroll both ways; the scan plays the first time.
 * @spec JOURNEY-MACHINE-ARRIVE-001, JOURNEY-MACHINE-ARRIVE-002, JOURNEY-MACHINE-ARRIVE-003, JOURNEY-MACHINE-ARRIVE-004
 */
function ride() {
  if (!section || !dot || !intake) return;
  const vw = document.documentElement.clientWidth;
  const vh = window.innerHeight;
  const left = section.getBoundingClientRect().left;
  const pan = Math.min(1, Math.max(0, 1 - left / vw));
  if (Math.abs(left) < 1) scan();
  const gather = lineage?.querySelector<SVGElement>('[data-gather]')?.getBoundingClientRect();
  if (!gather || pan <= 0 || pan >= 1) {
    delete dot.dataset.shown;
    return;
  }
  const from = gather.left + gather.width / 2;
  const to = intake.getBoundingClientRect().left;
  // Eased on the screen from where the dot's start stood when the pan began to the middle.
  const start = from + pan * vw;
  const x = start + smooth(Math.min(1, pan / OUT)) * (vw / 2 - start);
  dot.dataset.shown = '';
  dot.style.setProperty('--dot-x', `${x - left}px`);
  dot.style.setProperty('--tail', (2 * Math.min(pan, 1 - pan)).toFixed(3));
  // Nothing of the dot, its glow or its tail shows over the machine.
  dot.style.clipPath = `inset(${-vh}px ${x - to}px ${-vh}px ${-vw}px)`;
  // The dot wholly inside the intake: the machine has taken the data in.
  if (to <= x - DOT_R) {
    delete dot.dataset.shown;
    scan();
  }
}

/**
 * In full motion the window waits empty for the scan; otherwise the markup's finished picture,
 * the masked name, stays.
 * @spec JOURNEY-MACHINE-SCAN-002, JOURNEY-MACHINE-MODE-001
 */
export const scene: StopScene = {
  mount(el, ctx) {
    section = el;
    windowEl = el.querySelector<HTMLElement>('[data-window]');
    show(ctx.visitor.read());
    ctx.visitor.watch(show);
    if (document.documentElement.dataset.mode !== 'full') return;
    dot = el.querySelector<HTMLElement>('[data-arrival-dot]');
    intake = el.querySelector<SVGElement>('[data-intake]');
    lineage = document.querySelector<HTMLElement>('section[data-stop="lineage"]');
    beam = el.querySelector<HTMLElement>('[data-beam]');
    lamps = [...el.querySelectorAll<SVGCircleElement>('[data-lamp]')];
    el.dataset.scan = 'waiting';
  },
  render() {
    ride();
  },
};

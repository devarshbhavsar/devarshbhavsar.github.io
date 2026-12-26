// Airport stop scene: the red dot rides in from the machine and goes into the pass, which then prints
// field by field, its barcode is scanned and the lounge stamp lands; as the visitor moves on, the dot
// rides out of the pass on to the contact stop's model.
// Design: docs/intent/journey/airport/airport-design.md
import type { StopScene } from '../../scene';
import type { VisitorData } from '../../visitor/visitor';
import { route, deviceTimeZone } from './airports';

const CHAR_MS = 35;
const SCAN_MS = 500;
const STAMP_MS = 300;
const MONTHS = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];

let section: HTMLElement | null = null;
let values: HTMLElement[] = [];
let stamp: SVGElement | null = null;
let issued = false;
let arrival: HTMLElement | null = null;
let departure: HTMLElement | null = null;
let pass: HTMLElement | null = null;
let outlet: Element | null = null;
let contact: HTMLElement | null = null;
let input: Element | null = null;
/** How far into a pan the dot has eased out to the middle of the screen; smooth at both ends. */
const OUT = 0.5;
const DOT_R = 14;
const smooth = (t: number) => t * t * (3 - 2 * t);
const clamp = (t: number) => Math.min(1, Math.max(0, t));

/**
 * Draw `dot` for a pan `pan` of the way from `from` (where the wire leaves the stop it comes out of,
 * on screen now) toward the middle of the screen, hidden left of `from` and right of `to`; `left` is
 * the dot's own stage's left edge. Returns where the dot stands.
 */
function place(dot: HTMLElement, pan: number, from: number, to: number, left: number) {
  const vw = document.documentElement.clientWidth;
  const vh = window.innerHeight;
  const start = from + pan * vw;
  const x = start + smooth(Math.min(1, pan / OUT)) * (vw / 2 - start);
  dot.dataset.shown = '';
  dot.style.setProperty('--dot-x', `${x - left}px`);
  dot.style.setProperty('--tail', (2 * Math.min(pan, 1 - pan)).toFixed(3));
  dot.style.clipPath = `inset(${-vh}px ${Math.max(x - to, -vw)}px ${-vh}px ${from - x}px)`;
  return x;
}

/**
 * The dot eases out of the machine's outlet to the middle of the screen over the first half of the
 * pan, holds the middle while the wire slides under it, and goes in behind the pass, which then
 * prints the first time; the ride follows the scroll both ways.
 * @spec JOURNEY-AIRPORT-ARRIVE-001, JOURNEY-AIRPORT-ARRIVE-002, JOURNEY-AIRPORT-ARRIVE-003, JOURNEY-AIRPORT-ARRIVE-004
 */
function arrive() {
  if (!section || !arrival || !pass || !outlet) return;
  const vw = document.documentElement.clientWidth;
  const left = section.getBoundingClientRect().left;
  const pan = clamp(1 - left / vw);
  // The stage in its place: the pass is issued, whether or not the ride was seen.
  if (Math.abs(left) < 1) issue();
  const to = pass.getBoundingClientRect().left;
  // The pass past the middle: the dot is behind it, and the pass is issued.
  if (pan > 0 && to <= vw / 2 - DOT_R) issue();
  if (pan <= 0 || pan >= 1 || to <= vw / 2 - DOT_R) {
    delete arrival.dataset.shown;
    return;
  }
  const x = place(arrival, pan, outlet.getBoundingClientRect().right, to, left);
  // The dot wholly behind the pass: the pass is issued.
  if (to <= x - DOT_R) {
    delete arrival.dataset.shown;
    issue();
  }
}

/**
 * Once the pass is issued, as the view pans on to the contact stop the dot comes out of the pass's
 * right side, eases to the middle of the screen, holds it, and goes in behind the model's middle
 * input node; it follows the pan both ways.
 * @spec JOURNEY-AIRPORT-LEAVE-001, JOURNEY-AIRPORT-LEAVE-002, JOURNEY-AIRPORT-LEAVE-003, JOURNEY-AIRPORT-LEAVE-004
 */
function leave() {
  if (!section || !departure || !pass || !contact || !input) return;
  const vw = document.documentElement.clientWidth;
  const pan = clamp(1 - contact.getBoundingClientRect().left / vw);
  const to = input.getBoundingClientRect().left;
  if (!issued || pan <= 0 || pan >= 1 || to <= vw / 2 - DOT_R) {
    delete departure.dataset.shown;
    return;
  }
  place(departure, pan, pass.getBoundingClientRect().right, to, section.getBoundingClientRect().left);
}

/** The journey date as `25 DEC`. @spec JOURNEY-AIRPORT-PASS-004 */
export function passDate(journeyDate: string): string {
  const [, m, d] = journeyDate.split('-').map(Number);
  return `${d} ${MONTHS[m - 1]}`;
}

/** Show the visitor's data, and again whenever it changes. @spec JOURNEY-VISITOR-API-004 */
function show(data: VisitorData) {
  if (!section) return;
  for (const s of section.querySelectorAll<HTMLElement>('[data-visitor="masked-name"]')) s.textContent = data.maskedName;
  for (const s of section.querySelectorAll<HTMLElement>('[data-journey-date]')) s.textContent = passDate(data.journeyDate);
}

/**
 * From the visitor's airport, as their device's time zone tells; the markup's values (from the
 * content file) are the route's fallbacks.
 * @spec JOURNEY-AIRPORT-ROUTE-001, JOURNEY-AIRPORT-ROUTE-002, JOURNEY-AIRPORT-ROUTE-003, JOURNEY-AIRPORT-ROUTE-004
 */
function showRoute() {
  const from = section?.querySelector<HTMLElement>('[data-field="from"]');
  const to = section?.querySelector<HTMLElement>('[data-field="to"]');
  if (!from || !to) return;
  const r = route(deviceTimeZone(), from.dataset.fallback ?? from.textContent ?? '', to.dataset.fallback ?? to.textContent ?? '');
  from.textContent = r.from;
  to.textContent = r.to;
}

/** Print each value a character at a time, the passenger first; scan the barcode; land the stamp. */
// @spec JOURNEY-AIRPORT-PRINT-002, JOURNEY-AIRPORT-PRINT-003, JOURNEY-AIRPORT-PRINT-004
function issue() {
  if (!section || issued) return;
  issued = true;
  section.dataset.print = 'printing';
  const lengths = values.map((v) => [...(v.textContent ?? '')].length);
  const starts: number[] = [];
  lengths.reduce((at, n, i) => ((starts[i] = at), at + n * CHAR_MS), 0);
  const printed = starts[starts.length - 1] + lengths[lengths.length - 1] * CHAR_MS;
  const t0 = performance.now();
  const step = (now: number) => {
    const t = now - t0;
    if (t < printed) {
      values.forEach((v, i) => v.style.setProperty('--typed', String(Math.max(0, Math.floor((t - starts[i]) / CHAR_MS)))));
    } else if (t < printed + SCAN_MS) {
      section!.dataset.print = 'scanning';
      section!.style.setProperty('--scan', `${(((t - printed) / SCAN_MS) * 100).toFixed(1)}%`);
    } else {
      section!.dataset.print = 'stamped';
      const u = Math.min(1, (t - printed - SCAN_MS) / STAMP_MS);
      // In at 1.4 times its size, a slight squash under it, then its size.
      const s = u < 0.7 ? 1.4 - 0.45 * (u / 0.7) : 0.95 + 0.05 * ((u - 0.7) / 0.3);
      stamp?.style.setProperty('--stamp-s', s.toFixed(3));
      if (u >= 1) {
        section!.dataset.print = 'done';
        stamp?.style.removeProperty('--stamp-s');
        return;
      }
    }
    requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

/**
 * In full motion the pass waits blank until the stage first reaches its place; otherwise the
 * markup's finished picture stays.
 * @spec JOURNEY-AIRPORT-PRINT-001, JOURNEY-AIRPORT-MODE-001
 */
export const scene: StopScene = {
  mount(el, ctx) {
    section = el;
    showRoute();
    show(ctx.visitor.read());
    ctx.visitor.watch(show);
    if (document.documentElement.dataset.mode !== 'full') return;
    values = [...el.querySelectorAll<HTMLElement>('[data-print]')];
    stamp = el.querySelector<SVGElement>('[data-stamp]');
    el.dataset.print = 'waiting';
    arrival = el.querySelector<HTMLElement>('[data-arrival-dot]');
    departure = el.querySelector<HTMLElement>('[data-departure-dot]');
    pass = el.querySelector<HTMLElement>('[data-pass]');
    outlet = document.querySelector('section[data-stop="machine"] [data-outlet]');
    contact = document.querySelector<HTMLElement>('section[data-stop="contact"]');
    // The model's middle input node, where the wire goes in.
    const inputs = contact?.querySelectorAll('[data-layer][data-kind="input"] [data-neuron]');
    input = inputs ? inputs[Math.floor(inputs.length / 2)] ?? null : null;
  },
  render() {
    arrive();
    leave();
  },
};

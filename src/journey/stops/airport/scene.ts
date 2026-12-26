// Airport stop scene: when the stage first reaches its place, the pass prints field by field, the
// barcode is scanned and the lounge stamp lands.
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
  },
  render() {
    // The pan settling into place: the pass is issued, once.
    if (section && 1 - section.getBoundingClientRect().left / document.documentElement.clientWidth >= 0.9) issue();
  },
};

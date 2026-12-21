// Calendar stop scene: fills in the visitor's month and wires "learn more".
// Design: docs/intent/journey/calendar/calendar-design.md
import type { StopScene } from '../../scene';
import content from '../../../content/stops.json';
import { monthGrid, withNeighborWeeks } from './month-grid';

/** Weeks added above and below the month: enough to fill a tall phone screen. */
const NEIGHBOR_WEEKS = 3;

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const iso = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

/**
 * Turn the built, date-less calendar into the month of `journeyDate` (YYYY-MM-DD).
 * Exported so the laptop stop can fill its copy of the calendar the same way.
 * @spec JOURNEY-CALENDAR-VIEW-001, JOURNEY-CALENDAR-VIEW-002, JOURNEY-CALENDAR-VIEW-004, JOURNEY-CALENDAR-VIEW-006, JOURNEY-CALENDAR-VIEW-007, JOURNEY-CALENDAR-TODAY-001, JOURNEY-CALENDAR-LOOK-004
 */
export function fillCalendar(root: HTMLElement, journeyDate: string) {
  const [y, m, d] = journeyDate.split('-').map(Number);
  const today = new Date(y, m - 1, d);
  const days = withNeighborWeeks(monthGrid(today), NEIGHBOR_WEEKS);

  root.querySelector('[data-calendar-heading]')!.textContent = content.stops.calendar.heading.replace('{month}', MONTHS[today.getMonth()]);

  const grid = root.querySelector<HTMLElement>('[data-calendar-grid]')!;
  const todayBox = grid.querySelector<HTMLElement>('[data-today]')!;
  const template = grid.querySelector<HTMLElement>('[data-day]:not([data-today])')!;
  const boxes = days.map((day) => {
    const box = day.today ? todayBox : (template.cloneNode(true) as HTMLElement);
    box.dataset.date = iso(day.date);
    box.classList.toggle('in-month', day.inMonth);
    const number = day.today ? box.querySelector('[data-today-circle]')! : box.querySelector('[data-date-number]')!;
    number.textContent = String(day.date.getDate());
    return box;
  });
  grid.replaceChildren(...boxes);

  const icon = root.querySelector('[data-app-icon]');
  if (icon) icon.textContent = String(today.getDate());
  fillMiniMonth(root, today);

  const index = days.findIndex((day) => day.today);
  root.style.setProperty('--col', String(index % 7));
  root.style.setProperty('--row', String(Math.floor(index / 7)));
}

/**
 * The sidebar's small month view: the month's own weeks, today circled.
 * @spec JOURNEY-CALENDAR-SIDE-003
 */
function fillMiniMonth(root: HTMLElement, today: Date) {
  const mini = root.querySelector<HTMLElement>('[data-mini-month]');
  if (!mini) return;
  mini.querySelector('[data-mini-heading]')!.textContent = `${MONTHS[today.getMonth()]} ${today.getFullYear()}`;
  const cells: HTMLElement[] = ['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((n) => {
    const el = document.createElement('span');
    el.className = 'day-name';
    el.textContent = n;
    return el;
  });
  for (const day of monthGrid(today)) {
    const el = document.createElement('span');
    el.dataset.miniDay = iso(day.date);
    if (!day.inMonth) el.className = 'outside';
    if (day.today) el.dataset.miniToday = '';
    el.textContent = String(day.date.getDate());
    cells.push(el);
  }
  mini.querySelector('[data-mini-grid]')!.replaceChildren(...cells);
  mini.hidden = false;
}

export const scene: StopScene = {
  mount(section, { visitor, complete }) {
    fillCalendar(section.querySelector<HTMLElement>('[data-calendar]')!, visitor.read().journeyDate);
    // @spec JOURNEY-CALENDAR-LEARN-003
    section.querySelector('[data-learn-more]')!.addEventListener('click', (e) => {
      e.preventDefault();
      visitor.start();
      complete();
    });
  },
  play() {
    return Promise.resolve();
  },
};

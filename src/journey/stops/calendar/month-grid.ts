// Which days fill a month view: whole Sunday-first weeks covering the month,
// with neighboring months' days at the start and end.
// Design: calendar-design.md § What the screen shows
// @spec JOURNEY-CALENDAR-VIEW-001

export interface GridDay {
  date: Date;
  /** The day belongs to the month being shown, not a neighboring month. */
  inMonth: boolean;
  /** The day is the date the grid was built for. */
  today: boolean;
}

export function monthGrid(today: Date): GridDay[] {
  const year = today.getFullYear();
  const month = today.getMonth();
  const first = new Date(year, month, 1);
  const last = new Date(year, month + 1, 0);
  const start = new Date(year, month, 1 - first.getDay());
  const end = new Date(year, month, last.getDate() + (6 - last.getDay()));
  const days: GridDay[] = [];
  for (let d = new Date(start); d <= end; d = new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1)) {
    days.push({
      date: d,
      inMonth: d.getMonth() === month,
      today: d.getFullYear() === year && d.getMonth() === month && d.getDate() === today.getDate(),
    });
  }
  return days;
}

/**
 * The month's weeks with `weeks` more weeks of the neighboring months before and
 * after, so the grid reaches the screen's edges whatever week today is in.
 * @spec JOURNEY-CALENDAR-VIEW-006
 */
export function withNeighborWeeks(days: GridDay[], weeks: number): GridDay[] {
  const first = days[0].date;
  const last = days[days.length - 1].date;
  const extra = (from: Date, offset: number): GridDay => ({
    date: new Date(from.getFullYear(), from.getMonth(), from.getDate() + offset),
    inMonth: false,
    today: false,
  });
  const before = Array.from({ length: weeks * 7 }, (_, i) => extra(first, i - weeks * 7));
  const after = Array.from({ length: weeks * 7 }, (_, i) => extra(last, i + 1));
  return [...before, ...days, ...after];
}

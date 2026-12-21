import { describe, it, expect } from 'vitest';
import { monthGrid } from '../../../src/journey/stops/calendar/month-grid';

const iso = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

describe('month grid', () => {
  // @spec JOURNEY-CALENDAR-VIEW-001
  it('lays out the journey date’s month in Sunday-first weeks, filled with neighboring months’ days', () => {
    // December 2026 starts on a Tuesday and ends on a Thursday.
    const grid = monthGrid(new Date(2026, 11, 20));
    expect(grid.length % 7).toBe(0);
    expect(grid[0].date.getDay()).toBe(0);
    expect(iso(grid[0].date)).toBe('2026-11-29');
    expect(iso(grid[grid.length - 1].date)).toBe('2027-01-02');
    expect(grid.length).toBe(35);
    for (let i = 1; i < grid.length; i++) {
      expect(grid[i].date.getTime() - grid[i - 1].date.getTime(), `day ${i}`).toBeGreaterThan(0);
      expect(grid[i].date.getDate(), `day ${i} follows`).toBe(new Date(grid[i - 1].date.getFullYear(), grid[i - 1].date.getMonth(), grid[i - 1].date.getDate() + 1).getDate());
    }
    expect(grid.filter((d) => d.inMonth).length).toBe(31);
    expect(grid.filter((d) => d.today).map((d) => iso(d.date))).toEqual(['2026-12-20']);
  });

  // @spec JOURNEY-CALENDAR-VIEW-001
  it('uses six weeks when the month needs them, and no extra week when it does not', () => {
    // May 2027 starts on a Saturday: 31 days need six rows.
    expect(monthGrid(new Date(2027, 4, 31)).length).toBe(42);
    // February 2026 starts on a Sunday and has 28 days: exactly four rows.
    const feb = monthGrid(new Date(2026, 1, 1));
    expect(feb.length).toBe(28);
    expect(iso(feb[0].date)).toBe('2026-02-01');
  });
});

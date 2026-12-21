import { describe, it, expect } from 'vitest';
import { nextCatch, WheelGestures } from '../../../src/journey/flow/catch';
import { scrollStyle } from '../../../src/journey/stops';
import recording from './fixtures/mac-trackpad-swipes.json';
import reversals from './fixtures/mac-trackpad-reversals.json';

const points = [0, 480, 1680, 2400];

describe('the next catch point', () => {
  // @spec JOURNEY-FLOW-CATCH-001, JOURNEY-FLOW-CATCH-003
  it('scrolling down, is the first catch point beyond where the gesture is', () => {
    expect(nextCatch(points, 480, 1)).toBe(1680); // on a catch point: the next one
    expect(nextCatch(points, 479.5, 1)).toBe(1680); // within a pixel counts as on it
    expect(nextCatch(points, 900, 1)).toBe(1680); // between two: the next one along
    expect(nextCatch(points, 2400, 1)).toBeNull(); // past the last: nothing to catch
  });

  // @spec JOURNEY-FLOW-CATCH-004
  it('scrolling up, is the first catch point above where the gesture is', () => {
    expect(nextCatch(points, 1680, -1)).toBe(480);
    expect(nextCatch(points, 900, -1)).toBe(480);
    expect(nextCatch(points, 0, -1)).toBeNull();
  });
});

describe('wheel gestures', () => {
  const run = (steps: Array<[number, number]>) => {
    const g = new WheelGestures();
    return steps.map(([dy, t]) => g.feed(dy, t));
  };

  it('the first wheel event starts a gesture, and steady input continues it', () => {
    expect(run([[40, 0], [40, 16], [40, 32], [40, 48]])).toEqual([true, false, false, false]);
  });

  // @spec JOURNEY-FLOW-CATCH-010
  it('a gap of 80 milliseconds or more starts a new gesture; a shorter one does not', () => {
    expect(run([[40, 0], [30, 79], [20, 159], [10, 239]])).toEqual([true, false, true, true]);
  });

  // @spec JOURNEY-FLOW-CATCH-010
  it('a recorded Mac trackpad session reads as exactly its five swipes', () => {
    // Three single swipes with their momentum, then two quick swipes, the second landing
    // while the first was still coasting.
    const rows = (recording as Array<[number, number, number] | ['pause']>).filter(
      (r): r is [number, number, number] => typeof r[0] === 'number',
    );
    const g = new WheelGestures();
    const starts = rows.filter(([t, dy]) => g.feed(dy, t)).map(([t]) => t);
    expect(starts).toEqual([0, 4042, 7037, 12792, 13203]);
  });

  // @spec JOURNEY-FLOW-CATCH-010
  it('a recorded run of quick down-up-down-up swipes reads as its four swipes', () => {
    // Each swipe reverses the one before while its coast is still running, after gaps of
    // only 36 to 49 milliseconds.
    const rows = (reversals as Array<[number, number, number] | ['pause']>).filter(
      (r): r is [number, number, number] => typeof r[0] === 'number',
    );
    const g = new WheelGestures();
    const starts = rows.filter(([t, dy]) => g.feed(dy, t)).map(([t]) => t);
    expect(starts).toEqual([0, 445, 1117, 1592]);
  });

  // @spec JOURNEY-FLOW-CATCH-010
  it('wheel input reversing direction starts a new gesture, however soon', () => {
    expect(run([[40, 0], [30, 16], [-5, 30], [-20, 46], [10, 60]])).toEqual([true, false, true, false, true]);
  });
});

describe('the scroll style setting', () => {
  // @spec JOURNEY-FLOW-CATCH-011
  it('is one setting, Step or Scrub', () => {
    expect(['step', 'scrub']).toContain(scrollStyle);
  });

  // @spec JOURNEY-FLOW-CATCH-012
  it('ships as Step', () => {
    expect(scrollStyle).toBe('step');
  });
});

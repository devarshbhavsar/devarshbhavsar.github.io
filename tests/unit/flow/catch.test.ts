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

  /**
   * Replays a recording the way the Step style handles it: each gesture glides once its input
   * reaches 12 pixels, the glide lasts 1.2 seconds, and after that the gesture watches for a
   * fresh swipe. Returns when each glide started.
   */
  const stepReplay = (rec: unknown) => {
    const rows = (rec as Array<[number, number, number] | ['pause']>).filter(
      (r): r is [number, number, number] => typeof r[0] === 'number',
    );
    const g = new WheelGestures();
    const glides: number[] = [];
    let input = 0;
    let stepped = false;
    let glideEnds = -Infinity;
    for (const [t, dy] of rows) {
      if (g.feed(dy, t, stepped && t >= glideEnds)) {
        input = 0;
        stepped = false;
      }
      input += Math.abs(dy);
      if (!stepped && input >= 12) {
        stepped = true;
        glides.push(t);
        glideEnds = t + 1200;
      }
    }
    return glides;
  };

  // @spec JOURNEY-FLOW-CATCH-021
  it('in the Step style, each recorded swipe glides exactly once, coasts included', () => {
    expect(stepReplay(recording).length).toBe(5);
    expect(stepReplay(reversals).length).toBe(4);
  });

  // @spec JOURNEY-FLOW-CATCH-021
  it('once the glide has finished, a jump in strength starts a new gesture', () => {
    const g = new WheelGestures();
    const feed = (dy: number, t: number, afterGlide: boolean) => g.feed(dy, t, afterGlide);
    // A coast still running after the glide: weakening, or wavering by a pixel, is the same gesture.
    expect([feed(40, 0, false), feed(10, 16, true), feed(8, 32, true), feed(9, 48, true), feed(6, 64, true)]).toEqual([true, false, false, false, false]);
    // A fresh swipe merging into the coast: twice as strong and at least 4 pixels.
    expect(feed(14, 80, true)).toBe(true);
  });

  // @spec JOURNEY-FLOW-CATCH-021
  it('before the glide has finished, a jump in strength is the same gesture', () => {
    const g = new WheelGestures();
    expect([g.feed(3, 0, false), g.feed(20, 8, false), g.feed(3, 16, false), g.feed(13, 24, false)]).toEqual([true, false, false, false]);
  });

  // @spec JOURNEY-FLOW-CATCH-021
  it('a jump under 4 pixels is jitter in the coast’s tail', () => {
    const g = new WheelGestures();
    expect([g.feed(2, 0, true), g.feed(1, 16, true), g.feed(3, 32, true)]).toEqual([true, false, false]);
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

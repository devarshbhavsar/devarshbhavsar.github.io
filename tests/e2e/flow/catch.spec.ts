import { test, expect, type Page } from '@playwright/test';
import {
  openJourney, completeCalendar, passBothGates, scrollY, settle, stopTop, stopMaxScroll,
  gestureScroll, expectNear, useScrollStyle, wheelGesture, type StopId,
} from '../helpers';

/** Where a stop catches a scroll gesture (flow-design.md § Catch points). */
const CATCH_AT: Partial<Record<StopId, number>> = { laptop: 0.6, event: 0.375 };
async function catchY(page: Page, id: StopId) {
  const top = await stopTop(page, id);
  const max = await stopMaxScroll(page, id);
  return top + (CATCH_AT[id] ?? 0) * (max - top);
}

const wheel = wheelGesture;
const flick = (total: number, step = 200) => Array.from({ length: Math.ceil(Math.abs(total) / step) }, () => Math.sign(total) * step);
/** Long enough for a gesture to have ended. */
const pause = (page: Page) => page.waitForTimeout(350);

async function atLaptop(page: Page) {
  await openJourney(page);
  await completeCalendar(page);
  await expectNear(await scrollY(page), await catchY(page, 'laptop'), 2, 'starts on the laptop catch point');
}
async function goTo(page: Page, y: number) {
  await page.evaluate((to) => window.scrollTo(0, to), Math.ceil(y));
  await settle(page);
}

test.describe('catch points in the Scrub style', () => {
  test.beforeEach(async ({ page }) => useScrollStyle(page, 'scrub'));

  // @spec JOURNEY-FLOW-CATCH-001
  test('one wheel gesture stops on the next stop’s catch point', async ({ page }) => {
    await atLaptop(page);
    await wheel(page, flick(5000));
    await settle(page);
    await expectNear(await scrollY(page), await catchY(page, 'event'), 2, 'caught at the event stop');
  });

  // @spec JOURNEY-FLOW-CATCH-001
  test('one touch swipe stops on the next stop’s catch point', async ({ browser }) => {
    const context = await browser.newContext({ hasTouch: true, isMobile: true, viewport: { width: 390, height: 844 } });
    const page = await context.newPage();
    await useScrollStyle(page, 'scrub');
    await atLaptop(page);
    await gestureScroll(page, 5000, 'touch');
    await settle(page);
    await expectNear(await scrollY(page), await catchY(page, 'event'), 2, 'caught at the event stop');
    await context.close();
  });

  // @spec JOURNEY-FLOW-CATCH-001
  test('one key press stops on the next stop’s catch point', async ({ page }) => {
    await atLaptop(page);
    await page.keyboard.press('End');
    await settle(page);
    await expectNear(await scrollY(page), await catchY(page, 'event'), 2, 'End caught at the event stop');
  });

  // @spec JOURNEY-FLOW-CATCH-002
  test('the rest of a caught wheel gesture moves nothing', async ({ page }) => {
    await atLaptop(page);
    // Keeps going well past the catch point, with no pause long enough to end the gesture.
    await wheel(page, flick(9000, 150), 30);
    await settle(page);
    await expectNear(await scrollY(page), await catchY(page, 'event'), 2, 'still on the event catch point');
  });

  // @spec JOURNEY-FLOW-CATCH-002
  test('a held key’s repeats stop on the catch point', async ({ page }) => {
    await atLaptop(page);
    await goTo(page, (await catchY(page, 'event')) - 120);
    await page.keyboard.down('ArrowDown');
    for (let i = 0; i < 40; i++) await page.keyboard.down('ArrowDown'); // repeats while held
    await page.keyboard.up('ArrowDown');
    await settle(page);
    await expectNear(await scrollY(page), await catchY(page, 'event'), 2, 'held key caught at the event stop');
  });

  // @spec JOURNEY-FLOW-CATCH-003
  test('a new gesture continues past the catch point, as far as the next one', async ({ page }) => {
    await passBothGates(page);
    await goTo(page, await catchY(page, 'event'));
    await wheel(page, flick(6000));
    await settle(page);
    await expectNear(await scrollY(page), await catchY(page, 'chat'), 2, 'first gesture: the chat stop');
    await pause(page);
    await wheel(page, flick(6000));
    await settle(page);
    await expectNear(await scrollY(page), await catchY(page, 'buckets'), 2, 'second gesture: the buckets stop');
    await pause(page);
    await page.keyboard.press('PageDown');
    await settle(page);
    expect(await scrollY(page), 'a new key press moves on').toBeGreaterThan((await catchY(page, 'buckets')) + 2);
  });

  // @spec JOURNEY-FLOW-CATCH-004
  test('scrolling up stops on the previous stop’s catch point', async ({ page }) => {
    await passBothGates(page);
    await goTo(page, await catchY(page, 'chat'));
    await wheel(page, flick(-6000));
    await settle(page);
    await expectNear(await scrollY(page), await catchY(page, 'event'), 2, 'caught at the event stop');
    await pause(page);
    await wheel(page, flick(-6000));
    await settle(page);
    await expectNear(await scrollY(page), await catchY(page, 'laptop'), 2, 'then at the laptop stop');
  });

  // @spec JOURNEY-FLOW-CATCH-005
  test('between two catch points the scroll moves freely', async ({ page }) => {
    await atLaptop(page);
    const from = await scrollY(page);
    await wheel(page, [150]);
    await settle(page);
    await expectNear(await scrollY(page), from + 150, 3, 'moved by the gesture, not snapped');
    await pause(page);
    await wheel(page, [-60]);
    await settle(page);
    await expectNear(await scrollY(page), from + 90, 3, 'and back');
  });

  // @spec JOURNEY-FLOW-CATCH-006
  test.fixme('dragging the scrollbar moves past catch points (manual check)', async () => {});

  // @spec JOURNEY-FLOW-CATCH-007
  test('flow’s glide after a gate is not caught', async ({ page }) => {
    // From the calendar the glide passes the laptop stop's start on its way to the device settling.
    await openJourney(page);
    await completeCalendar(page);
    await expectNear(await scrollY(page), await catchY(page, 'laptop'), 2, 'the glide reached where the laptop settles');
  });

  // @spec JOURNEY-FLOW-CATCH-008
  test('in reduced motion, a scroll gesture is not caught', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await openJourney(page);
    await completeCalendar(page);
    await wheel(page, flick(5000));
    await settle(page);
    expect(await scrollY(page), 'went past the event stop').toBeGreaterThan((await stopMaxScroll(page, 'event')) + 2);
  });

  // @spec JOURNEY-FLOW-CATCH-009
  test.fixme('find in page moves past catch points (manual check)', async () => {});

  // @spec JOURNEY-FLOW-CATCH-010
  test('a swipe landing during the coast, after a short gap, continues past the catch point', async ({ page }) => {
    await atLaptop(page);
    // A swipe and its coast; the event catch point stops it partway.
    await wheel(page, [400, 380, 350, 300, 250, 200, 150, 100, 60, 40, 25]);
    await expectNear(await scrollY(page), await catchY(page, 'event'), 2, 'caught at the event stop');
    // The finger lands again: the coast stops, and the new swipe starts about 0.1 s later.
    await page.waitForTimeout(110);
    await wheel(page, [60, 200, 300, 300]);
    await settle(page);
    expect(await scrollY(page), 'the new swipe moved on').toBeGreaterThan((await catchY(page, 'event')) + 50);
  });

  // @spec JOURNEY-FLOW-CATCH-010
  test('a swipe with its uneven start and long coast stays one gesture', async ({ page }) => {
    await atLaptop(page);
    await wheel(page, [3, 20, 3, 13, 5, 400, 380, 350, 300, 250, 200, 150, 100, 60, 40, 25, 15, 20, 14, 10, 6, 3, 2, 2, 1]);
    await settle(page);
    await expectNear(await scrollY(page), await catchY(page, 'event'), 2, 'still on the event catch point');
  });

  // @spec JOURNEY-FLOW-CATCH-010
  test.fixme('on a Mac trackpad, one swipe moves one stop and a quick second swipe moves one more (manual check)', async () => {});
});

/** When the scroll position last changed, and where it ended, after an action. */
async function timeGlide(page: Page, act: () => Promise<void>) {
  await page.evaluate(() => {
    const w = window as any;
    w.__moves = [];
    addEventListener('scroll', () => w.__moves.push(performance.now()), { passive: true });
  });
  const startedAt = await page.evaluate(() => performance.now());
  await act();
  await page.waitForTimeout(2200);
  const moves: number[] = await page.evaluate(() => (window as any).__moves);
  return (moves.at(-1)! - startedAt) / 1000;
}

test.describe('the Step style', () => {
  // @spec JOURNEY-FLOW-CATCH-013
  test('one swipe glides to the next stop’s catch point, starting at once', async ({ page }) => {
    await atLaptop(page);
    const from = await scrollY(page);
    await wheel(page, [6, 8]);
    await page.waitForTimeout(100);
    expect(await scrollY(page), 'moving within 0.1 s of passing 12 pixels').toBeGreaterThan(from + 2);
    await settle(page);
    await expectNear(await scrollY(page), await catchY(page, 'event'), 2, 'glided to the event stop');
  });

  // @spec JOURNEY-FLOW-CATCH-013
  test('one touch swipe glides to the next stop’s catch point', async ({ browser }) => {
    const context = await browser.newContext({ hasTouch: true, isMobile: true, viewport: { width: 390, height: 844 } });
    const page = await context.newPage();
    await atLaptop(page);
    await gestureScroll(page, 300, 'touch');
    await settle(page);
    await expectNear(await scrollY(page), await catchY(page, 'event'), 2, 'glided to the event stop');
    await context.close();
  });

  // @spec JOURNEY-FLOW-CATCH-013
  test('one key press glides to the next stop’s catch point, and back', async ({ page }) => {
    await atLaptop(page);
    await page.keyboard.press('ArrowDown');
    await settle(page);
    await expectNear(await scrollY(page), await catchY(page, 'event'), 2, 'ArrowDown: the event stop');
    await page.keyboard.press('PageUp');
    await settle(page);
    await expectNear(await scrollY(page), await catchY(page, 'laptop'), 2, 'PageUp: the laptop stop');
  });

  // @spec JOURNEY-FLOW-CATCH-013, JOURNEY-FLOW-CATCH-015
  test('input under 12 pixels moves nothing', async ({ page }) => {
    await atLaptop(page);
    const from = await scrollY(page);
    await wheel(page, [5, 5]);
    await settle(page);
    expect(await scrollY(page), 'not moved').toBe(from);
  });

  // @spec JOURNEY-FLOW-CATCH-014, JOURNEY-FLOW-CATCH-015
  test('a long flick moves exactly one stop', async ({ page }) => {
    await atLaptop(page);
    await wheel(page, flick(6000, 150), 30);
    await settle(page);
    await expectNear(await scrollY(page), await catchY(page, 'event'), 2, 'one stop: the event stop');
  });

  // @spec JOURNEY-FLOW-CATCH-016
  test('a Step glide takes 1.0 to 1.4 seconds', async ({ page }) => {
    await atLaptop(page);
    const took = await timeGlide(page, () => wheel(page, [60]));
    expect(took).toBeGreaterThanOrEqual(1.0);
    expect(took).toBeLessThanOrEqual(1.4);
  });

  // @spec JOURNEY-FLOW-CATCH-020
  test('a Step glide is fastest at its start and slows into the stop', async ({ page }) => {
    await atLaptop(page);
    const from = await scrollY(page);
    const to = await catchY(page, 'event');
    await page.evaluate(() => {
      const w = window as any;
      w.__samples = [];
      const tick = () => { w.__samples.push([performance.now(), scrollY]); if (w.__samples.length < 120) requestAnimationFrame(tick); };
      requestAnimationFrame(tick);
    });
    await wheel(page, [30]);
    await settle(page);
    const samples: Array<[number, number]> = await page.evaluate(() => (window as any).__samples);
    const moving = samples.filter(([, y]) => y > from + 1 && y < to - 1);
    const third = Math.floor(moving.length / 3);
    const speed = (a: [number, number], b: [number, number]) => (b[1] - a[1]) / (b[0] - a[0]);
    const early = speed(moving[0], moving[third]);
    const late = speed(moving[2 * third], moving.at(-1)!);
    expect(early, 'the first third covers ground faster than the last').toBeGreaterThan(late * 2);
    const firstHalf = moving.filter(([, y]) => y < (from + to) / 2).length;
    expect(firstHalf, 'the first half of the distance takes less of the time').toBeLessThan(moving.length / 2);
  });

  // @spec JOURNEY-FLOW-CATCH-017
  test('a second swipe during a glide goes on one more stop', async ({ page }) => {
    await passBothGates(page);
    await goTo(page, await catchY(page, 'laptop'));
    await wheel(page, [60]);
    await pause(page);
    await wheel(page, [60]);
    await settle(page);
    await expectNear(await scrollY(page), await catchY(page, 'chat'), 2, 'two swipes: the chat stop');
  });

  // @spec JOURNEY-FLOW-CATCH-017
  test('a swipe during the glide after "learn more" goes on one more stop', async ({ page }) => {
    await openJourney(page);
    await page.locator('section[data-stop="calendar"] [data-learn-more]').click();
    await page.waitForTimeout(300);
    await wheel(page, [60]);
    await settle(page);
    await expectNear(await scrollY(page), await catchY(page, 'event'), 2, 'past the laptop to the event stop');
  });

  // @spec JOURNEY-FLOW-CATCH-021
  test('a swipe started while the last one is still coasting does not push back the next swipe', async ({ page }) => {
    await passBothGates(page);
    await goTo(page, await catchY(page, 'laptop'));
    // One swipe, then a second one merging into its coast with no gap: the second is swallowed
    // while the first glide runs.
    const coast = [60, 50, 40, 32, 26, 21, 17, 14, 11, 9, 8, 7, 6, 5, 5, 4, 4, 3];
    const early = [8, 20, 40, 36, 30, 25, 21, 17, 14, 12, 10, 9, 8, 7, 6, 6, 5, 5, 4, 4, 4, 3, 3, 3];
    await wheel(page, [...coast, ...coast, ...coast, ...early, ...coast.slice(8)], 16);
    // By now the first glide has finished but the merged swipe is still coasting. A fresh swipe counts.
    await wheel(page, [6, 20, 40, 36, 30], 16);
    await settle(page);
    await expectNear(await scrollY(page), await catchY(page, 'chat'), 2, 'the fresh swipe moved one more stop');
  });

  // @spec JOURNEY-FLOW-CATCH-018
  test('a swipe the other way during a glide turns it around', async ({ page }) => {
    await atLaptop(page);
    await wheel(page, [60]);
    await pause(page);
    await wheel(page, [-60]);
    await settle(page);
    await expectNear(await scrollY(page), await catchY(page, 'laptop'), 2, 'back at the laptop stop');
  });

  // @spec JOURNEY-FLOW-CATCH-019
  test('a Step glide stops at an uncompleted gate', async ({ page }) => {
    await atLaptop(page);
    await goTo(page, await catchY(page, 'event'));
    await wheel(page, [60]);
    await settle(page);
    await expectNear(await scrollY(page), await catchY(page, 'chat'), 2, 'the chat stop');
    await pause(page);
    await wheel(page, [60]);
    await settle(page);
    await expectNear(await scrollY(page), await catchY(page, 'chat'), 2, 'held at the chat gate');
  });
});

test.describe('sideways gestures', () => {
  /** A touch swipe sideways: a negative distance drags the finger left. */
  async function touchSideways(page: Page, distance: number) {
    const client = await page.context().newCDPSession(page);
    const v = page.viewportSize()!;
    await client.send('Input.synthesizeScrollGesture', {
      x: Math.round(v.width / 2), y: Math.round(v.height / 2), xDistance: distance, yDistance: 0, gestureSourceType: 'touch', speed: 3000,
    });
    await client.detach();
  }

  // @spec JOURNEY-FLOW-CATCH-022
  test('a swipe right moves forward one stop and a swipe left moves back', async ({ page }) => {
    await atLaptop(page);
    await wheel(page, [6, 8, 20, 10].map((dx) => ({ dx, dy: 0 })));
    await settle(page);
    await expectNear(await scrollY(page), await catchY(page, 'event'), 2, 'right: the event stop');
    await pause(page);
    await wheel(page, [-6, -8, -20, -10].map((dx) => ({ dx, dy: 0 })));
    await settle(page);
    await expectNear(await scrollY(page), await catchY(page, 'laptop'), 2, 'left: back to the laptop stop');
  });

  // @spec JOURNEY-FLOW-CATCH-023
  test('a diagonal swipe counts once along its main direction, even when some steps lean the other way', async ({ page }) => {
    await atLaptop(page);
    // Mostly down (forward), drifting left (back): later steps lean left more than down.
    await wheel(page, [{ dx: -2, dy: 8 }, { dx: -3, dy: 9 }, { dx: -12, dy: 8 }, { dx: -14, dy: 6 }, { dx: -10, dy: 5 }, { dx: -8, dy: 3 }]);
    await settle(page);
    await expectNear(await scrollY(page), await catchY(page, 'event'), 2, 'one stop forward, no turn back');
  });

  // @spec JOURNEY-FLOW-CATCH-024
  test('on touch, dragging left moves forward and dragging right moves back', async ({ browser }) => {
    const context = await browser.newContext({ hasTouch: true, isMobile: true, viewport: { width: 390, height: 844 } });
    const page = await context.newPage();
    await atLaptop(page);
    await touchSideways(page, -250);
    await settle(page);
    await expectNear(await scrollY(page), await catchY(page, 'event'), 2, 'drag left: the event stop');
    await touchSideways(page, 250);
    await settle(page);
    await expectNear(await scrollY(page), await catchY(page, 'laptop'), 2, 'drag right: back to the laptop stop');
    await context.close();
  });

  // @spec JOURNEY-FLOW-CATCH-025
  test('the Right arrow moves forward and the Left arrow moves back', async ({ page }) => {
    await atLaptop(page);
    await page.keyboard.press('ArrowRight');
    await settle(page);
    await expectNear(await scrollY(page), await catchY(page, 'event'), 2, 'Right: the event stop');
    await page.keyboard.press('ArrowLeft');
    await settle(page);
    await expectNear(await scrollY(page), await catchY(page, 'laptop'), 2, 'Left: back to the laptop stop');
  });

  // @spec JOURNEY-FLOW-CATCH-026
  test('a sideways swipe cannot take the browser back a page', async ({ page }) => {
    await atLaptop(page);
    // The browser's swipe to go back is a sideways overscroll; flow turns it off on the page.
    const behaviors = await page.evaluate(() => [document.documentElement, document.body].map((el) => getComputedStyle(el).overscrollBehaviorX));
    expect(behaviors).toEqual(['none', 'none']);
    // And a sideways wheel gesture is the journey's own: its default action is cancelled.
    const prevented = await page.evaluate(() => {
      const e = new WheelEvent('wheel', { deltaX: -40, deltaY: 0, bubbles: true, cancelable: true });
      document.querySelector('main')!.dispatchEvent(e);
      return e.defaultPrevented;
    });
    expect(prevented).toBe(true);
  });
});


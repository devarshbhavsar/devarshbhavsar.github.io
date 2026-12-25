import { test, expect, type Page } from '@playwright/test';
import { openJourney, completeCalendar, passBothGates, scrollY, settle, stop, stopTop, stopMaxScroll, expectNear, sampleScroll, STOPS, type StopId } from '../helpers';

/*
 * The sideways camera (flow-design.md § The sideways camera). In full motion each stop's
 * section is its stage, held at the window's top and moved sideways; [data-strip] holds them.
 */

/** Where a stop catches a scroll gesture (flow-design.md § Catch points). */
const CATCH_AT: Partial<Record<StopId, number>> = { laptop: 0.6, event: 0.375 };
async function catchY(page: Page, id: StopId) {
  const top = await stopTop(page, id);
  const max = await stopMaxScroll(page, id);
  return Math.ceil(top + (CATCH_AT[id] ?? 0) * (max - top));
}
/** Each stop's stretch as the stops declare it: scrubbed stops' scroll lengths, in screens. */
const LENGTH: Record<StopId, number> = { calendar: 1, laptop: 2, event: 3, chat: 1, buckets: 2, lineage: 2, machine: 2, airport: 2, contact: 1 };
/** Stops whose stretch begins on the previous stop's screen. */
const ON_PREVIOUS: StopId[] = ['laptop', 'event', 'chat'];

async function goTo(page: Page, y: number) {
  await page.evaluate((to) => window.scrollTo(0, to), Math.ceil(y));
  await settle(page, 200);
}
const viewport = (page: Page) => page.evaluate(() => ({ w: document.documentElement.clientWidth, h: innerHeight }));
const stage = (page: Page, id: StopId) =>
  stop(page, id).evaluate((el) => { const r = el.getBoundingClientRect(); return { x: r.x, y: r.y, width: r.width, height: r.height }; });

/** Where a stage would sit if the stops were stacked: below the window's top (negative above). */
async function stackedOffset(page: Page, id: StopId) {
  const v = await viewport(page);
  const top = await stopTop(page, id);
  const max = await stopMaxScroll(page, id);
  const y = await scrollY(page);
  // Held at the top of the window through its own stretch; otherwise it scrolls with the page.
  return y < top ? top - y : y > max ? max - y : 0;
}

/** The scroll positions to check at: across the laptop's zoom-out, the event stop and the pan into the chat. */
async function samplePoints(page: Page) {
  const pts: number[] = [];
  for (const id of ['laptop', 'event'] as StopId[]) {
    const top = await stopTop(page, id);
    const max = await stopMaxScroll(page, id);
    for (const p of [0.1, 0.35, 0.6, 0.8, 0.95]) pts.push(top + p * (max - top));
  }
  pts.push(await stopTop(page, 'chat'));
  return pts;
}

test.describe('the sideways camera', () => {
  // @spec JOURNEY-FLOW-CAMERA-011
  test('while a stop steers the view, the stages move as one strip, edge to edge', async ({ page }) => {
    for (const size of [{ width: 1280, height: 800 }, { width: 390, height: 844 }]) {
      await page.setViewportSize(size);
      await openJourney(page);
      await completeCalendar(page);
      await expect(stop(page, 'event')).toHaveAttribute('data-steers-view', '');
      const v = await viewport(page);
      const top = await stopTop(page, 'event');
      const max = await stopMaxScroll(page, 'event');
      let pairs = 0;
      for (const p of [0.05, 0.12, 0.2, 0.3, 0.45, 0.55, 0.7, 0.85, 0.95]) {
        await goTo(page, top + p * (max - top));
        const ids: StopId[] = ['calendar', 'laptop', 'event', 'chat', 'buckets'];
        const xs = await Promise.all(ids.map(async (id) => (await stage(page, id)).x));
        for (let i = 1; i < ids.length; i++) {
          // Only stages on screen or partly on screen: one further off rests in its own place on
          // the strip, a whole screen from the strip's resting place (JOURNEY-FLOW-CAMERA-005).
          if (Math.abs(xs[i - 1]) >= v.w - 1 || Math.abs(xs[i]) >= v.w - 1) continue;
          pairs++;
          await expectNear(xs[i], xs[i - 1] + v.w, 2, `${ids[i]} one screen right of ${ids[i - 1]} at ${p} (${size.width})`);
        }
      }
      // Through the pause only the event stop's stage is on screen; on the legs, two are.
      expect(pairs, `stages side by side on the legs (${size.width})`).toBeGreaterThan(4);
    }
  });

  // @spec JOURNEY-FLOW-CAMERA-012
  test('a steered stretch starts and ends where the stacked rule places every stage', async ({ page }) => {
    for (const size of [{ width: 1280, height: 800 }, { width: 390, height: 844 }]) {
      await page.setViewportSize(size);
      await openJourney(page);
      await completeCalendar(page);
      const v = await viewport(page);
      for (const y of [await stopTop(page, 'event'), await stopMaxScroll(page, 'event')]) {
        await goTo(page, y);
        // The event stop's own stage keeps to its neighbors instead (JOURNEY-FLOW-CAMERA-013).
        for (const id of ['laptop', 'chat'] as StopId[]) {
          const expected = ((await stackedOffset(page, id)) * v.w) / v.h;
          if (Math.abs(expected) > v.w) continue;
          await expectNear((await stage(page, id)).x, expected, 2, `${id} at ${Math.round(y)} (${size.width})`);
        }
      }
    }
  });

  // @spec JOURNEY-FLOW-CAMERA-013
  test('a steering stop’s stage sits edge to edge with its neighbors, never on top of them', async ({ page }) => {
    for (const size of [{ width: 1280, height: 800 }, { width: 390, height: 844 }]) {
      await page.setViewportSize(size);
      await openJourney(page);
      await completeCalendar(page);
      const v = await viewport(page);
      const ys: number[] = [];
      for (const id of ['laptop', 'event'] as StopId[]) {
        const top = await stopTop(page, id);
        const max = await stopMaxScroll(page, id);
        for (const p of [0.2, 0.5, 0.8, 1]) ys.push(top + p * (max - top));
      }
      const chatTop = await stopTop(page, 'chat');
      ys.push(chatTop + 0.3 * v.h, chatTop + 0.7 * v.h);
      for (const y of ys) {
        await goTo(page, y);
        const [laptop, event, chat] = await Promise.all((['laptop', 'event', 'chat'] as StopId[]).map(async (id) => (await stage(page, id)).x));
        // Neighbors on screen or partly on screen; one further off rests in its own place.
        if (Math.abs(laptop) < v.w - 1) await expectNear(event, laptop + v.w, 2, `right of the laptop at ${Math.round(y)} (${size.width})`);
        if (Math.abs(chat) < v.w - 1) await expectNear(event, chat - v.w, 2, `left of the chat at ${Math.round(y)} (${size.width})`);
      }
    }
  });

  // @spec JOURNEY-FLOW-CAMERA-001
  test('every stage is held at the top of the window', async ({ page }) => {
    await openJourney(page);
    await completeCalendar(page);
    for (const y of await samplePoints(page)) {
      await goTo(page, y);
      for (const id of STOPS) await expectNear((await stage(page, id)).y, 0, 1, `${id} at ${Math.round(y)}`);
    }
  });

  // @spec JOURNEY-FLOW-CAMERA-002
  test('each stage sits sideways where it would sit if stacked, one screen width per screen height', async ({ page }) => {
    for (const size of [{ width: 1280, height: 800 }, { width: 390, height: 844 }]) {
      await page.setViewportSize(size);
      await openJourney(page);
      await completeCalendar(page);
      const v = await viewport(page);
      const evTop = await stopTop(page, 'event');
      const evMax = await stopMaxScroll(page, 'event');
      for (const y of await samplePoints(page)) {
        // Inside the event stop's stretch it steers the view instead (JOURNEY-FLOW-CAMERA-011).
        if (y > evTop + 1 && y < evMax - 1) continue;
        await goTo(page, y);
        // The event stop steers the view, so its stage keeps to its neighbors (JOURNEY-FLOW-CAMERA-013).
        for (const id of ['laptop', 'chat', 'buckets'] as StopId[]) {
          const expected = ((await stackedOffset(page, id)) * v.w) / v.h;
          // Stages further off rest in their own places on the strip (JOURNEY-FLOW-CAMERA-005).
          if (Math.abs(expected) > v.w) continue;
          await expectNear((await stage(page, id)).x, expected, 2, `${id} at ${Math.round(y)} (${size.width})`);
        }
      }
    }
  });

  // @spec JOURNEY-FLOW-CAMERA-002
  test('neighboring stages meet edge to edge while one slides in', async ({ page }) => {
    await passBothGates(page);
    await goTo(page, (await stopTop(page, 'buckets')) - 300);
    const a = await stage(page, 'chat');
    const b = await stage(page, 'buckets');
    await expectNear(b.x, a.x + a.width, 1, 'the next stage starts where the last one ends');
  });

  // @spec JOURNEY-FLOW-CAMERA-003
  test('the page scrolls exactly as far as the stops stacked top to bottom', async ({ page }) => {
    await openJourney(page);
    const v = await viewport(page);
    const stacked = STOPS.reduce((sum, id) => sum + LENGTH[id] * v.h - (ON_PREVIOUS.includes(id) ? v.h : 0), 0);
    await expectNear(await page.evaluate(() => document.documentElement.scrollHeight), stacked, 2, 'page height');
    let top = 0;
    for (const id of STOPS) {
      if (ON_PREVIOUS.includes(id)) top -= v.h;
      await expectNear(await stopTop(page, id), top, 2, `${id} starts where stacking puts it`);
      top += LENGTH[id] * v.h;
    }
  });

  // @spec JOURNEY-FLOW-CAMERA-004
  test('the visitor cannot scroll the strip directly', async ({ page }) => {
    await openJourney(page);
    await completeCalendar(page);
    const strip = page.locator('[data-strip]');
    const s = await strip.evaluate((el: HTMLElement) => {
      const c = getComputedStyle(el);
      return { overflowX: c.overflowX, scrollbar: el.offsetHeight - el.clientHeight, touch: c.touchAction };
    });
    expect(s.overflowX, 'no sideways scrolling of its own').toBe('hidden');
    expect(s.scrollbar, 'no scrollbar').toBe(0);
    // A sideways gesture moves the journey (by the page's scroll position), never the strip on its own.
    await page.keyboard.press('ArrowRight');
    await settle(page);
    const v = await viewport(page);
    const expected = ((await stackedOffset(page, 'event')) * v.w) / v.h;
    await expectNear((await stage(page, 'event')).x, expected, 2, 'stages still where the scroll position puts them');
  });

  // @spec JOURNEY-FLOW-CAMERA-005, JOURNEY-FLOW-CAMERA-006
  test('find in page reaching text on another stop jumps there, with the text on screen', async ({ page }) => {
    await openJourney(page);
    await completeCalendar(page);
    const from = await scrollY(page);
    const target = await catchY(page, 'chat');
    // Find in page scrolls whatever holds the found text into view, as scrollIntoView does.
    await page.evaluate(() => document.querySelector('#chat [data-chat-title]')!.scrollIntoView());
    const samples = await sampleScroll(page, 400);
    await settle(page);
    await expectNear(await scrollY(page), target, 2, 'at the chat stop’s catch point');
    expect(samples.filter((y) => y > from + 20 && y < target - 20).length, 'a jump, not a glide').toBeLessThanOrEqual(1);
    const t = (await page.locator('#chat [data-chat-title]').boundingBox())!;
    const v = await viewport(page);
    expect(t.x >= 0 && t.x + t.width <= v.w && t.y >= 0 && t.y + t.height <= v.h, 'the found text is on screen').toBe(true);
  });

  // @spec JOURNEY-FLOW-CAMERA-006, JOURNEY-FLOW-GATE-018
  test('find in page past the unanswered chat jumps on, and that gate stops holding the visitor', async ({ page }) => {
    await openJourney(page);
    await completeCalendar(page);
    await page.evaluate(() => document.querySelector('#lineage [data-floating-text]')!.scrollIntoView());
    await settle(page);
    await expectNear(await scrollY(page), await catchY(page, 'lineage'), 2, 'at the lineage stop');
    // Back to the chat stop, then on again: the chat no longer holds the visitor.
    await page.keyboard.press('ArrowLeft');
    await settle(page);
    await page.keyboard.press('ArrowLeft');
    await settle(page);
    await expectNear(await scrollY(page), await catchY(page, 'chat'), 2, 'back at the chat stop');
    // Arriving puts focus in the name field, where arrow keys move the cursor; leave it first.
    await page.locator('#chat [data-chat-name]').blur();
    await page.keyboard.press('ArrowRight');
    await settle(page);
    expect(await scrollY(page), 'free to scroll on past the chat').toBeGreaterThan(await catchY(page, 'chat'));
  });

  // @spec JOURNEY-FLOW-CAMERA-007
  test('tabbing to a control off screen glides to its stop', async ({ page }) => {
    await openJourney(page);
    await completeCalendar(page);
    await stop(page, 'laptop').locator('[data-popup-control]').focus();
    const from = await scrollY(page);
    await page.keyboard.press('Tab');
    const samples = await sampleScroll(page, 600);
    await settle(page);
    const focusedStop = await page.evaluate(() => document.activeElement?.closest('section')?.id);
    expect(focusedStop, 'focus moved on to a later stop').not.toBe('laptop');
    await expectNear(await scrollY(page), await catchY(page, focusedStop as StopId), 2, 'at the focused stop’s catch point');
    expect(samples.some((y) => y > from + 20 && y < (samples.at(-1) ?? from) - 20), 'a glide').toBe(true);
    const r = await page.evaluate(() => { const b = document.activeElement!.getBoundingClientRect(); return { x: b.x, y: b.y, w: b.width, h: b.height }; });
    const v = await viewport(page);
    expect(r.x >= 0 && r.x + r.w <= v.w && r.y >= 0 && r.y + r.h <= v.h, 'the focused control is on screen').toBe(true);
  });

  // @spec JOURNEY-FLOW-CAMERA-009
  test('focus that moves other than by Tab moves nothing', async ({ page }) => {
    await openJourney(page);
    await completeCalendar(page);
    const from = await scrollY(page);
    await page.locator('#chat [data-chat-name]').focus();
    await page.waitForTimeout(600);
    expect(await scrollY(page)).toBe(from);
  });

  // @spec JOURNEY-FLOW-CAMERA-008
  test('in reduced motion the stops stack top to bottom as an ordinary page', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await openJourney(page);
    let last = -Infinity;
    for (const id of STOPS) {
      const r = await stop(page, id).evaluate((el) => {
        const b = el.getBoundingClientRect();
        return { top: b.top + window.scrollY, x: b.x, transform: getComputedStyle(el).transform };
      });
      expect(r.top, `${id} below the stop before`).toBeGreaterThan(last);
      expect(r.x, `${id} not moved sideways`).toBe(0);
      expect(r.transform, `${id} not turned`).toBe('none');
      last = r.top;
    }
  });
});

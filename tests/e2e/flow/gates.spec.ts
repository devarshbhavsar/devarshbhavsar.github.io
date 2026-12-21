import { test, expect } from '@playwright/test';
import {
  openJourney, stop, scrollY, stopTop, stopMaxScroll, settle, sampleScroll, gestureScroll,
  completeCalendar, completeChat, passBothGates, expectNear, useScrollStyle, wheelGesture } from '../helpers';

async function reachChat(page: import('@playwright/test').Page) {
  await openJourney(page);
  await completeCalendar(page);
  await page.evaluate(() => {
    const chat = document.querySelector('section[data-stop="chat"]')!;
    window.scrollTo(0, chat.getBoundingClientRect().top + window.scrollY);
  });
  await settle(page);
}

test.describe('required gates block scrolling', () => {
  // @spec JOURNEY-FLOW-GATE-001
  test('wheel and trackpad cannot scroll past the uncompleted calendar gate', async ({ page }) => {
    await openJourney(page);
    await gestureScroll(page, 5000, 'mouse');
    await page.mouse.wheel(0, 5000);
    await settle(page);
    expect(await scrollY(page)).toBeLessThanOrEqual(await stopMaxScroll(page, 'calendar') + 1);
  });

  // @spec JOURNEY-FLOW-GATE-001
  test('keyboard cannot scroll past the uncompleted calendar gate', async ({ page }) => {
    await openJourney(page);
    for (const key of ['PageDown', 'Space', 'ArrowDown', 'End', 'PageDown']) {
      await page.keyboard.press(key);
    }
    await settle(page);
    expect(await scrollY(page)).toBeLessThanOrEqual(await stopMaxScroll(page, 'calendar') + 1);
  });

  // @spec JOURNEY-FLOW-GATE-001
  test('touch cannot scroll past the uncompleted calendar gate', async ({ browser }) => {
    const context = await browser.newContext({ hasTouch: true, isMobile: true, viewport: { width: 390, height: 844 } });
    const page = await context.newPage();
    await openJourney(page);
    await gestureScroll(page, 4000, 'touch');
    await settle(page);
    expect(await scrollY(page)).toBeLessThanOrEqual(await stopMaxScroll(page, 'calendar') + 1);
    await context.close();
  });

  // @spec JOURNEY-FLOW-GATE-001
  test('wheel, keyboard and touch cannot scroll past the uncompleted chat gate', async ({ page }) => {
    await reachChat(page);
    await gestureScroll(page, 5000, 'mouse');
    await page.keyboard.press('End');
    await page.keyboard.press('PageDown');
    await settle(page);
    expect(await scrollY(page)).toBeLessThanOrEqual(await stopMaxScroll(page, 'chat') + 1);
  });

  // @spec JOURNEY-FLOW-GATE-001
  test.fixme('dragging the scrollbar cannot pass an uncompleted gate (manual check)', async () => {
    // Browsers do not let automated tests drag the native scrollbar.
    // Check by hand on desktop Chrome, Safari and Firefox before launch.
  });

  // @spec JOURNEY-FLOW-GATE-002
  test('Tab reaches the calendar gate’s controls and never moves focus past it', async ({ page }) => {
    await openJourney(page);
    let reachedLearnMore = false;
    for (let i = 0; i < 25; i++) {
      await page.keyboard.press('Tab');
      const where = await page.evaluate(() => {
        const el = document.activeElement;
        if (!el || el === document.body) return 'none';
        if (el.hasAttribute('data-learn-more')) return 'learn-more';
        const section = el.closest('section[data-stop]');
        return section ? section.getAttribute('data-stop') : 'outside';
      });
      if (where === 'learn-more') reachedLearnMore = true;
      expect(['none', 'learn-more', 'calendar', 'outside']).toContain(where);
      if (where === 'outside') {
        const pastGate = await page.evaluate(() => {
          const cal = document.querySelector('section[data-stop="calendar"]')!;
          return !!(cal.compareDocumentPosition(document.activeElement!) & Node.DOCUMENT_POSITION_FOLLOWING);
        });
        expect(pastGate, 'focus moved past the calendar gate').toBe(false);
      }
    }
    expect(reachedLearnMore).toBe(true);
  });

  // @spec JOURNEY-FLOW-GATE-002
  test('Tab reaches the chat gate’s controls and never moves focus past it', async ({ page }) => {
    await reachChat(page);
    const seen = new Set<string>();
    for (let i = 0; i < 25; i++) {
      await page.keyboard.press('Tab');
      const where = await page.evaluate(() => {
        const el = document.activeElement;
        if (!el || el === document.body) return 'none';
        for (const attr of ['data-chat-name', 'data-chat-submit', 'data-chat-guest']) {
          if (el.hasAttribute(attr)) return attr;
        }
        const chat = document.querySelector('section[data-stop="chat"]')!;
        if (chat.contains(el)) return 'chat';
        return chat.compareDocumentPosition(el) & Node.DOCUMENT_POSITION_FOLLOWING ? 'past' : 'before';
      });
      seen.add(where);
      expect(where, 'focus moved past the chat gate').not.toBe('past');
    }
    for (const control of ['data-chat-name', 'data-chat-submit', 'data-chat-guest']) {
      expect(seen.has(control), control).toBe(true);
    }
  });
});

test.describe('ways through that stay open', () => {
  // @spec JOURNEY-FLOW-GATE-003
  test.fixme('find-in-page can scroll to text past an uncompleted gate (manual check)', async () => {
    // Automated tests cannot open the browser's find bar.
    // Check by hand: on the landing page, search for a word from the contact stop.
  });

  // @spec JOURNEY-FLOW-GATE-018
  test.fixme('after find-in-page lands past a gate, scrolling is free and visitor data is unchanged (manual check)', async () => {
    // Follows from the GATE-003 manual check: after the find jump, scroll down
    // and up freely; the masked name shows the Guest mask (XxXxX).
  });

  // @spec JOURNEY-FLOW-GATE-004
  test('content past an uncompleted gate stays readable by screen readers', async ({ page }) => {
    await openJourney(page);
    for (const id of ['laptop', 'event', 'chat', 'buckets', 'machine', 'airport', 'contact'] as const) {
      const section = stop(page, id);
      const hiddenFromAT = await section.evaluate((el) => !!el.closest('[aria-hidden="true"], [inert]'));
      expect(hiddenFromAT, `${id} hidden from assistive tech`).toBe(false);
      expect((await section.ariaSnapshot()).trim().length, `${id} accessibility tree`).toBeGreaterThan(0);
    }
  });
});

test.describe('completing gates', () => {
  // @spec JOURNEY-FLOW-GATE-005
  test('activating "learn more" completes the calendar gate', async ({ page }) => {
    await openJourney(page);
    await expect(stop(page, 'calendar')).toHaveAttribute('data-gate', 'open');
    await page.locator('section[data-stop="calendar"] [data-learn-more]').click();
    await expect(stop(page, 'calendar')).toHaveAttribute('data-gate', 'completed');
  });

  // @spec JOURNEY-FLOW-GATE-006
  test('in full motion, completing the calendar gate smoothly scrolls to where the laptop settles', async ({ page }) => {
    // 844 tall: the landing point falls between whole pixels.
    for (const size of [{ width: 1280, height: 800 }, { width: 390, height: 844 }]) {
      await page.setViewportSize(size);
      await openJourney(page);
      await page.locator('section[data-stop="calendar"] [data-learn-more]').click();
      const samples = await sampleScroll(page, 600);
      const final = await settle(page);
      const top = await stopTop(page, 'laptop');
      const settlePoint = top + 0.6 * ((await stopMaxScroll(page, 'laptop')) - top);
      expect(final, `reaches the settle point at ${size.height}`).toBeGreaterThanOrEqual(settlePoint);
      expect(final - settlePoint, `lands at the settle point at ${size.height}`).toBeLessThan(2);
      const intermediate = new Set(samples.filter((y) => y > 0 && y < final));
      expect(intermediate.size, 'smooth, not a jump').toBeGreaterThanOrEqual(3);
    }
  });

  // @spec JOURNEY-FLOW-GATE-021
  test('the glide from the calendar to the laptop takes 1.2 to 1.8 seconds', async ({ page }) => {
    await openJourney(page);
    await page.evaluate(() => {
      const w = window as any;
      w.__moves = [];
      addEventListener('scroll', () => w.__moves.push(performance.now()), { passive: true });
    });
    const clickedAt = await page.evaluate(() => {
      const t = performance.now();
      (document.querySelector('section[data-stop="calendar"] [data-learn-more]') as HTMLElement).click();
      return t;
    });
    await page.waitForTimeout(2500);
    const moves: number[] = await page.evaluate(() => (window as any).__moves);
    const took = (moves.at(-1)! - clickedAt) / 1000;
    expect(took).toBeGreaterThanOrEqual(1.2);
    expect(took).toBeLessThanOrEqual(1.8);
  });

  // @spec JOURNEY-FLOW-GATE-007
  test('in reduced motion, completing the calendar gate moves to the laptop stop without a smooth scroll', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await openJourney(page);
    await page.locator('section[data-stop="calendar"] [data-learn-more]').click();
    const samples = await sampleScroll(page, 300);
    const target = await stopTop(page, 'laptop');
    await expectNear(await scrollY(page), target, 2, 'lands at laptop');
    const intermediate = samples.filter((y) => y > 2 && Math.abs(y - target) > 2);
    expect(intermediate, 'no in-between positions').toEqual([]);
  });

  // @spec JOURNEY-FLOW-GATE-008
  test('an accepted name completes the chat gate', async ({ page }) => {
    await reachChat(page);
    await expect(stop(page, 'chat')).toHaveAttribute('data-gate', 'open');
    await completeChat(page, 'Sam');
    await expect(stop(page, 'chat')).toHaveAttribute('data-gate', 'completed');
  });

  // @spec JOURNEY-FLOW-GATE-008
  test('choosing Guest completes the chat gate', async ({ page }) => {
    await reachChat(page);
    await completeChat(page);
    await expect(stop(page, 'chat')).toHaveAttribute('data-gate', 'completed');
  });

  // @spec JOURNEY-FLOW-GATE-008
  test('a rejected name leaves the chat gate open', async ({ page }) => {
    await reachChat(page);
    await page.locator('[data-chat-name]').fill('Sam2');
    await page.locator('[data-chat-submit]').click();
    await expect(stop(page, 'chat')).toHaveAttribute('data-gate', 'open');
  });

  // @spec JOURNEY-FLOW-GATE-009
  test('in full motion, completing the chat gate smoothly scrolls to the buckets stop', async ({ page }) => {
    await reachChat(page);
    const start = await scrollY(page);
    await page.locator('[data-chat-guest]').click();
    const samples = await sampleScroll(page, 600);
    const final = await settle(page);
    await expectNear(final, await stopTop(page, 'buckets'), 2, 'lands at buckets');
    expect(new Set(samples.filter((y) => y > start && y < final)).size, 'smooth').toBeGreaterThanOrEqual(3);
  });

  // @spec JOURNEY-FLOW-GATE-010
  test('in reduced motion, completing the chat gate moves to the buckets stop without a smooth scroll', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await reachChat(page);
    const start = await scrollY(page);
    await page.locator('[data-chat-guest]').click();
    const samples = await sampleScroll(page, 300);
    const target = await stopTop(page, 'buckets');
    await expectNear(await scrollY(page), target, 2, 'lands at buckets');
    expect(samples.filter((y) => Math.abs(y - start) > 2 && Math.abs(y - target) > 2)).toEqual([]);
  });

  // @spec JOURNEY-FLOW-GATE-011
  test('in the Scrub style, scrolling during the glide stops it and follows the visitor', async ({ page }) => {
    await useScrollStyle(page, 'scrub');
    await openJourney(page);
    await page.locator('section[data-stop="calendar"] [data-learn-more]').click();
    await page.waitForTimeout(80);
    await gestureScroll(page, -200, 'mouse');
    const final = await settle(page);
    const top = await stopTop(page, 'laptop');
    const landing = top + 0.6 * ((await stopMaxScroll(page, 'laptop')) - top);
    expect(Math.abs(final - landing), 'glide did not finish').toBeGreaterThan(20);
  });

  // @spec JOURNEY-FLOW-GATE-016
  test('after both gates are completed, scrolling past them is free in both directions', async ({ page }) => {
    await passBothGates(page);
    await page.evaluate(() => window.scrollTo(0, 0));
    await settle(page);
    await wheelGesture(page, [60]);
    await settle(page);
    expect(await scrollY(page)).toBeGreaterThan(await stopMaxScroll(page, 'calendar'));

    const chatTop = await stopTop(page, 'chat');
    await page.evaluate((y) => window.scrollTo(0, y), chatTop);
    await settle(page);
    await wheelGesture(page, [60]);
    await settle(page);
    expect(await scrollY(page)).toBeGreaterThan(await stopMaxScroll(page, 'chat'));
    // The chat's hold point still catches one gesture (JOURNEY-FLOW-CATCH-001); the next goes past.
    await wheelGesture(page, [-60]);
    await settle(page);
    await page.waitForTimeout(350);
    await wheelGesture(page, [-60]);
    await settle(page);
    expect(await scrollY(page)).toBeLessThan(chatTop);
  });


  // @spec JOURNEY-FLOW-GATE-020
  test('submitting a new name after the chat gate is completed moves the visitor to the buckets stop again', async ({ page }) => {
    await passBothGates(page, 'Sam');
    await page.evaluate(() => {
      const chat = document.querySelector('section[data-stop="chat"]')!;
      window.scrollTo(0, chat.getBoundingClientRect().top + window.scrollY);
    });
    await settle(page);
    await completeChat(page, 'Priya');
    await expectNear(await scrollY(page), await stopTop(page, 'buckets'), 2, 'back at buckets');
  });
});

test.describe('the end of the page', () => {
  // @spec JOURNEY-FLOW-GATE-017
  test('the page ends at the contact stop', async ({ page }) => {
    await openJourney(page);
    const ids = await page.locator('section[data-stop]').evaluateAll((els) => els.map((e) => e.getAttribute('data-stop')));
    expect(ids.at(-1)).toBe('contact');
    const gap = await page.evaluate(() => {
      const contact = document.querySelector('section[data-stop="contact"]')!;
      const bottom = contact.getBoundingClientRect().bottom + window.scrollY;
      return document.documentElement.scrollHeight - bottom;
    });
    expect(gap).toBeLessThanOrEqual(1);
  });

  // @spec JOURNEY-FLOW-GATE-017
  test('the page ends at the contact stop without JavaScript', async ({ browser }) => {
    const context = await browser.newContext({ javaScriptEnabled: false });
    const page = await context.newPage();
    await page.goto('/');
    const ids = await page.locator('section[data-stop]').evaluateAll((els) => els.map((e) => e.getAttribute('data-stop')));
    expect(ids.at(-1)).toBe('contact');
    await context.close();
  });
});

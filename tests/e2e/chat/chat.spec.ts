import { test, expect, type Page } from '@playwright/test';
import { openJourney, completeCalendar, stop, stopTop, stopMaxScroll, settle, scrollY, expectNear, goToStop, wheelGesture, useScrollStyle, box, screenSize, popup, control, WIDE, TALL, tokenRgb, openJourneyAt, type Size } from '../helpers';
import content from '../../../src/content/stops.json' with { type: 'json' };

/*
 * Chat stop markers (beyond those in helpers.ts):
 *   [data-device]            the chat device (laptop or phone; one shows at a time)
 *   [data-device-screen]     the device's screen
 *   [data-chat-window]       the chat window on the screen
 *   [data-chat-header]       its header ("Live chat", avatar, ⓘ badge)
 *   [data-chat-log]          the column of bubbles
 *   [data-bubble="agent"], [data-bubble="visitor"]   one message bubble
 *   [data-chat-question]     the agent's "What's your name?" bubble
 *   [data-chat-name], [data-chat-submit], [data-chat-guest]   the field and buttons
 *   [data-chat-title], [data-chat-subtitle]   the floating text's two lines
 */

const chat = (page: Page) => stop(page, 'chat');
const device = (page: Page) => chat(page).locator('[data-device]:visible');
const screen = (page: Page) => chat(page).locator('[data-device]:visible [data-device-screen]');
const question = (page: Page) => chat(page).locator('[data-chat-question]');
const field = (page: Page) => chat(page).locator('[data-chat-name]');
const bubbles = (page: Page) => chat(page).locator('[data-bubble]');

async function open(page: Page, opts: { reduced?: boolean; size?: Size } = {}) {
  await openJourneyAt(page, { reduced: opts.reduced, size: opts.size ?? WIDE, through: 'calendar' });
}

/** Scroll to the chat stop's hold point, where its interaction starts. */
async function toChat(page: Page, wait = true) {
  await page.evaluate((y) => window.scrollTo(0, y), await stopTop(page, 'chat'));
  if (wait) {
    await settle(page);
    await page.waitForTimeout(300); // the question has appeared
  }
}


const centerX = (b: { x: number; width: number }) => b.x + b.width / 2;
const within = (inner: { x: number; y: number; width: number; height: number }, outer: { x: number; y: number; width: number; height: number }, slack = 1) =>
  inner.x >= outer.x - slack && inner.y >= outer.y - slack &&
  inner.x + inner.width <= outer.x + outer.width + slack && inner.y + inner.height <= outer.y + outer.height + slack;

test.describe('the device', () => {
  // @spec JOURNEY-CHAT-DEVICE-001
  test('a screen at least as wide as tall shows a laptop', async ({ page }) => {
    await open(page, { size: WIDE });
    await toChat(page);
    await expect(device(page)).toHaveAttribute('data-device', 'laptop');
  });

  // @spec JOURNEY-CHAT-DEVICE-002
  test('a screen taller than wide shows a phone', async ({ page }) => {
    await open(page, { size: TALL });
    await toChat(page);
    await expect(device(page)).toHaveAttribute('data-device', 'phone');
  });

  // @spec JOURNEY-CHAT-DEVICE-003
  test('rotating the screen swaps the device without a reload, keeping the conversation', async ({ page }) => {
    await open(page, { size: WIDE });
    await toChat(page);
    await field(page).fill('Sa');
    await page.setViewportSize(TALL);
    await expect(device(page)).toHaveAttribute('data-device', 'phone');
    await expect(field(page)).toBeVisible();
    await expect(field(page)).toHaveValue('Sa');
  });

  // @spec JOURNEY-CHAT-DEVICE-004
  test('the device’s frame is dark', async ({ page }) => {
    await open(page);
    await toChat(page);
    const fill = await device(page).locator('.frame rect').first().evaluate((el) => getComputedStyle(el).fill);
    expect(fill).toBe(await tokenRgb(page, 'dark'));
  });

  // @spec JOURNEY-CHAT-DEVICE-005
  test('a laptop takes 55% to 65% of the screen’s width', async ({ page }) => {
    await open(page, { size: WIDE });
    await toChat(page);
    const share = (await box(device(page))).width / (await screenSize(page)).w;
    expect(share).toBeGreaterThanOrEqual(0.55);
    expect(share).toBeLessThanOrEqual(0.65);
  });

  // @spec JOURNEY-CHAT-DEVICE-006
  test('a phone takes 65% to 75% of the screen’s height', async ({ page }) => {
    await open(page, { size: TALL });
    await toChat(page);
    const share = (await box(device(page))).height / (await screenSize(page)).h;
    expect(share).toBeGreaterThanOrEqual(0.65);
    expect(share).toBeLessThanOrEqual(0.75);
  });

  // @spec JOURNEY-CHAT-DEVICE-007
  test('the device’s screen is centered on the wire’s line, level with the first device’s', async ({ page }) => {
    for (const size of [WIDE, TALL]) {
      await open(page, { size });
      await goToStop(page, 'laptop');
      const firstScreen = await box(stop(page, 'laptop').locator('[data-device]:visible [data-device-screen]'));
      const line = firstScreen.y + firstScreen.height / 2;
      await toChat(page);
      const s = await box(screen(page));
      const v = await screenSize(page);
      await expectNear(s.y + s.height / 2, line, 2, `on the line at ${size.width}`);
      await expectNear(centerX(s), v.w / 2, v.w * 0.02, `centered across at ${size.width}`);
    }
  });
});

test.describe('the wire', () => {
  // @spec JOURNEY-CHAT-WIRE-001, JOURNEY-CHAT-WIRE-002
  test('the wire runs on the line from the left edge of the stop into the device and on to the right edge', async ({ page }) => {
    for (const size of [WIDE, TALL]) {
      await open(page, { size });
      await toChat(page);
      const v = await screenSize(page);
      const s = await box(screen(page));
      const d = await box(device(page));
      // The wire may be drawn in pieces either side of the device: take them all.
      const pieces = await chat(page).locator('[data-wire]').evaluateAll((els) => els.map((e) => {
        const r = e.getBoundingClientRect();
        return { x: r.x, y: r.y, width: r.width, height: r.height };
      }));
      const left = Math.min(...pieces.map((w) => w.x));
      const right = Math.max(...pieces.map((w) => w.x + w.width));
      for (const w of pieces) await expectNear(w.y + w.height / 2, s.y + s.height / 2, 2, `level with the screen’s middle at ${size.width}`);
      expect(left, 'starts at the left edge of the stop').toBeLessThanOrEqual(1);
      expect(right, 'runs to the right edge of the stop').toBeGreaterThanOrEqual(v.w - 1);
      const covers = (x: number) => pieces.some((w) => w.x <= x && w.x + w.width >= x);
      expect(covers(d.x + 1), 'reaches the device’s left side').toBe(true);
      expect(covers(d.x + d.width - 1), 'leaves from the device’s right side').toBe(true);
    }
  });

  // @spec JOURNEY-CHAT-WIRE-003
  test('the wire carries straight on from the event stop, with no jog or gap', async ({ page }) => {
    for (const size of [WIDE, TALL]) {
      await open(page, { size });
      const top = await stopTop(page, 'chat');
      // Straddle the seam: the end of the event stop and the start of the chat stop on screen.
      await page.evaluate((y) => window.scrollTo(0, y), Math.round(top - size.height / 2));
      await settle(page);
      const a = await box(stop(page, 'event').locator('[data-wire]'));
      const b = (await chat(page).locator('[data-wire]').evaluateAll((els) => els.map((e) => {
        const r = e.getBoundingClientRect();
        return { x: r.x, y: r.y, width: r.width, height: r.height };
      }))).sort((p, q) => p.x - q.x)[0];
      await expectNear(b.y + b.height / 2, a.y + a.height / 2, 1, `same line at ${size.width}`);
      await expectNear(b.height, a.height, 1, `same width at ${size.width}`);
      expect(a.x + a.width, `no gap at ${size.width}`).toBeGreaterThanOrEqual(b.x - 1);
    }
  });
});

test.describe('the conversation', () => {
  // @spec JOURNEY-CHAT-CONVO-001
  test('the chat window has its header, the name field, Send and Continue as Guest', async ({ page }) => {
    await open(page);
    await toChat(page);
    await expect(chat(page).locator('[data-chat-header]')).toContainText('Live chat');
    await expect(field(page)).toHaveAccessibleName('Your name');
    await expect(chat(page).locator('[data-chat-submit]')).toHaveText('Send');
    await expect(chat(page).locator('[data-chat-guest]')).toHaveText('Continue as Guest');
  });

  // @spec JOURNEY-CHAT-CONVO-002
  test('the field’s text is at least 16 pixels', async ({ page }) => {
    for (const size of [WIDE, TALL]) {
      await open(page, { size });
      await toChat(page);
      const px = await field(page).evaluate((el) => parseFloat(getComputedStyle(el).fontSize) * (el.getBoundingClientRect().height / (el as HTMLElement).offsetHeight));
      // offsetHeight is a whole number, so allow for its rounding.
      expect(px, `at ${size.width}`).toBeGreaterThanOrEqual(15.5);
    }
  });

  // @spec JOURNEY-CHAT-CONVO-012
  test('everything in the chat stays inside the device’s screen', async ({ page }) => {
    for (const size of [WIDE, TALL]) {
      await open(page, { size });
      await toChat(page);
      const s = await box(screen(page));
      for (const sel of ['[data-chat-header]', '[data-chat-log]', '[data-chat-name]', '[data-chat-submit]', '[data-chat-guest]', '[data-popup-control]']) {
        expect(within(await box(chat(page).locator(sel)), s), `${sel} inside the screen at ${size.width}`).toBe(true);
      }
    }
  });

  // @spec JOURNEY-CHAT-CONVO-003, JOURNEY-CHAT-CONVO-006
  test('Send or Enter submits the name; an accepted name is answered by the agent', async ({ page }) => {
    await open(page);
    await toChat(page);
    await field(page).fill('  Sam  ');
    await field(page).press('Enter');
    await expect(bubbles(page).nth(1)).toHaveAttribute('data-bubble', 'visitor');
    await expect(bubbles(page).nth(1)).toHaveText('Sam');
    await expect(bubbles(page).nth(2)).toHaveAttribute('data-bubble', 'agent');
    await expect(bubbles(page).nth(2)).toHaveText('Nice to meet you, Sam!');

    await open(page);
    await toChat(page);
    await field(page).fill('Ana');
    await chat(page).locator('[data-chat-submit]').click();
    await expect(bubbles(page).nth(2)).toHaveText('Nice to meet you, Ana!');
  });

  // @spec JOURNEY-CHAT-CONVO-004, JOURNEY-CHAT-CONVO-005
  test('a name that is not accepted is answered with the reason, and stays in the field', async ({ page }) => {
    await open(page);
    await toChat(page);
    await field(page).fill('R2D2');
    await field(page).press('Enter');
    await expect(bubbles(page).nth(1)).toHaveText('R2D2');
    await expect(bubbles(page).nth(2)).toHaveAttribute('data-bubble', 'agent');
    await expect(bubbles(page).nth(2)).toHaveText(content.ui.rejected.characters);
    await expect(field(page)).toHaveValue('R2D2');
    await expect(field(page)).toBeFocused();
    await expect(chat(page)).not.toHaveAttribute('data-gate', 'completed');
  });

  // @spec JOURNEY-CHAT-CONVO-007
  test('Continue as Guest is answered by the agent', async ({ page }) => {
    await open(page);
    await toChat(page);
    await chat(page).locator('[data-chat-guest]').click();
    await expect(bubbles(page).nth(1)).toHaveText('Guest');
    await expect(bubbles(page).nth(2)).toHaveText('Nice to meet you, Guest!');
  });

  // @spec JOURNEY-CHAT-CONVO-008
  test('the stop reports done 0.4 to 0.6 seconds after the agent’s reply', async ({ page }) => {
    await open(page);
    await toChat(page);
    const gap = await page.evaluate(async () => {
      const section = document.querySelector('section[data-stop="chat"]')!;
      const log = section.querySelector('[data-chat-log]')!;
      const input = section.querySelector<HTMLInputElement>('[data-chat-name]')!;
      let replied = 0;
      new MutationObserver(() => {
        const agent = [...log.querySelectorAll('[data-bubble="agent"]')];
        if (!replied && agent.length >= 2) replied = performance.now();
      }).observe(log, { childList: true, subtree: true });
      input.value = 'Sam';
      section.querySelector<HTMLElement>('[data-chat-submit]')!.click();
      while (section.getAttribute('data-gate') !== 'completed') await new Promise((r) => setTimeout(r, 10));
      return (performance.now() - replied) / 1000;
    });
    expect(gap).toBeGreaterThanOrEqual(0.4);
    expect(gap).toBeLessThanOrEqual(0.6);
  });

  // @spec JOURNEY-CHAT-CONVO-009
  test('each new bubble is announced to screen readers', async ({ page }) => {
    await open(page);
    await toChat(page);
    const log = chat(page).locator('[data-chat-log]');
    const live = await log.evaluate((el) => el.getAttribute('role') === 'log' || el.getAttribute('aria-live') === 'polite');
    expect(live).toBe(true);
    await field(page).fill('R2D2');
    await field(page).press('Enter');
    await expect(log.locator('[data-bubble]')).toHaveCount(3);
  });

  // @spec JOURNEY-CHAT-CONVO-010
  test('the newest bubble stays in view as the conversation grows', async ({ page }) => {
    for (const size of [WIDE, TALL]) {
      await open(page, { size });
      await toChat(page);
      for (const attempt of ['R2D2', '42', '!!', 'x1', '#hi', 'C3PO']) {
        await field(page).fill(attempt);
        await field(page).press('Enter');
      }
      const log = await box(chat(page).locator('[data-chat-log]'));
      const last = await box(bubbles(page).last());
      expect(within(last, log), `newest bubble in view at ${size.width}`).toBe(true);
    }
  });

  // @spec JOURNEY-CHAT-CONVO-013
  test('once answered, the field and both buttons go away and focus moves to the conversation', async ({ page }) => {
    for (const answer of ['name', 'guest'] as const) {
      await open(page);
      await toChat(page);
      if (answer === 'name') {
        await field(page).fill('Sam');
        await field(page).press('Enter');
      } else {
        await chat(page).locator('[data-chat-guest]').click();
      }
      await expect(bubbles(page), answer).toHaveCount(3);
      for (const sel of ['[data-chat-name]', '[data-chat-submit]', '[data-chat-guest]']) {
        await expect(chat(page).locator(sel), `${sel} after ${answer}`).toHaveCount(0);
      }
      expect(await page.evaluate(() => !!document.activeElement?.closest('[data-chat-log]')), `focus after ${answer}`).toBe(true);
    }
  });

  // @spec JOURNEY-CHAT-CONVO-011
  test('coming back after the gate, the finished conversation shows without the field or buttons', async ({ page }) => {
    await open(page);
    await toChat(page);
    await field(page).fill('Sam');
    await field(page).press('Enter');
    await expect(chat(page)).toHaveAttribute('data-gate', 'completed', { timeout: 3000 });
    await settle(page);
    await toChat(page);
    await expect(bubbles(page)).toHaveCount(3);
    await expect(bubbles(page).nth(1)).toHaveText('Sam');
    await expect(chat(page).locator('[data-chat-name], [data-chat-submit], [data-chat-guest]')).toHaveCount(0);
  });
});

test.describe('trying to scroll on before answering', () => {
  const NUDGE = content.stops.chat.nudge;
  const nudges = (page: Page) => chat(page).locator('[data-bubble="agent"]', { hasText: NUDGE });
  /** A downward swipe, then a pause long enough that the next swipe is a new gesture. */
  const swipe = async (page: Page) => {
    await wheelGesture(page, [8, 30, 40, 30, 20, 12, 8, 5]);
    await page.waitForTimeout(250);
  };

  // @spec JOURNEY-FLOW-GATE-023, JOURNEY-CHAT-CONVO-014
  test('one swipe down at the unanswered chat brings one bubble saying what is needed', async ({ page }) => {
    await open(page);
    await toChat(page);
    await swipe(page);
    await expect(nudges(page)).toHaveCount(1);
    await expect(bubbles(page).last()).toHaveText(NUDGE);
    await expectNear(await scrollY(page), await stopTop(page, 'chat'), 2, 'still held at the chat');
  });

  // @spec JOURNEY-CHAT-CONVO-015
  test('trying again while it is the newest bubble makes it pop again, without another copy', async ({ page }) => {
    await open(page);
    await toChat(page);
    await swipe(page);
    await expect(nudges(page)).toHaveCount(1);
    await nudges(page).evaluate((el) => {
      (window as unknown as { pops: number }).pops = 0;
      el.addEventListener('animationstart', () => (window as unknown as { pops: number }).pops++);
    });
    await swipe(page);
    await expect(nudges(page)).toHaveCount(1);
    await expect.poll(() => page.evaluate(() => (window as unknown as { pops: number }).pops)).toBeGreaterThanOrEqual(1);
  });

  // @spec JOURNEY-CHAT-CONVO-014
  test('after other bubbles, trying again adds it anew at the bottom', async ({ page }) => {
    await open(page);
    await toChat(page);
    await swipe(page);
    await field(page).fill('R2D2');
    await field(page).press('Enter');
    await field(page).blur();
    await swipe(page);
    await expect(nudges(page)).toHaveCount(2);
    await expect(bubbles(page).last()).toHaveText(NUDGE);
  });

  // @spec JOURNEY-CHAT-CONVO-017
  test('each try flashes red around the field and Continue as Guest, gone within 2 seconds', async ({ page }) => {
    await open(page);
    await toChat(page);
    await field(page).blur();
    const accent = await tokenRgb(page, 'accent');
    const rgb = (c: string) => c.replace(/^rgba?\(/, '').split(',').slice(0, 3).map((n) => parseFloat(n)).join(',');
    /** Sample both rings for a while: the colors each showed, and whether any color was left at the end. */
    const watch = (ms: number) =>
      page.evaluate(async (ms) => {
        const els = ['[data-chat-name]', '[data-chat-guest]'].map((s) => document.querySelector<HTMLElement>(`section[data-stop="chat"] ${s}`)!);
        const shown = (el: HTMLElement) => (getComputedStyle(el).boxShadow.match(/rgba?\([^)]*\)/g) ?? []).filter((c) => !/,\s*0\)$/.test(c));
        const seen = els.map(() => [] as string[]);
        const t0 = performance.now();
        while (performance.now() - t0 < ms) {
          els.forEach((el, i) => seen[i].push(...shown(el)));
          await new Promise(requestAnimationFrame);
        }
        return { seen, end: els.map((el) => shown(el)) };
      }, ms);
    for (let attempt = 0; attempt < 2; attempt++) {
      const result = watch(2200);
      await page.keyboard.press('PageDown');
      const { seen, end } = await result;
      for (const [i, colors] of seen.entries()) {
        expect(colors.some((c) => rgb(c) === rgb(accent)), `red shown on control ${i}, try ${attempt}`).toBe(true);
        expect(end[i].filter((c) => rgb(c) === rgb(accent)), `red gone by 2s on control ${i}`).toEqual([]);
      }
    }
  });

  // @spec JOURNEY-FLOW-GATE-023
  test('a swipe right counts as trying to continue, like a swipe down', async ({ page }) => {
    await open(page);
    await toChat(page);
    await wheelGesture(page, [8, 30, 40, 30, 20, 12, 8, 5].map((dx) => ({ dx, dy: 0 })));
    await expect(nudges(page)).toHaveCount(1);
    await expectNear(await scrollY(page), await stopTop(page, 'chat'), 2, 'still held at the chat');
  });

  // @spec JOURNEY-FLOW-GATE-023
  test('a scrolling key press counts; arrow keys while typing in the field do not', async ({ page }) => {
    await open(page);
    await toChat(page);
    await field(page).press('ArrowDown');
    await page.waitForTimeout(200);
    await expect(nudges(page)).toHaveCount(0);
    await field(page).blur();
    await page.keyboard.press('PageDown');
    await expect(nudges(page)).toHaveCount(1);
  });

  // @spec JOURNEY-FLOW-GATE-023
  test('in the Scrub style too', async ({ page }) => {
    await useScrollStyle(page, 'scrub');
    await open(page);
    await toChat(page);
    await swipe(page);
    await expect(nudges(page)).toHaveCount(1);
  });

  // @spec JOURNEY-FLOW-GATE-023
  test('once the chat is answered, scrolling on brings no message', async ({ page }) => {
    await open(page);
    await toChat(page);
    await chat(page).locator('[data-chat-guest]').click();
    await expect(chat(page)).toHaveAttribute('data-gate', 'completed', { timeout: 3000 });
    await toChat(page);
    await swipe(page);
    await expect(nudges(page)).toHaveCount(0);
  });

  // @spec JOURNEY-CHAT-CONVO-016
  test('trying before the question has appeared shows the question first', async ({ page }) => {
    await open(page);
    const top = await stopTop(page, 'chat');
    // Arrive and press PageDown in the same moment, before the question's frame.
    await page.evaluate((y) => {
      window.scrollTo(0, y);
      document.body.dispatchEvent(new KeyboardEvent('keydown', { key: 'PageDown', bubbles: true, cancelable: true }));
    }, top);
    await expect(nudges(page)).toHaveCount(1);
    await expect(bubbles(page).nth(0)).toHaveAttribute('data-chat-question', '');
    await expect(question(page)).toBeVisible();
  });
});

test.describe('the pan into the chat', () => {
  /** Scroll so the event stop is at progress p (1 is the chat stop's hold point). */
  async function eventAt(page: Page, p: number) {
    const top = await stopTop(page, 'event');
    const max = await stopMaxScroll(page, 'event');
    await page.evaluate((y) => window.scrollTo(0, y), Math.ceil(top + p * (max - top)));
    await settle(page, 250);
  }
  const questionShown = (page: Page) =>
    question(page).evaluate((q) => getComputedStyle(q).visibility !== 'hidden' && parseFloat(getComputedStyle(q).opacity) > 0.5);

  // @spec JOURNEY-CHAT-ARRIVE-007
  test('the device comes in steadily from the right as the view pans on from the dot’s pause', async ({ page }) => {
    for (const size of [WIDE, TALL]) {
      await open(page, { size });
      const lefts: number[] = [];
      for (const p of [0.5, 0.6, 0.75, 0.9, 1]) {
        await eventAt(page, p);
        lefts.push((await box(device(page))).x);
      }
      expect(lefts[0], `off the right of the screen at the end of the pause at ${size.width}`).toBeGreaterThanOrEqual(size.width * 0.85);
      for (let i = 1; i < lefts.length; i++) expect(lefts[i], `moving left at step ${i} at ${size.width}`).toBeLessThan(lefts[i - 1]);
      await expectNear(await scrollY(page), await stopTop(page, 'chat'), 2, 'the end of the pan is the chat’s hold point');
    }
  });

  // @spec JOURNEY-CHAT-ARRIVE-008
  test('the device is drawn in front of the event stop’s dot', async ({ page }) => {
    await open(page);
    await eventAt(page, 0.99);
    const front = await page.evaluate(() => {
      const core = document.querySelector('#event [data-dot-core]')!.getBoundingClientRect();
      const el = document.elementFromPoint(core.left + core.width / 2, core.top + core.height / 2);
      return el?.closest('section')?.id;
    });
    expect(front).toBe('chat');
  });

  // @spec JOURNEY-CHAT-ARRIVE-002, JOURNEY-CHAT-ARRIVE-003
  test('the question appears when the chat comes to rest, not during the pan', async ({ page }) => {
    await open(page);
    for (const p of [0.8, 0.95]) {
      await eventAt(page, p);
      expect(await questionShown(page), `hidden at ${p}`).toBe(false);
    }
    await eventAt(page, 1);
    await expect.poll(() => questionShown(page)).toBe(true);
  });

  // @spec JOURNEY-CHAT-ARRIVE-004
  test('answering during the pan shows the question at once, before the answer', async ({ page }) => {
    await open(page);
    await eventAt(page, 0.9);
    await chat(page).locator('[data-chat-guest]').evaluate((b) => (b as HTMLElement).click());
    expect(await questionShown(page)).toBe(true);
    await expect(bubbles(page).nth(0)).toHaveAttribute('data-chat-question', '');
    await expect(bubbles(page).nth(1)).toHaveText('Guest');
  });

  // @spec JOURNEY-CHAT-ARRIVE-006
  test('the field takes typing before the question has appeared', async ({ page }) => {
    await open(page);
    await eventAt(page, 0.9);
    await field(page).evaluate((el) => (el as HTMLInputElement).focus({ preventScroll: true }));
    await page.keyboard.type('Sam');
    await expect(field(page)).toHaveValue('Sam');
  });

  // @spec JOURNEY-CHAT-ARRIVE-005
  test('once shown, the question stays when the visitor pans back up', async ({ page }) => {
    await open(page);
    await toChat(page);
    expect(await questionShown(page)).toBe(true);
    for (const p of [0.9, 0.75]) {
      await eventAt(page, p);
      expect(await questionShown(page), `still shown at ${p}`).toBe(true);
    }
  });
});

test.describe('focus', () => {
  // @spec JOURNEY-CHAT-FOCUS-001
  test('on a laptop, the field takes focus as the question appears', async ({ page }) => {
    await open(page, { size: WIDE });
    await toChat(page);
    await expect(field(page)).toBeFocused();
  });

  // @spec JOURNEY-CHAT-FOCUS-003
  test('the focused field shows a thick teal border and pale teal fill, not the blue ring', async ({ page }) => {
    await open(page, { size: WIDE });
    await toChat(page);
    // Reached by keyboard, so a focus ring would show if there were one.
    await field(page).blur();
    await chat(page).locator('[data-popup-control]').focus();
    await page.keyboard.press('Tab');
    await expect(field(page)).toBeFocused();
    const s = await field(page).evaluate((el) => {
      const c = getComputedStyle(el);
      return { width: parseFloat(c.borderTopWidth), border: c.borderTopColor, bg: c.backgroundColor, outline: c.outlineStyle, outlineColor: c.outlineColor };
    });
    expect(s.width).toBeGreaterThanOrEqual(3);
    expect(s.border).toBe(await tokenRgb(page, 'teal'));
    expect(s.bg).toBe(await tokenRgb(page, 'teal-tint'));
    expect(s.outline === 'none' || s.outlineColor !== (await tokenRgb(page, 'highlight'))).toBe(true);
  });

  // @spec JOURNEY-CHAT-FOCUS-002
  test('on a phone, the field does not take focus on its own', async ({ page }) => {
    await open(page, { size: TALL });
    await toChat(page);
    await expect(field(page)).not.toBeFocused();
  });
});

/**
 * Stands in for an on-screen keyboard: the browser's visual viewport is replaced by one whose
 * height and top the test sets with `window.__keyboard(height, top)`.
 */
async function fakeKeyboard(page: Page) {
  await page.addInitScript(() => {
    const vv = new EventTarget() as any;
    let covered = 0;
    let top = 0;
    Object.defineProperties(vv, {
      width: { get: () => document.documentElement.clientWidth },
      height: { get: () => window.innerHeight - covered },
      offsetTop: { get: () => top },
      offsetLeft: { get: () => 0 },
      pageTop: { get: () => window.scrollY + top },
      pageLeft: { get: () => window.scrollX },
      scale: { get: () => 1 },
    });
    Object.defineProperty(window, 'visualViewport', { get: () => vv, configurable: true });
    (window as any).__keyboard = (h: number, t = 0) => {
      covered = h;
      top = t;
      vv.dispatchEvent(new Event('resize'));
      vv.dispatchEvent(new Event('scroll'));
    };
  });
}

const keyboard = (page: Page, h: number, top = 0) => page.evaluate(([h, top]) => (window as any).__keyboard(h, top), [h, top]);
const mid = (b: { y: number; height: number }) => b.y + b.height / 2;
/** The device, its wire and its floating text, measured in one go. */
const picture = (page: Page) =>
  chat(page).evaluate((el) => {
    const m = (s: string) => {
      const r = [...el.querySelectorAll<HTMLElement>(s)].find((n) => n.offsetParent !== null || n instanceof SVGElement)!.getBoundingClientRect();
      return r.top + r.height / 2;
    };
    return { device: m('[data-device-screen]'), wire: m('[data-wire]'), text: m('[data-floating-text]') };
  });

test.describe('the on-screen keyboard', () => {
  // @spec JOURNEY-CHAT-KEYS-001, JOURNEY-CHAT-KEYS-002
  test('while typing with the keyboard open, the field sits in the middle of what is still visible, the picture moving as one', async ({ page }) => {
    for (const reduced of [false, true]) {
      await fakeKeyboard(page);
      await open(page, { size: TALL, reduced });
      await toChat(page);
      const before = await picture(page);
      await field(page).focus();
      for (const [h, top] of [[380, 0], [360, 120]]) {
        await keyboard(page, h, top);
        await page.waitForTimeout(500);
        const visible = { top, height: TALL.height - h };
        await expectNear(mid(await box(field(page))), visible.top + visible.height / 2, 4, `field in the middle (${h}, ${top}, reduced ${reduced})`);
        const now = await picture(page);
        const dy = now.device - before.device;
        expect(dy, 'lifted').toBeLessThan(-20);
        await expectNear(now.wire - before.wire, dy, 1, 'wire moves with the device');
        await expectNear(now.text - before.text, dy, 1, 'text moves with the device');
      }
    }
  });

  // @spec JOURNEY-CHAT-KEYS-005
  test('while typing with the keyboard open, the newest bubble shows just above the field', async ({ page }) => {
    await fakeKeyboard(page);
    await open(page, { size: TALL });
    await toChat(page);
    await field(page).focus();
    for (const [h, top] of [[380, 0], [360, 120]]) {
      await keyboard(page, h, top);
      await page.waitForTimeout(500);
      const newest = await box(chat(page).locator('[data-device]:visible [data-bubble]').last());
      const f = await box(field(page));
      expect(newest.y, `newest bubble below the top of what is visible (${h}, ${top})`).toBeGreaterThanOrEqual(top);
      expect(newest.y + newest.height, `newest bubble above the field (${h}, ${top})`).toBeLessThanOrEqual(f.y);
    }
  });

  // @spec JOURNEY-CHAT-KEYS-003
  test('when the keyboard closes or the field loses focus, the device is centered on the screen again', async ({ page }) => {
    await fakeKeyboard(page);
    await open(page, { size: TALL });
    await toChat(page);
    const h = (await screenSize(page)).h;
    await field(page).focus();
    await keyboard(page, 380);
    await page.waitForTimeout(500);
    await keyboard(page, 0);
    await page.waitForTimeout(500);
    await expectNear((await picture(page)).device, h / 2, 2, 'back in place when the keyboard closes');
    await keyboard(page, 380);
    await page.waitForTimeout(500);
    expect((await picture(page)).device, 'lifted again').toBeLessThan(h / 2 - 20);
    await field(page).blur();
    await page.waitForTimeout(500);
    await expectNear((await picture(page)).device, h / 2, 2, 'back in place when the field loses focus');
  });

  // @spec JOURNEY-CHAT-KEYS-004
  test('without the keyboard open, focusing the field moves nothing', async ({ page }) => {
    for (const size of [TALL, WIDE]) {
      await fakeKeyboard(page);
      await open(page, { size });
      await toChat(page);
      const h = (await screenSize(page)).h;
      await field(page).focus();
      await page.waitForTimeout(500);
      await expectNear((await picture(page)).device, h / 2, 2, `in place at ${size.width}`);
    }
  });
});

test.describe('colors', () => {
  const paint = (l: ReturnType<Page['locator']>) =>
    l.evaluate((el) => ({ bg: getComputedStyle(el).backgroundColor, fg: getComputedStyle(el).color }));

  // @spec JOURNEY-CHAT-COLOR-001
  test('the header is pale teal with an ink title and a teal avatar', async ({ page }) => {
    await open(page);
    await toChat(page);
    expect((await paint(chat(page).locator('[data-chat-header]'))).bg).toBe(await tokenRgb(page, 'teal-tint'));
    expect((await paint(chat(page).locator('[data-chat-header] .chat-header-title'))).fg).toBe(await tokenRgb(page, 'ink'));
    expect((await paint(chat(page).locator('[data-chat-header] .chat-avatar'))).bg).toBe(await tokenRgb(page, 'teal'));
  });

  // @spec JOURNEY-CHAT-COLOR-002, JOURNEY-CHAT-COLOR-003
  test('the visitor’s bubbles and Send are teal with white text; the agent’s are white with ink', async ({ page }) => {
    await open(page);
    await toChat(page);
    const teal = await tokenRgb(page, 'teal');
    const surface = await tokenRgb(page, 'surface');
    // Send, while the chat is still waiting for an answer.
    expect(await paint(chat(page).locator('[data-chat-submit]'))).toEqual({ bg: teal, fg: surface });
    await field(page).fill('Sam');
    await field(page).press('Enter');
    expect(await paint(bubbles(page).nth(1))).toEqual({ bg: teal, fg: surface });
    const ink = await tokenRgb(page, 'ink');
    expect(await paint(bubbles(page).nth(0))).toEqual({ bg: surface, fg: ink });
    expect(await bubbles(page).nth(0).evaluate((el) => getComputedStyle(el).borderTopColor)).toBe(ink);
  });
});

test.describe('the ⓘ badge', () => {
  // @spec JOURNEY-CHAT-BADGE-001
  test('the ⓘ badge sits at the right end of the chat’s header and opens the Capital One popup', async ({ page }) => {
    for (const size of [WIDE, TALL]) {
      await open(page, { size });
      await toChat(page);
      const badge = chat(page).locator('[data-popup-control]');
      await expect(badge).toHaveCount(1);
      await expect(badge).toHaveText('ⓘ');
      const header = await box(chat(page).locator('[data-chat-header]'));
      const b = await box(badge);
      expect(within(b, header, 2), `in the header at ${size.width}`).toBe(true);
      expect(header.x + header.width - (b.x + b.width), `at its right end at ${size.width}`).toBeLessThan(24);
      await badge.click();
      const popup = page.locator(`#${await badge.getAttribute('popovertarget')}`);
      await expect(popup).toBeVisible();
      await expect(popup).toContainText(content.stops.chat.role);
      await page.keyboard.press('Escape');
    }
  });

  // @spec JOURNEY-CHAT-BADGE-002
  test('the device itself is not a popup control and has no highlight border', async ({ page }) => {
    await open(page);
    await toChat(page);
    const d = device(page);
    expect(await d.evaluate((el) => !!el.closest('[data-popup-control]'))).toBe(false);
    expect(await d.evaluate((el) => getComputedStyle(el).outlineStyle)).toBe('none');
  });
});

test.describe('floating text', () => {
  // @spec JOURNEY-CHAT-TEXT-001, JOURNEY-CHAT-TEXT-002
  test('“Live Agent Chat Interface”, with the smaller Capital One line below', async ({ page }) => {
    await open(page);
    await toChat(page);
    const title = chat(page).locator('[data-chat-title]');
    const sub = chat(page).locator('[data-chat-subtitle]');
    await expect(title).toHaveText('Live Agent Chat Interface');
    await expect(sub).toHaveText('Capital One Internship (2022)');
    const tb = await box(title);
    const sb = await box(sub);
    expect(sb.y).toBeGreaterThanOrEqual(tb.y + tb.height - 1);
    const size = (l: typeof title) => l.evaluate((el) => parseFloat(getComputedStyle(el).fontSize));
    expect(await size(sub)).toBeLessThan(await size(title));
  });

  // @spec JOURNEY-CHAT-TEXT-003
  test('the text sits below the device, centered under it and on screen, on every screen', async ({ page }) => {
    for (const size of [WIDE, TALL]) {
      await open(page, { size });
      await toChat(page);
      const v = await screenSize(page);
      const d = await box(device(page));
      const t = await box(chat(page).locator('[data-floating-text]'));
      expect(t.y, `below the device at ${size.width}`).toBeGreaterThanOrEqual(d.y + d.height);
      expect(t.y + t.height, `on screen at ${size.width}`).toBeLessThanOrEqual(v.h);
      await expectNear(centerX(t), centerX(d), v.w * 0.02, `centered at ${size.width}`);
    }
  });

  // @spec JOURNEY-CHAT-TEXT-005
  test('the text shows from the start, during the arrival too', async ({ page }) => {
    await open(page);
    await toChat(page, false);
    await page.waitForTimeout(100);
    await expect(chat(page).locator('[data-floating-text]')).toBeVisible();
  });
});

test.describe('modes', () => {
  // @spec JOURNEY-CHAT-MODE-001
  test('reduced motion shows the question at once, with no arrival', async ({ page }) => {
    await open(page, { reduced: true });
    await toChat(page, false);
    await expect(question(page)).toBeVisible();
  });

  // @spec JOURNEY-CHAT-MODE-002
  test('without JavaScript the chat shows the question answered as Guest, with no field', async ({ browser }) => {
    const context = await browser.newContext({ javaScriptEnabled: false, viewport: WIDE });
    const page = await context.newPage();
    await page.goto('/');
    const section = page.locator('section[data-stop="chat"]');
    await section.scrollIntoViewIfNeeded();
    const shown = section.locator('[data-bubble]:visible');
    await expect(shown).toHaveCount(2);
    await expect(shown.nth(0)).toHaveText(content.ui.namePrompt);
    await expect(shown.nth(1)).toHaveText('Guest');
    await expect(section.locator('[data-chat-name]:visible')).toHaveCount(0);
    await expect(section.locator('[data-chat-submit]:visible, [data-chat-guest]:visible')).toHaveCount(0);
    await context.close();
  });
});


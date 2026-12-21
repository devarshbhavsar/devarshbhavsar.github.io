import type { Page, Locator, CDPSession } from '@playwright/test';
import { expect } from '@playwright/test';

/*
 * The page's test-facing markers. Flow, the stops and the visitor interface
 * expose their state through these data attributes so tests never depend on
 * wording (owned by the Content design) or on visuals.
 *
 *   <html data-mode="full|reduced|noscript">   chosen presentation mode
 *   <html data-ready>                           flow is ready; loader gone
 *   [data-loader]                               the loader
 *   section[data-stop="<id>"]                   one per stop, in journey order
 *     data-kind="scrubbed|hold"
 *     data-scroll-length="<n>"                  scrubbed: stretch, in viewport heights
 *     data-progress="<0..1>"                    scrubbed: current progress
 *     data-gate="open|completed"                calendar and chat only
 *     data-hold="waiting|playing|done"          hold stops: their own interaction
 *   [data-learn-more]                           calendar's "learn more"
 *   [data-chat-name] [data-chat-submit] [data-chat-guest]
 *   [data-visitor="name|masked-name"]           where a stop shows visitor data
 *   [data-main-object]                          the stop's main object (drawing)
 *   [data-popup-control]                        the button that opens the stop's popup
 *   [data-popup]                                the stop's popup; [data-popup-close] closes it
 *   [data-floating-text]                        the stop's few words beside its main object
 *   [data-wire]                                 the stop's piece of the wire
 *   [data-hint]                                 the laptop's "tap for more" hint
 */

export const STOPS = ['calendar', 'laptop', 'event', 'chat', 'buckets', 'machine', 'airport', 'contact'] as const;
export type StopId = (typeof STOPS)[number];
export const SCRUBBED: StopId[] = ['laptop', 'event', 'buckets', 'machine', 'airport'];
/** Every stop with a popup: all but the calendar. */
export const WITH_POPUP: StopId[] = ['laptop', 'event', 'chat', 'buckets', 'machine', 'airport', 'contact'];

export const stop = (page: Page, id: StopId): Locator => page.locator(`section[data-stop="${id}"]`);

export async function openJourney(page: Page) {
  await page.goto('/');
  await page.waitForSelector('html[data-ready]');
}

export async function scrollY(page: Page) {
  return page.evaluate(() => window.scrollY);
}

/** Top of a stop in page coordinates. */
export async function stopTop(page: Page, id: StopId) {
  return stop(page, id).evaluate((el) => el.getBoundingClientRect().top + window.scrollY);
}

/** The furthest scroll position that keeps the visitor within a stop. */
export async function stopMaxScroll(page: Page, id: StopId) {
  return stop(page, id).evaluate((el) => {
    const r = el.getBoundingClientRect();
    return r.bottom + window.scrollY - window.innerHeight;
  });
}

export async function progress(page: Page, id: StopId) {
  return Number(await stop(page, id).getAttribute('data-progress'));
}

/** Wait until the scroll position stops changing. */
export async function settle(page: Page, quietMs = 300) {
  let last = await scrollY(page);
  let quietSince = Date.now();
  const deadline = Date.now() + 5000;
  while (Date.now() < deadline) {
    await page.waitForTimeout(50);
    const now = await scrollY(page);
    if (now !== last) {
      last = now;
      quietSince = Date.now();
    } else if (Date.now() - quietSince >= quietMs) {
      return now;
    }
  }
  return last;
}

/** Record scroll positions for a while, to tell a smooth scroll from a jump. */
export async function sampleScroll(page: Page, ms: number) {
  const samples: number[] = [];
  const end = Date.now() + ms;
  while (Date.now() < end) {
    samples.push(await scrollY(page));
    await page.waitForTimeout(16);
  }
  return samples;
}

export async function completeCalendar(page: Page) {
  await page.locator('section[data-stop="calendar"] [data-learn-more]').click();
  await settle(page);
}

export async function completeChat(page: Page, name?: string) {
  if (name === undefined) {
    await page.locator('[data-chat-guest]').click();
  } else {
    await page.locator('[data-chat-name]').fill(name);
    await page.locator('[data-chat-submit]').click();
  }
  await settle(page);
}

export async function passBothGates(page: Page, name?: string) {
  await openJourney(page);
  await completeCalendar(page);
  await page.evaluate(async () => {
    const chat = document.querySelector('section[data-stop="chat"]')!;
    window.scrollTo(0, chat.getBoundingClientRect().top + window.scrollY);
  });
  await settle(page);
  await completeChat(page, name);
}

/** Scroll the way a visitor does, through Chromium's input pipeline. */
export async function gestureScroll(
  page: Page,
  distance: number,
  source: 'mouse' | 'touch' = 'mouse',
): Promise<void> {
  const client: CDPSession = await page.context().newCDPSession(page);
  const viewport = page.viewportSize() ?? { width: 1280, height: 720 };
  await client.send('Input.synthesizeScrollGesture', {
    x: Math.round(viewport.width / 2),
    y: Math.round(viewport.height / 2),
    yDistance: -distance,
    gestureSourceType: source,
    speed: 3000,
  });
  await client.detach();
}

export async function expectNear(actual: number, expected: number, tolerance: number, label?: string) {
  expect(Math.abs(actual - expected), `${label ?? ''} ${actual} vs ${expected}`).toBeLessThanOrEqual(tolerance);
}

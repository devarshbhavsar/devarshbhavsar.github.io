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
 *
 * Full-motion mode only (the sideways camera, flow-design.md § The sideways camera):
 *   section[data-stop] data-top, data-length    the stop's stretch of scroll, in page
 *                                               scroll positions: it starts at data-top and
 *                                               is data-length long. The section itself is
 *                                               the stop's stage, held at the window's top.
 *   [data-strip]                                the sideways strip holding every stage
 *   section[data-steers-view]                   a scrubbed stop that steers the view over its stretch
 */

export const STOPS = ['calendar', 'laptop', 'event', 'chat', 'buckets', 'lineage', 'machine', 'airport', 'contact'] as const;
export type StopId = (typeof STOPS)[number];
export const SCRUBBED: StopId[] = ['laptop', 'event', 'buckets', 'lineage', 'machine', 'airport'];
/** Every stop with a popup: all but the calendar. */
/** The stops with a main object on the wire: every stop after the calendar stop. */
export const WITH_OBJECT: StopId[] = ['laptop', 'event', 'chat', 'buckets', 'lineage', 'machine', 'airport', 'contact'];
/** The stops with a popup: every stop from the laptop stop to the airport stop. */
export const WITH_POPUP: StopId[] = WITH_OBJECT.filter((s) => s !== 'contact');

/** Each scrubbed stop's finished picture as a progress value, where it is not the end (1). */
export const FINISHED: Partial<Record<StopId, number>> = { event: 0.375, lineage: 0 };
export const finishedAt = (id: StopId) => FINISHED[id] ?? 1;

export const stop = (page: Page, id: StopId): Locator => page.locator(`section[data-stop="${id}"]`);
export const popup = (page: Page, id: StopId): Locator => stop(page, id).locator('[data-popup]');
export const control = (page: Page, id: StopId): Locator => stop(page, id).locator('[data-popup-control]');

/** The two screen sizes most tests check: a laptop and a phone. */
export type Size = { width: number; height: number };
export const WIDE: Size = { width: 1280, height: 800 };
export const TALL: Size = { width: 390, height: 844 };

/** An element's box on the screen, and its center. */
export const box = async (l: Locator) => (await l.boundingBox())!;
export const cx = (b: { x: number; width: number }) => b.x + b.width / 2;
export const cy = (b: { y: number; height: number }) => b.y + b.height / 2;

/**
 * The screen the page is drawn in: its width beside any scrollbar that takes room
 * (visual-design-design.md § The screen), and its height. Use this, never the window
 * size, for centering and shares of the screen.
 */
export const screenSize = (page: Page) =>
  page.evaluate(() => ({ w: document.documentElement.clientWidth, h: innerHeight }));

/** Where flow catches each scrubbed stop: the share of its stretch, else its start (flow-design.md § Catch points). */
export const CATCH_AT: Partial<Record<StopId, number>> = { laptop: 0.6, event: 0.375 };
export async function catchY(page: Page, id: StopId) {
  const top = await stopTop(page, id);
  const max = await stopMaxScroll(page, id);
  return top + (CATCH_AT[id] ?? 0) * (max - top);
}

/**
 * Set the screen size, motion preference and date for the next page load, then open the
 * journey and go as far as asked: to its start, past the calendar, or past both gates;
 * with `at`, on to that stop's start.
 */
export async function openJourneyAt(
  page: Page,
  opts: { size?: Size; reduced?: boolean; today?: Date; through?: 'start' | 'calendar' | 'both'; at?: StopId } = {},
) {
  if (opts.today) await page.clock.setFixedTime(opts.today);
  if (opts.size) await page.setViewportSize(opts.size);
  await page.emulateMedia({ reducedMotion: opts.reduced ? 'reduce' : 'no-preference' });
  const through = opts.through ?? 'start';
  if (through === 'both') await passBothGates(page);
  else {
    await openJourney(page);
    if (through === 'calendar') await completeCalendar(page);
  }
  if (opts.at) {
    await stop(page, opts.at).scrollIntoViewIfNeeded();
    await settle(page);
  }
}

export async function openJourney(page: Page) {
  await page.goto('/');
  await page.waitForSelector('html[data-ready]');
}

export async function scrollY(page: Page) {
  return page.evaluate(() => window.scrollY);
}

/**
 * Top of a stop's stretch in page scroll positions. In full motion the stops are drawn
 * sideways, so flow publishes each stretch; otherwise the stops are laid out top to bottom.
 */
export async function stopTop(page: Page, id: StopId) {
  return stop(page, id).evaluate((el) =>
    el.dataset.top !== undefined ? Number(el.dataset.top) : el.getBoundingClientRect().top + window.scrollY);
}

/** The furthest scroll position that keeps the visitor within a stop. */
export async function stopMaxScroll(page: Page, id: StopId) {
  return stop(page, id).evaluate((el) => {
    if (el.dataset.top !== undefined) return Number(el.dataset.top) + Number(el.dataset.length) - window.innerHeight;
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
  // The gate completes, and flow moves on, a beat after the agent's reply.
  await expect(page.locator('section[data-stop="chat"]')).toHaveAttribute('data-gate', 'completed', { timeout: 3000 });
  await page.waitForTimeout(600);
  await settle(page);
}

export async function passBothGates(page: Page, name?: string) {
  await openJourney(page);
  await completeCalendar(page);
  await page.evaluate((y) => window.scrollTo(0, y), await stopTop(page, 'chat'));
  await settle(page);
  await completeChat(page, name);
}

/**
 * A finger dragged across the screen and lifted, sent as touch events through Chromium's
 * input pipeline, as a phone sends them. A positive `dy` drags the finger up (scrolling
 * down); a negative `dx` drags it left. The drag stays on the screen, so a long distance
 * becomes a quick flick across most of it. Chromium's synthesized scroll gesture is not
 * used: on Linux it sends no touch moves.
 */
export async function touchDrag(page: Page, { dx = 0, dy = 0 }: { dx?: number; dy?: number }, steps = 5, gapMs = 8) {
  const { w, h } = await screenSize(page);
  const fit = (d: number, room: number) => Math.sign(d) * Math.min(Math.abs(d), room * 0.6);
  const [mx, my] = [fit(dx, w), fit(dy, h)];
  const x0 = w / 2 - mx / 2, y0 = h / 2 + my / 2;
  const client: CDPSession = await page.context().newCDPSession(page);
  const at = (k: number) => [{ x: Math.round(x0 + (mx * k) / steps), y: Math.round(y0 - (my * k) / steps), id: 1 }];
  // Timestamps let Chromium measure the finger's speed, so a quick drag flings on as a phone's does.
  const t0 = Date.now() / 1000;
  const time = (ms: number) => t0 + ms / 1000;
  await client.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: at(0), timestamp: time(0) });
  for (let k = 1; k <= steps; k++) {
    await page.waitForTimeout(gapMs);
    await client.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: at(k), timestamp: time(k * gapMs) });
  }
  await client.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [], timestamp: time(steps * gapMs + 1) });
  await client.detach();
}

/** Scroll the way a visitor does, through Chromium's input pipeline: a wheel gesture, or a finger's drag. */
export async function gestureScroll(
  page: Page,
  distance: number,
  source: 'mouse' | 'touch' = 'mouse',
): Promise<void> {
  if (source === 'touch') return touchDrag(page, { dy: distance });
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

/**
 * Scroll to where a stop shows its finished picture: for a scrubbed stop, the progress
 * its design names (the laptop at rest, the event stop's paused dot); otherwise its start.
 */
export async function goToStop(page: Page, id: StopId) {
  const top = await stopTop(page, id);
  const y = SCRUBBED.includes(id) ? Math.ceil(top + finishedAt(id) * ((await stopMaxScroll(page, id)) - top)) : top;
  await page.evaluate((to) => window.scrollTo(0, to), y);
  await settle(page);
  // The lineage stop's finished picture is there once its reveal, which plays on arrival, is done.
  if (id === 'lineage' && (await stop(page, id).getAttribute('data-reveal')) !== null) {
    await expect(stop(page, id)).toHaveAttribute('data-reveal', 'done', { timeout: 4000 });
  }
}

/** Run the page with the given scroll style instead of the one the site ships with. */
export async function useScrollStyle(page: Page, style: 'step' | 'scrub') {
  await page.addInitScript((value) => {
    (window as unknown as { __scrollStyle?: string }).__scrollStyle = value;
  }, style);
}

/**
 * One wheel gesture: the given steps, about a frame apart. The steps are sent on the test's
 * own clock without waiting for each to be handled, so a busy machine does not stretch the
 * gaps between them into a new gesture.
 */
export async function wheelGesture(page: Page, steps: (number | { dx: number; dy: number })[], gapMs = 16) {
  const v = page.viewportSize()!;
  await page.mouse.move(v.width / 2, v.height / 2);
  const client = await page.context().newCDPSession(page);
  const sent: Promise<unknown>[] = [];
  for (const step of steps) {
    // A plain number is a vertical step; an object gives both axes.
    const { dx, dy } = typeof step === 'number' ? { dx: 0, dy: step } : step;
    sent.push(client.send('Input.dispatchMouseEvent', { type: 'mouseWheel', x: v.width / 2, y: v.height / 2, deltaX: dx, deltaY: dy }));
    await new Promise((r) => setTimeout(r, gapMs));
  }
  await Promise.all(sent);
  await client.detach();
}

/** A color role's computed value, as the browser writes colors. */
export async function tokenRgb(page: Page, token: string) {
  return page.evaluate((t) => {
    const probe = document.createElement('span');
    probe.style.color = `var(--${t})`;
    document.body.append(probe);
    const c = getComputedStyle(probe).color;
    probe.remove();
    return c;
  }, token);
}

/** Jump the page straight to a scroll position, with no glide, and let it settle. */
export async function jumpTo(page: Page, y: number, quietMs = 300) {
  await page.evaluate((to) => window.scrollTo(0, to), Math.ceil(y));
  await settle(page, quietMs);
}

/** Jump to the scroll position `f` of the way through the pan into a stop from the one before it. */
export async function panInto(page: Page, id: StopId, f: number) {
  const prev = STOPS[STOPS.indexOf(id) - 1];
  const from = await stopMaxScroll(page, prev);
  const to = await stopTop(page, id);
  await page.evaluate((y) => window.scrollTo(0, y), Math.round(from + f * (to - from)));
  await page.waitForTimeout(120);
}

/**
 * Record, on every frame for `ms`, what `probe` returns: a function body run in the page with
 * `section` bound to the stop's section. Returns the frames, each with `t` in ms from the start.
 */
export async function recordFrames<T>(page: Page, id: StopId, probe: string, ms: number, before?: () => Promise<void>) {
  await page.evaluate(([sid, body]) => {
    const section = document.querySelector(`section[data-stop="${sid}"]`)!;
    const fn = new Function('section', body) as (s: Element) => unknown;
    const w = window as unknown as { __frames: unknown[]; __rec: boolean };
    w.__frames = [];
    w.__rec = true;
    const t0 = performance.now();
    const step = () => {
      if (!w.__rec) return;
      w.__frames.push({ t: performance.now() - t0, ...(fn(section) as object) });
      requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }, [id, probe] as const);
  if (before) await before();
  await page.waitForTimeout(ms);
  return page.evaluate(() => {
    const w = window as unknown as { __frames: unknown[]; __rec: boolean };
    w.__rec = false;
    return w.__frames;
  }) as Promise<(T & { t: number })[]>;
}

/**
 * Gives the page a classic scrollbar that takes room beside it, as Chrome on Windows and Linux
 * does, whatever this machine's own scrollbars do. Call before the page loads.
 */
export async function withScrollbarRoom(page: Page, width = 15) {
  await page.addInitScript((w) => {
    const add = () => {
      const s = document.createElement('style');
      s.textContent = `::-webkit-scrollbar { width: ${w}px; height: ${w}px; background: #ddd; }`;
      document.head.append(s);
    };
    if (document.head) add();
    else document.addEventListener('DOMContentLoaded', add, { once: true });
  }, width);
}

import { test, expect, type Page, type Locator } from '@playwright/test';
import { openJourney, passBothGates, completeCalendar, completeChat, stop, stopTop, settle, expectNear, tokenRgb, jumpTo, panInto, recordFrames } from '../helpers';
import content from '../../../src/content/stops.json' with { type: 'json' };

/*
 * Contact stop markers:
 *   [data-model]                  the transformer's drawing
 *   [data-slab][data-kind]        a slab: embedding | attention | feed-forward | unfinished
 *   [data-sign], [data-stripes]   the construction sign and its striped band
 *   [data-tokens] [data-token]    the tokens (data-index)
 *   [data-contact-links] a[data-link="linkedin|email"]
 *   section[data-tokens]          waiting | playing | done (full motion)
 */

const WIDE = { width: 1280, height: 800 };
const TALL = { width: 390, height: 844 };
const contact = (page: Page) => stop(page, 'contact');
const box = async (l: Locator) => (await l.boundingBox())!;
const cx = (b: { x: number; width: number }) => b.x + b.width / 2;
const cy = (b: { y: number; height: number }) => b.y + b.height / 2;
const slab = (page: Page, kind: string) => contact(page).locator(`[data-slab][data-kind="${kind}"]`);

async function reduced(page: Page, size = WIDE) {
  await page.setViewportSize(size);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  // Past both gates, so nothing holds the page back from this stop.
  await passBothGates(page);
  await contact(page).scrollIntoViewIfNeeded();
  await settle(page);
}

test.describe('the transformer', () => {
  // @spec JOURNEY-CONTACT-DRAW-001
  test('an embedding slab, four built slabs and two dashed, unfilled ones, left to right', async ({ page }) => {
    await reduced(page);
    const kinds = await contact(page).locator('[data-slab]').evaluateAll((els) => els.map((e) => e.getAttribute('data-kind')));
    expect(kinds).toEqual(['embedding', 'attention', 'feed-forward', 'attention', 'feed-forward', 'unfinished', 'unfinished']);
    const xs = await contact(page).locator('[data-slab]').evaluateAll((els) => els.map((e) => e.getBoundingClientRect().left));
    expect([...xs].sort((a, b) => a - b)).toEqual(xs);
    const body = await tokenRgb(page, 'body');
    for (const kind of ['attention', 'feed-forward']) {
      for (const f of await slab(page, kind).locator('.ct-front').evaluateAll((els) => els.map((e) => getComputedStyle(e).fill))) expect(f, kind).toBe(body);
    }
    for (const s of await slab(page, 'unfinished').locator('.ct-front').evaluateAll((els) => els.map((e) => ({ fill: getComputedStyle(e).fill, dash: getComputedStyle(e).strokeDasharray })))) {
      expect(s.fill).toBe('none');
      expect(s.dash).not.toBe('none');
    }
  });

  // @spec JOURNEY-CONTACT-DRAW-002
  test('a striped sign in front of the unfinished slabs, reading Under construction', async ({ page }) => {
    await reduced(page);
    const m = await contact(page).evaluate((el) => {
      const r = (s: string) => el.querySelector(s)!.getBoundingClientRect();
      const slabs = [...el.querySelectorAll('[data-slab][data-kind="unfinished"]')].map((e) => e.getBoundingClientRect());
      const legs = r('[data-sign] .ct-leg'), board = r('[data-sign] .ct-board'), wire = r('[data-wire]');
      const front = r('[data-slab][data-kind="unfinished"] .ct-front');
      // Drawn after the slabs, so in front of them.
      const order = el.querySelector('[data-sign]')!.compareDocumentPosition(el.querySelectorAll('[data-slab]')[6]);
      return { board, legsBottom: legs.bottom, wireY: wire.top + wire.height / 2, base: front.bottom,
        left: Math.min(...slabs.map((s) => s.left)), right: Math.max(...slabs.map((s) => s.right)), after: (order & Node.DOCUMENT_POSITION_PRECEDING) !== 0 };
    });
    expect(m.after, 'drawn in front of the slabs').toBe(true);
    expect(m.board.left < m.right && m.board.right > m.left, 'overlapping the unfinished slabs').toBe(true);
    expect(m.board.top + m.board.height / 2, 'its board below the wire').toBeGreaterThan(m.wireY);
    expect(m.legsBottom, 'its legs past the base').toBeGreaterThan(m.base);
    const text = (await contact(page).locator('[data-sign] text').allTextContents()).join(' ');
    expect(text.toLowerCase()).toBe(content.stops.contact.sign.toLowerCase());
    expect(await contact(page).locator('.ct-stripe-bg').evaluate((el) => getComputedStyle(el).fill)).toBe(await tokenRgb(page, 'signal'));
    expect(await contact(page).locator('.ct-stripe').first().evaluate((el) => getComputedStyle(el).fill)).toBe(await tokenRgb(page, 'ink'));
  });

  // @spec JOURNEY-CONTACT-DRAW-003, JOURNEY-CONTACT-DRAW-004, JOURNEY-CONTACT-DRAW-005
  test('centered, the slabs on the wire, at its share of the screen', async ({ page }) => {
    for (const [size, lo, hi] of [[WIDE, 0.42, 0.54], [TALL, 0.72, 0.84]] as const) {
      await reduced(page, size);
      const m = await box(contact(page).locator('[data-model]'));
      await expectNear(cx(m), size.width / 2, 2, 'centered');
      expect(m.width / size.width).toBeGreaterThanOrEqual(lo);
      expect(m.width / size.width).toBeLessThanOrEqual(hi);
      const front = await box(slab(page, 'embedding').locator('.ct-front'));
      await expectNear(cy(front), cy(await box(contact(page).locator('[data-wire]'))), 2, 'slabs on the wire');
    }
  });

  // @spec JOURNEY-CONTACT-DRAW-006
  test('the wire runs in from the left edge through the built slabs and stops before the unfinished ones', async ({ page }) => {
    await reduced(page);
    const wire = await box(contact(page).locator('[data-wire]'));
    const panel = await box(contact(page));
    await expectNear(wire.x, panel.x, 1, 'from the left edge');
    const built = await box(slab(page, 'feed-forward').last().locator('.ct-front'));
    const unfinished = await box(slab(page, 'unfinished').first());
    expect(wire.x + wire.width).toBeGreaterThan(built.x + built.width);
    expect(wire.x + wire.width).toBeLessThan(unfinished.x);
  });
});

test.describe('the tokens', () => {
  // @spec JOURNEY-CONTACT-TOKEN-002, JOURNEY-CONTACT-TOKEN-003
  test('accent chips in a column on the wire, between the built and unfinished slabs', async ({ page }) => {
    for (const size of [WIDE, TALL]) {
      await reduced(page, size);
      const chips = contact(page).locator('[data-token]');
      await expect(chips).toHaveText(['XxX', 'xX']);
      const accent = await tokenRgb(page, 'accent');
      const s = await chips.first().evaluate((el) => ({ bg: getComputedStyle(el).backgroundColor, border: getComputedStyle(el).borderTopColor, color: getComputedStyle(el).color, font: getComputedStyle(el).fontFamily }));
      expect(s).toEqual({ bg: await tokenRgb(page, 'surface'), border: accent, color: accent, font: expect.stringContaining('JetBrains Mono') });
      const a = await box(chips.nth(0)), b = await box(chips.nth(1));
      expect(a.y + a.height, 'in order, top to bottom').toBeLessThanOrEqual(b.y + 1);
      const wireY = cy(await box(contact(page).locator('[data-wire]')));
      await expectNear((a.y + b.y + b.height) / 2, wireY, 2, 'centered on the wire');
      const built = await box(slab(page, 'feed-forward').last());
      const unfinished = await box(slab(page, 'unfinished').first());
      for (const c of [a, b]) {
        expect(c.x, 'right of the built slabs').toBeGreaterThan(built.x + built.width - 1);
        expect(c.x + c.width, 'left of the unfinished slabs').toBeLessThan(unfinished.x + 1);
      }
    }
  });

  // @spec JOURNEY-CONTACT-TOKEN-004
  test('a name given at the chat re-forms the column', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await openJourney(page);
    await completeCalendar(page);
    await page.evaluate(() => document.querySelector('section[data-stop="chat"]')!.scrollIntoView());
    await settle(page);
    await completeChat(page, 'Mary Ann');
    await expect(contact(page).locator('[data-token]')).toHaveText(['XxX', 'x', ' XxX'], { useInnerText: false });
  });
});

test.describe('the animation', () => {
  // @spec JOURNEY-CONTACT-PLAY-003
  test('until the stop is reached, no token shows', async ({ page }) => {
    await passBothGates(page);
    await panInto(page, 'contact', 0.3);
    await expect(contact(page)).toHaveAttribute('data-tokens', 'waiting');
    for (const v of await contact(page).locator('[data-token]').evaluateAll((els) => els.map((e) => getComputedStyle(e).visibility))) expect(v).toBe('hidden');
  });

  // @spec JOURNEY-CONTACT-PLAY-001, JOURNEY-CONTACT-PLAY-002, JOURNEY-CONTACT-PLAY-004
  test('once reached, the tokens ride in from the left edge one by one, then the hold is done', async ({ page }) => {
    await passBothGates(page);
    const top = await stopTop(page, 'contact');
    type F = { hold: string; tokens: string; xs: (number | null)[] };
    const frames = await recordFrames<F>(page, 'contact', `
      return {
        hold: section.dataset.hold,
        tokens: section.dataset.tokens,
        xs: [...section.querySelectorAll('[data-token]')].map((c) => getComputedStyle(c).visibility === 'hidden' ? null : c.getBoundingClientRect().left + c.getBoundingClientRect().width / 2),
      };
    `, 3800, () => page.evaluate((y) => window.scrollTo(0, y), top));
    const first = (pred: (f: F & { t: number }) => boolean) => frames.find(pred)?.t ?? NaN;
    const reached = first((f) => f.hold === 'playing');
    const started = first((f) => f.tokens === 'playing');
    expect(started - reached, 'starts a moment after the stop is reached').toBeGreaterThanOrEqual(200);
    expect(started - reached).toBeLessThanOrEqual(500);
    const shown = [0, 1].map((i) => frames.find((f) => f.xs[i] !== null)!);
    expect(shown[0].xs[0]!, 'from the left edge').toBeLessThan(60);
    expect(shown[1].t - shown[0].t).toBeGreaterThanOrEqual(150);
    expect(shown[1].t - shown[0].t).toBeLessThanOrEqual(350);
    const done = first((f) => f.hold === 'done');
    const settled = first((f) => f.tokens === 'done');
    expect(done).toBeGreaterThanOrEqual(settled);
  });
});

test.describe('popup, text and modes', () => {
  // @spec JOURNEY-CONTACT-POPUP-001, JOURNEY-CONTACT-POPUP-002
  test('the transformer opens its popup and carries the highlight border', async ({ page }) => {
    await reduced(page);
    const control = contact(page).locator('[data-popup-control]');
    expect(await control.evaluate((el) => getComputedStyle(el).outlineColor)).toBe(await tokenRgb(page, 'highlight'));
    await control.click();
    await expect(contact(page).locator('[data-popup]')).toBeVisible();
  });

  // @spec JOURNEY-CONTACT-TEXT-001, JOURNEY-CONTACT-TEXT-002
  test('a title, a line and the two links, centered below the object and outside its control', async ({ page }) => {
    for (const size of [WIDE, TALL]) {
      await reduced(page, size);
      const text = contact(page).locator('[data-floating-text]');
      await expect(text.locator('h2')).toHaveText(content.stops.contact.label);
      await expect(text.locator('p').first()).toHaveText(content.stops.contact.line);
      await expect(text.locator('a[data-link="linkedin"]')).toHaveAttribute('href', content.links.linkedin.href);
      await expect(text.locator('a[data-link="email"]')).toHaveAttribute('href', content.links.email.href);
      expect(await contact(page).locator('[data-popup-control] a').count()).toBe(0);
      const t = await box(text), c = await box(contact(page).locator('[data-popup-control]'));
      await expectNear(cx(t), size.width / 2, 2, 'centered');
      expect(t.y).toBeGreaterThanOrEqual(c.y + c.height);
    }
  });

  // @spec JOURNEY-CONTACT-MODE-001
  test('reduced motion shows the tokens in their column', async ({ page }) => {
    await reduced(page);
    for (const v of await contact(page).locator('[data-token]').evaluateAll((els) => els.map((e) => getComputedStyle(e).visibility))) expect(v).toBe('visible');
  });
});

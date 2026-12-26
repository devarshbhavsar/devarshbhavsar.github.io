import { test, expect, type Page, type Locator } from '@playwright/test';
import { passBothGates, stop, stopTop, settle, expectNear, tokenRgb, recordFrames } from '../helpers';
import content from '../../../src/content/stops.json' with { type: 'json' };

/*
 * Contact stop markers:
 *   [data-sign]                   the construction sign (the main object)
 *   [data-sign-board]             its board; [data-stripes] the striped band; [data-legs] the legs
 *   [data-sign-words]             the words on the board; [data-contact-links] a[data-link="linkedin|email"]
 *   section[data-flash]           while the stripes flash (full motion)
 */

const WIDE = { width: 1280, height: 800 };
const TALL = { width: 390, height: 844 };
const contact = (page: Page) => stop(page, 'contact');
const box = async (l: Locator) => (await l.boundingBox())!;
const cx = (b: { x: number; width: number }) => b.x + b.width / 2;
const cy = (b: { y: number; height: number }) => b.y + b.height / 2;

async function reduced(page: Page, size = WIDE) {
  await page.setViewportSize(size);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  // Past both gates, so nothing holds the page back from this stop.
  await passBothGates(page);
  await contact(page).scrollIntoViewIfNeeded();
  await settle(page);
}

test.describe('the sign', () => {
  // @spec JOURNEY-CONTACT-DRAW-001
  test('a surface board with an ink outline, signal and ink stripes across its top, on two ink legs', async ({ page }) => {
    await reduced(page);
    const board = contact(page).locator('[data-sign-board]');
    const s = await board.evaluate((el) => ({ bg: getComputedStyle(el).backgroundColor, border: getComputedStyle(el).borderTopColor, radius: parseFloat(getComputedStyle(el).borderTopLeftRadius) }));
    expect(s.bg).toBe(await tokenRgb(page, 'surface'));
    expect(s.border).toBe(await tokenRgb(page, 'ink'));
    expect(s.radius).toBeGreaterThan(0);
    const stripes = await contact(page).locator('[data-stripes]').evaluate((el) => getComputedStyle(el).backgroundImage);
    for (const role of ['signal', 'ink']) expect(stripes).toContain(await tokenRgb(page, role));
    const b = await box(board), st = await box(contact(page).locator('[data-stripes]'));
    await expectNear(st.y, b.y, 4, 'stripes across the top');
    const legs = await box(contact(page).locator('[data-legs]'));
    expect(legs.y).toBeGreaterThanOrEqual(b.y + b.height - 2);
    expect(await contact(page).locator('[data-legs] path').evaluate((el) => getComputedStyle(el).stroke)).toBe(await tokenRgb(page, 'ink'));
  });

  // @spec JOURNEY-CONTACT-DRAW-003, JOURNEY-CONTACT-DRAW-004, JOURNEY-CONTACT-DRAW-005
  test('centered, the board on the wire, at its share of the screen', async ({ page }) => {
    for (const [size, lo, hi] of [[WIDE, 0.34, 0.46], [TALL, 0.74, 0.86]] as const) {
      await reduced(page, size);
      const sign = await box(contact(page).locator('[data-sign]'));
      const b = await box(contact(page).locator('[data-sign-board]'));
      const wire = await box(contact(page).locator('[data-wire]'));
      await expectNear(cx(sign), size.width / 2, 2, 'centered');
      await expectNear(cy(b), cy(wire), 2, 'the board on the wire');
      expect(b.width / size.width).toBeGreaterThanOrEqual(lo);
      expect(b.width / size.width).toBeLessThanOrEqual(hi);
    }
  });

  // @spec JOURNEY-CONTACT-DRAW-006
  test('the wire runs in from the left edge and ends behind the board', async ({ page }) => {
    await reduced(page);
    const wire = await box(contact(page).locator('[data-wire]'));
    const panel = await box(contact(page));
    const b = await box(contact(page).locator('[data-sign-board]'));
    await expectNear(wire.x, panel.x, 1, 'from the left edge');
    expect(wire.x + wire.width).toBeGreaterThan(b.x);
    expect(wire.x + wire.width).toBeLessThanOrEqual(b.x + b.width);
  });

  // @spec JOURNEY-CONTACT-DRAW-008
  test('nothing on the stage but the wire and the sign, and no text outside the sign', async ({ page }) => {
    await reduced(page);
    const stray = await contact(page).locator('.stage').evaluate((stage) =>
      [...stage.children].filter((c) => !c.matches('[data-wire], [data-sign], [data-popup]')).map((c) => c.className));
    expect(stray).toEqual([]);
    expect(await contact(page).locator('[data-floating-text], [data-token], [data-neuron]').count()).toBe(0);
  });
});

test.describe('words and links', () => {
  // @spec JOURNEY-CONTACT-TEXT-001
  test('the title, the line and the two links, centered on the board below the stripes', async ({ page }) => {
    for (const size of [WIDE, TALL]) {
      await reduced(page, size);
      const words = contact(page).locator('[data-sign-words]');
      await expect(words.locator('h2')).toHaveText(content.stops.contact.label);
      await expect(words.locator('p').first()).toHaveText(content.stops.contact.line);
      await expect(words.locator('a[data-link="linkedin"]')).toHaveAttribute('href', content.links.linkedin.href);
      await expect(words.locator('a[data-link="email"]')).toHaveAttribute('href', content.links.email.href);
      const b = await box(contact(page).locator('[data-sign-board]')), st = await box(contact(page).locator('[data-stripes]'));
      const h = await box(words.locator('h2')), p = await box(words.locator('p').first());
      const li = await box(words.locator('a[data-link="linkedin"]')), em = await box(words.locator('a[data-link="email"]'));
      expect(h.y).toBeGreaterThanOrEqual(st.y + st.height);
      expect(p.y).toBeGreaterThanOrEqual(h.y + h.height - 1);
      expect(li.y).toBeGreaterThanOrEqual(p.y + p.height - 1);
      await expectNear(li.y, em.y, 2, 'side by side');
      for (const r of [h, p, li, em]) {
        expect(r.x).toBeGreaterThanOrEqual(b.x);
        expect(r.x + r.width).toBeLessThanOrEqual(b.x + b.width);
        expect(r.y + r.height).toBeLessThanOrEqual(b.y + b.height);
      }
      await expectNear(cx(h), cx(b), 2, 'title centered');
      await expectNear((li.x + em.x + em.width) / 2, cx(b), 2, 'links centered');
      expect(await contact(page).locator('h2').evaluate((e) => parseFloat(getComputedStyle(e).fontSize))).toBeGreaterThan(
        await words.locator('p').first().evaluate((e) => parseFloat(getComputedStyle(e).fontSize)));
    }
  });

  // @spec JOURNEY-CONTACT-TEXT-002, JOURNEY-CONTACT-POPUP-001
  test('a link follows itself without opening the popup; the sign elsewhere opens it', async ({ page }) => {
    await reduced(page);
    expect(await contact(page).locator('[data-popup-control] a').count()).toBe(0);
    const link = contact(page).locator('a[data-link="linkedin"]');
    // The link is the element hit at its own middle, on top of the control.
    const hit = await link.evaluate((a) => { const r = a.getBoundingClientRect(); return document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2) === a; });
    expect(hit, 'the link is on top').toBe(true);
    await link.evaluate((a) => a.addEventListener('click', (e) => e.preventDefault()));
    await link.click();
    await expect(contact(page).locator('[data-popup]')).toBeHidden();
    // The board's middle, and a leg's area, open the popup.
    const b = await box(contact(page).locator('[data-sign-board]'));
    await page.mouse.click(b.x + 20, b.y + b.height / 2);
    await expect(contact(page).locator('[data-popup]')).toBeVisible();
  });
});

test.describe('the flash', () => {
  // @spec JOURNEY-CONTACT-PLAY-001, JOURNEY-CONTACT-PLAY-004
  test('once reached, the stripes flash once, a moment later, then the hold is done', async ({ page }) => {
    await passBothGates(page);
    const top = await stopTop(page, 'contact');
    type F = { hold: string; flash: boolean };
    const frames = await recordFrames<F>(page, 'contact', `return { hold: section.dataset.hold, flash: section.hasAttribute('data-flash') };`,
      2200, () => page.evaluate((y) => window.scrollTo(0, y), top));
    const first = (pred: (f: F & { t: number }) => boolean) => frames.find(pred)?.t ?? NaN;
    const reached = first((f) => f.hold === 'playing');
    const flashOn = first((f) => f.flash);
    const flashOff = frames.find((f) => f.t > flashOn && !f.flash)?.t ?? NaN;
    expect(flashOn - reached, 'a moment after the stop is reached').toBeGreaterThanOrEqual(200);
    expect(flashOn - reached).toBeLessThanOrEqual(500);
    expect(frames.filter((f) => f.t > flashOff).some((f) => f.flash), 'once').toBe(false);
    expect(first((f) => f.hold === 'done')).toBeGreaterThanOrEqual(flashOff - 20);
  });
});

test.describe('popup and modes', () => {
  // @spec JOURNEY-CONTACT-POPUP-002
  test('one highlight border around the whole sign, board and legs', async ({ page }) => {
    await reduced(page);
    const control = contact(page).locator('[data-popup-control]');
    expect(await control.evaluate((el) => getComputedStyle(el).outlineColor)).toBe(await tokenRgb(page, 'highlight'));
    const c = await box(control), b = await box(contact(page).locator('[data-sign-board]')), legs = await box(contact(page).locator('[data-legs]'));
    expect(c.x).toBeLessThanOrEqual(b.x);
    expect(c.y).toBeLessThanOrEqual(b.y);
    expect(c.x + c.width).toBeGreaterThanOrEqual(b.x + b.width);
    expect(c.y + c.height).toBeGreaterThanOrEqual(legs.y + legs.height);
  });

  // @spec JOURNEY-CONTACT-MODE-001
  test('reduced motion shows the sign with its words and links, and no flash', async ({ page }) => {
    await reduced(page);
    await expect(contact(page).locator('[data-sign-words] h2')).toBeVisible();
    await expect(contact(page).locator('a[data-link="email"]')).toBeVisible();
    await page.waitForTimeout(900);
    expect(await contact(page).evaluate((el) => el.hasAttribute('data-flash'))).toBe(false);
  });
});

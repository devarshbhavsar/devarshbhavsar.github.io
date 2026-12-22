import { test, expect, type Page } from '@playwright/test';
import { openJourney, completeCalendar, completeChat, stopTop, stopMaxScroll, scrollY, settle, expectNear, type StopId } from '../helpers';

/*
 * Markers: [data-continue-pill] the "Scroll to continue" button.
 */
const pill = (page: Page) => page.locator('[data-continue-pill]');

/** Where each stop's catch point is: its share of the stretch for scrubbed stops, its start for hold stops. */
const CATCH_AT: Partial<Record<StopId, number>> = { laptop: 0.6, event: 0.55 };
async function catchY(page: Page, id: StopId) {
  const top = await stopTop(page, id);
  const max = await stopMaxScroll(page, id);
  return Math.ceil(top + (CATCH_AT[id] ?? 0) * (max - top));
}
async function goTo(page: Page, y: number) {
  await page.evaluate((to) => window.scrollTo(0, to), y);
  await settle(page, 150);
}
const shown = (page: Page) =>
  pill(page).evaluate((el) => {
    const c = getComputedStyle(el);
    return c.display !== 'none' && c.visibility !== 'hidden' && parseFloat(c.opacity) > 0.5;
  });

async function tokenRgb(page: Page, token: string) {
  return page.evaluate((t) => {
    const probe = document.createElement('span');
    probe.style.color = `var(--${t})`;
    document.body.append(probe);
    const c = getComputedStyle(probe).color;
    probe.remove();
    return c;
  }, token);
}

test.describe('the scroll-to-continue pill', () => {
  // @spec JOURNEY-FLOW-PILL-001
  test('resting on a stop point shows the pill at the bottom center after a moment', async ({ page }) => {
    await openJourney(page);
    await completeCalendar(page);
    await goTo(page, (await catchY(page, 'event')) + 0);
    const t0 = Date.now();
    await expect.poll(() => shown(page), { timeout: 2000 }).toBe(true);
    expect(Date.now() - t0, 'after a moment, not at once').toBeGreaterThanOrEqual(150);
    const b = (await pill(page).boundingBox())!;
    const v = page.viewportSize()!;
    await expectNear(b.x + b.width / 2, v.width / 2, 2, 'centered');
    expect(v.height - (b.y + b.height), 'near the bottom').toBeLessThan(80);
    expect(b.y + b.height).toBeLessThanOrEqual(v.height);
  });

  // @spec JOURNEY-FLOW-PILL-002
  test('no pill on the calendar, the unanswered chat or the last stop; it shows on the chat once answered', async ({ page }) => {
    await openJourney(page);
    await page.waitForTimeout(900);
    expect(await shown(page), 'calendar').toBe(false);
    await completeCalendar(page);
    await goTo(page, await catchY(page, 'chat'));
    await page.waitForTimeout(900);
    expect(await shown(page), 'unanswered chat').toBe(false);
    await completeChat(page, 'Sam');
    await expect.poll(() => shown(page), { timeout: 2000 }).toBe(true);
    await goTo(page, await catchY(page, 'contact'));
    await page.waitForTimeout(900);
    expect(await shown(page), 'contact').toBe(false);
  });

  // @spec JOURNEY-FLOW-PILL-003
  test('moving off the stop point hides the pill within 0.2 seconds', async ({ page }) => {
    await openJourney(page);
    await completeCalendar(page);
    await goTo(page, await catchY(page, 'event'));
    await expect.poll(() => shown(page), { timeout: 2000 }).toBe(true);
    await page.evaluate(() => window.scrollBy(0, 200));
    await page.waitForTimeout(250);
    expect(await shown(page)).toBe(false);
  });

  // @spec JOURNEY-FLOW-PILL-004
  test('clicking the pill glides one stop, like one swipe', async ({ page }) => {
    await openJourney(page);
    await completeCalendar(page);
    await settle(page);
    await expectNear(await scrollY(page), await catchY(page, 'laptop'), 2, 'starts at the laptop');
    await expect.poll(() => shown(page), { timeout: 2000 }).toBe(true);
    await pill(page).click();
    await settle(page);
    await expectNear(await scrollY(page), await catchY(page, 'event'), 2, 'one stop on');
  });

  // @spec JOURNEY-FLOW-PILL-005
  test('the pill is a button named "Scroll to continue" that works from the keyboard', async ({ page }) => {
    await openJourney(page);
    await completeCalendar(page);
    await settle(page);
    await expect.poll(() => shown(page), { timeout: 2000 }).toBe(true);
    await expect(pill(page)).toHaveRole('button');
    await expect(pill(page)).toHaveAccessibleName('Scroll to continue');
    await pill(page).focus();
    await page.keyboard.press('Enter');
    await settle(page);
    await expectNear(await scrollY(page), await catchY(page, 'event'), 2, 'one stop on');
  });

  // @spec JOURNEY-FLOW-PILL-006
  test('no pill in reduced motion or without JavaScript', async ({ page, browser }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await openJourney(page);
    await completeCalendar(page);
    for (const id of ['laptop', 'event'] as const) {
      await goTo(page, await stopTop(page, id));
      await page.waitForTimeout(800);
      expect(await shown(page), id).toBe(false);
    }
    const context = await browser.newContext({ javaScriptEnabled: false });
    const plain = await context.newPage();
    await plain.goto('/');
    await expect(plain.locator('[data-continue-pill]:visible')).toHaveCount(0);
    await context.close();
  });

  // @spec JOURNEY-FLOW-PILL-007
  test('the pill is a slightly see-through white with ink outline, words and chevron', async ({ page }) => {
    await openJourney(page);
    await completeCalendar(page);
    await settle(page);
    await expect.poll(() => shown(page), { timeout: 2000 }).toBe(true);
    const c = await pill(page).evaluate((el) => {
      const face = el.querySelector<HTMLElement>('[data-pill-face]')!;
      const chevron = el.querySelector('[data-pill-chevron] path')!;
      // Resolve the fill to plain numbers through a canvas, whatever color syntax it uses.
      const ctx = document.createElement('canvas').getContext('2d')!;
      ctx.fillStyle = getComputedStyle(face).backgroundColor;
      ctx.fillRect(0, 0, 1, 1);
      const [r, g, b, a] = ctx.getImageData(0, 0, 1, 1).data;
      return { rgb: `rgb(${r}, ${g}, ${b})`, alpha: a / 255, fg: getComputedStyle(face).color, outline: getComputedStyle(face).borderTopColor, chevron: getComputedStyle(chevron).stroke };
    });
    const ink = await tokenRgb(page, 'ink');
    expect(c.rgb).toBe(await tokenRgb(page, 'surface'));
    expect(c.alpha).toBeGreaterThanOrEqual(0.74);
    expect(c.alpha).toBeLessThanOrEqual(0.91);
    expect(c.fg).toBe(ink);
    expect(c.outline).toBe(ink);
    expect(c.chevron).toBe(ink);
  });

  // @spec JOURNEY-FLOW-PILL-008
  test('the chevron sits inside the pill, below the words', async ({ page }) => {
    await openJourney(page);
    await completeCalendar(page);
    await settle(page);
    await expect.poll(() => shown(page), { timeout: 2000 }).toBe(true);
    const face = (await pill(page).locator('[data-pill-face]').boundingBox())!;
    const words = (await pill(page).locator('[data-pill-words]').boundingBox())!;
    const chevron = (await pill(page).locator('[data-pill-chevron]').boundingBox())!;
    expect(chevron.y, 'below the words').toBeGreaterThanOrEqual(words.y + words.height - 1);
    expect(chevron.x >= face.x && chevron.x + chevron.width <= face.x + face.width, 'inside horizontally').toBe(true);
    expect(chevron.y >= face.y && chevron.y + chevron.height <= face.y + face.height + 1, 'inside vertically').toBe(true);
  });

});


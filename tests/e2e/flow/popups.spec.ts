import { test, expect, type Page } from '@playwright/test';
import { openJourney, completeCalendar, passBothGates, stop, stopTop, goToStop, progress, scrollY, settle, gestureScroll, WITH_POPUP, SCRUBBED, type StopId } from '../helpers';

const control = (page: Page, id: StopId) => stop(page, id).locator('[data-popup-control]');
const popup = (page: Page, id: StopId) => stop(page, id).locator('[data-popup]');

async function goTo(page: Page, id: StopId) {
  await goToStop(page, id);
  await settle(page);
}

test.describe('popups', () => {
  // @spec JOURNEY-FLOW-POPUP-001
  test('each stop from the laptop to the airport has a popup control: a Tab-reachable button named for its role', async ({ page }) => {
    await passBothGates(page);
    for (const id of ['calendar', 'contact'] as StopId[]) expect(await stop(page, id).locator('[data-popup-control]').count(), id).toBe(0);
    for (const id of WITH_POPUP) {
      const button = control(page, id);
      await expect(button, id).toHaveCount(1);
      expect(await button.evaluate((el) => el.tagName), id).toBe('BUTTON');
      expect(await button.evaluate((el) => (el as HTMLElement).tabIndex), `${id} tabbable`).toBeGreaterThanOrEqual(0);
      const role = (await popup(page, id).locator('[data-popup-title]').textContent())!.trim();
      expect(role.length, `${id} popup title`).toBeGreaterThan(0);
      await expect(button, id).toHaveAccessibleName(new RegExp(role.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')));
    }
  });

  // @spec JOURNEY-FLOW-POPUP-002
  test('a popup opens only from its stop’s popup control', async ({ page }) => {
    await passBothGates(page);
    await goTo(page, 'buckets');
    await expect(popup(page, 'buckets')).toBeHidden();
    await stop(page, 'buckets').locator('[data-floating-text]').click();
    await expect(popup(page, 'buckets')).toBeHidden();
    await control(page, 'buckets').click();
    await expect(popup(page, 'buckets')).toBeVisible();
  });

  // @spec JOURNEY-FLOW-POPUP-002
  test('on the chat stop, the popup control is the ⓘ badge and typing a name never opens it', async ({ page }) => {
    await openJourney(page);
    await completeCalendar(page);
    await goTo(page, 'chat');
    await stop(page, 'chat').locator('[data-chat-name]').click();
    await page.keyboard.type('Sam');
    await expect(popup(page, 'chat')).toBeHidden();
    await expect(control(page, 'chat')).toHaveAttribute('data-badge', '');
  });

  // @spec JOURNEY-FLOW-POPUP-003
  test('while a popup is open the page behind it does not scroll', async ({ page }) => {
    await passBothGates(page);
    await goTo(page, 'machine');
    const y = await scrollY(page);
    await control(page, 'machine').click();
    await gestureScroll(page, 800, 'mouse');
    await page.keyboard.press('PageDown');
    await page.waitForTimeout(300);
    expect(await scrollY(page)).toBe(y);
  });

  // @spec JOURNEY-FLOW-POPUP-003
  test('a popup taller than the screen scrolls on its own', async ({ page }) => {
    await passBothGates(page);
    await page.setViewportSize({ width: 360, height: 300 });
    await goTo(page, 'machine');
    await control(page, 'machine').click();
    const card = popup(page, 'machine');
    const box = await card.boundingBox();
    expect(box!.height).toBeLessThanOrEqual(300);
    expect(await card.evaluate((el) => getComputedStyle(el).overflowY)).toMatch(/auto|scroll/);
  });

  // @spec JOURNEY-FLOW-POPUP-004
  test('opening and closing a popup leaves the scroll position and progress unchanged', async ({ page }) => {
    await passBothGates(page);
    await page.evaluate((y) => window.scrollTo(0, y + 60), await stopTop(page, 'buckets'));
    await settle(page);
    const y = await scrollY(page);
    const before = await Promise.all(SCRUBBED.map((id) => progress(page, id)));

    await control(page, 'buckets').click();
    await expect(popup(page, 'buckets')).toBeVisible();
    expect(await scrollY(page)).toBe(y);
    expect(await Promise.all(SCRUBBED.map((id) => progress(page, id)))).toEqual(before);

    await popup(page, 'buckets').locator('[data-popup-close]').click();
    await expect(popup(page, 'buckets')).toBeHidden();
    expect(await scrollY(page)).toBe(y);
    expect(await Promise.all(SCRUBBED.map((id) => progress(page, id)))).toEqual(before);
  });

  // @spec JOURNEY-FLOW-POPUP-005
  test('keyboard focus stays inside an open popup', async ({ page }) => {
    await passBothGates(page);
    await goTo(page, 'airport');
    await control(page, 'airport').click();
    for (let i = 0; i < 8; i++) {
      await page.keyboard.press(i % 3 === 2 ? 'Shift+Tab' : 'Tab');
      const inside = await popup(page, 'airport').evaluate((el) => el.contains(document.activeElement));
      expect(inside, `focus inside after press ${i}`).toBe(true);
    }
  });

  // @spec JOURNEY-FLOW-POPUP-006
  test('a popup closes from its close control, Escape, or a click outside the card', async ({ page }) => {
    await passBothGates(page);
    await goTo(page, 'event');

    await control(page, 'event').click();
    await popup(page, 'event').locator('[data-popup-close]').click();
    await expect(popup(page, 'event')).toBeHidden();

    await control(page, 'event').click();
    await page.keyboard.press('Escape');
    await expect(popup(page, 'event')).toBeHidden();

    await control(page, 'event').click();
    await page.mouse.click(5, 5);
    await expect(popup(page, 'event')).toBeHidden();
  });

  // @spec JOURNEY-FLOW-POPUP-007
  test('closing a popup returns focus to the control that opened it', async ({ page }) => {
    await passBothGates(page);
    await goTo(page, 'airport');
    await control(page, 'airport').click();
    await page.keyboard.press('Escape');
    expect(await control(page, 'airport').evaluate((el) => el === document.activeElement)).toBe(true);
  });

  // @spec JOURNEY-FLOW-POPUP-008
  test('without JavaScript, popups open and close from their controls', async ({ browser }) => {
    const context = await browser.newContext({ javaScriptEnabled: false });
    const page = await context.newPage();
    await page.goto('/');
    for (const id of ['laptop', 'chat', 'airport'] as StopId[]) {
      await expect(popup(page, id), id).toBeHidden();
      await control(page, id).click();
      await expect(popup(page, id), id).toBeVisible();
      await popup(page, id).locator('[data-popup-close]').click();
      await expect(popup(page, id), id).toBeHidden();
    }
    await context.close();
  });
});

import { test, expect } from '@playwright/test';
import { passBothGates, stop, stopTop, progress, scrollY, settle, expectNear } from '../helpers';

test.describe('resizing', () => {
  // @spec JOURNEY-FLOW-RESIZE-001
  test('resizing keeps the visitor at the same stop and progress', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await passBothGates(page);
    const top = await stopTop(page, 'machine');
    const stretch = await stop(page, 'machine').evaluate((el) => el.offsetHeight - window.innerHeight);
    await page.evaluate((y) => window.scrollTo(0, y), top + stretch * 0.5);
    await settle(page);
    const before = await progress(page, 'machine');

    await page.setViewportSize({ width: 390, height: 844 });
    await page.waitForTimeout(300);
    await settle(page);

    const inView = await page.evaluate(() => {
      const mid = window.innerHeight / 2;
      return [...document.querySelectorAll('section[data-stop]')]
        .find((s) => { const r = s.getBoundingClientRect(); return r.top <= mid && r.bottom >= mid; })
        ?.getAttribute('data-stop');
    });
    expect(inView).toBe('machine');
    await expectNear(await progress(page, 'machine'), before, 0.05, 'progress kept');
  });
});

test.describe('reloading', () => {
  // @spec JOURNEY-FLOW-RELOAD-001
  test('a reload starts at the top on the calendar with both gates uncompleted', async ({ page }) => {
    await passBothGates(page, 'Sam');
    await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight / 2));
    await settle(page);

    await page.reload();
    await page.waitForSelector('html[data-ready]');
    expect(await scrollY(page)).toBe(0);
    await expect(stop(page, 'calendar')).toHaveAttribute('data-gate', 'open');
    await expect(stop(page, 'chat')).toHaveAttribute('data-gate', 'open');
  });
});


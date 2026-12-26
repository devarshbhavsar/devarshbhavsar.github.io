import { test, expect } from '@playwright/test';
import { passBothGates, stop, stopTop, stopMaxScroll, progress, settle, expectNear, SCRUBBED } from '../helpers';

test.describe('stop kinds, full motion', () => {
  // @spec JOURNEY-FLOW-KIND-001
  test('a scrubbed stop’s progress follows the scroll position through its stretch', async ({ page }) => {
    await passBothGates(page);
    for (const id of SCRUBBED) {
      const top = await stopTop(page, id);
      const stretch = (await stopMaxScroll(page, id)) - top;
      // A stop one screen long has no stretch of its own to follow.
      if (stretch < 1) continue;

      await page.evaluate((y) => window.scrollTo(0, y), top);
      await settle(page);
      await expectNear(await progress(page, id), 0, 0.05, `${id} at start`);

      await page.evaluate((y) => window.scrollTo(0, y), top + stretch / 2);
      await settle(page);
      await expectNear(await progress(page, id), 0.5, 0.1, `${id} halfway`);

      await page.evaluate((y) => window.scrollTo(0, y), top + stretch);
      await settle(page);
      await expectNear(await progress(page, id), 1, 0.05, `${id} at end`);
    }
  });

  // @spec JOURNEY-FLOW-KIND-002
  test('scrolling up within a scrubbed stop lowers its progress', async ({ page }) => {
    await passBothGates(page);
    const top = await stopTop(page, 'lineage');
    const stretch = (await stopMaxScroll(page, 'lineage')) - top;

    await page.evaluate((y) => window.scrollTo(0, y), top + stretch * 0.8);
    await settle(page);
    const before = await progress(page, 'lineage');

    await page.evaluate((y) => window.scrollTo(0, y), top + stretch * 0.3);
    await settle(page);
    expect(await progress(page, 'lineage')).toBeLessThan(before);
  });

  // @spec JOURNEY-FLOW-KIND-003
  test('each scrubbed stop’s stretch is sized from the scroll length it declares', async ({ page }) => {
    await passBothGates(page);
    const viewportHeight = await page.evaluate(() => window.innerHeight);
    for (const id of SCRUBBED) {
      const declared = Number(await stop(page, id).getAttribute('data-scroll-length'));
      expect(declared, `${id} declares a scroll length`).toBeGreaterThan(0);
      // The stretch of scroll the stop takes: from its start to one screen past its end.
      const height = (await stopMaxScroll(page, id)) - (await stopTop(page, id)) + viewportHeight;
      await expectNear(height, declared * viewportHeight, 2, `${id} stretch`);
    }
  });

  // @spec JOURNEY-FLOW-KIND-004
  test('a hold stop plays its interaction at its own pace once reached, without further scrolling', async ({ page }) => {
    await passBothGates(page);
    const contact = stop(page, 'contact');
    await expect(contact).toHaveAttribute('data-kind', 'hold');
    await expect(contact).not.toHaveAttribute('data-progress', /.*/);

    await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
    await settle(page);
    const yWhenReached = await page.evaluate(() => window.scrollY);
    await expect(contact).toHaveAttribute('data-hold', 'done', { timeout: 10_000 });
    expect(await page.evaluate(() => window.scrollY)).toBe(yWhenReached);
  });
});

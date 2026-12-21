import { test, expect } from '@playwright/test';
import { openJourney, stop, progress, settle, completeCalendar, STOPS, SCRUBBED, WITH_POPUP, finishedAt } from '../helpers';

test.describe('choosing a mode', () => {
  // @spec JOURNEY-FLOW-MODE-001
  test('JavaScript running without a reduced-motion request uses full-motion mode', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await openJourney(page);
    await expect(page.locator('html')).toHaveAttribute('data-mode', 'full');
  });

  // @spec JOURNEY-FLOW-MODE-002
  test('JavaScript running with a reduced-motion request uses reduced-motion mode', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await openJourney(page);
    await expect(page.locator('html')).toHaveAttribute('data-mode', 'reduced');
  });

  // @spec JOURNEY-FLOW-MODE-003
  test('changing the motion setting after load keeps the mode until reload', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await openJourney(page);
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.waitForTimeout(300);
    await expect(page.locator('html')).toHaveAttribute('data-mode', 'full');

    await page.reload();
    await page.waitForSelector('html[data-ready]');
    await expect(page.locator('html')).toHaveAttribute('data-mode', 'reduced');
  });
});

test.describe('reduced-motion mode', () => {
  // @spec JOURNEY-FLOW-MODE-004
  test('each stop shows its finished picture', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await openJourney(page);
    for (const id of SCRUBBED) {
      expect(await progress(page, id), id).toBe(finishedAt(id));
    }
  });

  // @spec JOURNEY-FLOW-MODE-005
  test('scrolling does not animate any scene', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await openJourney(page);
    await completeCalendar(page);
    for (const y of [200, 900, 1600]) {
      await page.evaluate((top) => window.scrollBy(0, top), y);
      await settle(page);
      expect(await progress(page, 'event')).toBe(finishedAt('event'));
    }
  });
});

test.describe('no-script presentation', () => {
  // @spec JOURNEY-FLOW-MODE-006
  test('without JavaScript every stop is present, in order, with its picture and text', async ({ browser }) => {
    const context = await browser.newContext({ javaScriptEnabled: false });
    const page = await context.newPage();
    await page.goto('/');
    const ids = await page.locator('section[data-stop]').evaluateAll((els) => els.map((e) => e.getAttribute('data-stop')));
    expect(ids).toEqual([...STOPS]);
    for (const id of STOPS) {
      await expect(stop(page, id), id).toBeVisible();
      expect((await stop(page, id).innerText()).trim().length, `${id} text`).toBeGreaterThan(0);
    }
    await context.close();
  });

  // @spec JOURNEY-FLOW-MODE-007
  test('without JavaScript the visitor is shown as Guest', async ({ browser }) => {
    const context = await browser.newContext({ javaScriptEnabled: false });
    const page = await context.newPage();
    await page.goto('/');
    const names = page.locator('[data-visitor="name"]');
    const masked = page.locator('[data-visitor="masked-name"]');
    expect(await masked.count(), 'some stop shows the masked name').toBeGreaterThan(0);
    for (const text of await names.allInnerTexts()) expect(text.trim()).toBe('Guest');
    for (const text of await masked.allInnerTexts()) expect(text.trim()).toBe('XxXxX');
    await context.close();
  });

  // @spec JOURNEY-FLOW-MODE-008
  test('the built HTML contains every stop’s text, including its popup', async ({ browser, request }) => {
    const html = await (await request.get('/')).text();
    const context = await browser.newContext({ javaScriptEnabled: false });
    const page = await context.newPage();
    await page.setContent(html);
    for (const id of STOPS) {
      const section = page.locator(`section[data-stop="${id}"]`);
      expect(await section.count(), `${id} section in built HTML`).toBe(1);
      expect((await section.textContent())!.trim().length, `${id} text`).toBeGreaterThan(0);
    }
    for (const id of WITH_POPUP) {
      const popup = page.locator(`section[data-stop="${id}"] [data-popup]`);
      expect(await popup.count(), `${id} popup in built HTML`).toBe(1);
      expect((await popup.textContent())!.trim().length, `${id} popup text`).toBeGreaterThan(0);
    }
    await context.close();
  });
});

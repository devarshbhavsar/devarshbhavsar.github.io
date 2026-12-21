import { test, expect, type Page } from '@playwright/test';
import { stop } from '../helpers';

/** Delay (or fail) every script the build emits, which includes flow's.
 *  Tests navigate with waitUntil 'commit' because a delayed module script also delays the load event. */
async function holdScripts(page: Page, opts: { delayMs?: number; fail?: boolean }) {
  await page.route('**/_astro/*.js', async (route) => {
    if (opts.fail) return route.abort();
    await new Promise((r) => setTimeout(r, opts.delayMs ?? 0));
    await route.continue();
  });
}

test.describe('loading', () => {
  // @spec JOURNEY-FLOW-LOAD-001
  test('while flow is not ready, a loader shows in place of the journey', async ({ page }) => {
    await holdScripts(page, { delayMs: 2000 });
    await page.goto('/', { waitUntil: 'commit' });
    await expect(page.locator('[data-loader]')).toBeVisible();
    await expect(stop(page, 'calendar')).toBeHidden();

    await page.waitForSelector('html[data-ready]', { timeout: 6000 });
    await expect(page.locator('[data-loader]')).toBeHidden();
    await expect(stop(page, 'calendar')).toBeVisible();
  });

  // @spec JOURNEY-FLOW-LOAD-002
  test('without JavaScript the loader never shows', async ({ browser }) => {
    const context = await browser.newContext({ javaScriptEnabled: false });
    const page = await context.newPage();
    await page.goto('/');
    await expect(page.locator('[data-loader]')).toBeHidden();
    await expect(stop(page, 'calendar')).toBeVisible();
    await context.close();
  });

  // @spec JOURNEY-FLOW-LOAD-003
  test('if flow is not ready after 8 seconds, the no-script presentation replaces the loader', async ({ page }) => {
    test.setTimeout(30_000);
    await holdScripts(page, { delayMs: 15_000 });
    await page.goto('/', { waitUntil: 'commit' });
    await page.waitForTimeout(7000);
    await expect(page.locator('[data-loader]')).toBeVisible();

    await expect(page.locator('html')).toHaveAttribute('data-mode', 'noscript', { timeout: 2500 });
    await expect(page.locator('[data-loader]')).toBeHidden();
    await expect(stop(page, 'contact')).toBeVisible();
  });

  // @spec JOURNEY-FLOW-LOAD-004
  test('if flow’s script fails to load, the no-script presentation replaces the loader', async ({ page }) => {
    await holdScripts(page, { fail: true });
    await page.goto('/');
    await expect(page.locator('html')).toHaveAttribute('data-mode', 'noscript', { timeout: 3000 });
    await expect(page.locator('[data-loader]')).toBeHidden();
    await expect(stop(page, 'calendar')).toBeVisible();
  });

  // @spec JOURNEY-FLOW-LOAD-006
  test('after falling back, the page stays in the no-script presentation even if flow becomes ready', async ({ page }) => {
    test.setTimeout(30_000);
    await holdScripts(page, { delayMs: 9000 });
    await page.goto('/', { waitUntil: 'commit' });
    await expect(page.locator('html')).toHaveAttribute('data-mode', 'noscript', { timeout: 9000 });
    await page.waitForTimeout(4000);
    await expect(page.locator('html')).toHaveAttribute('data-mode', 'noscript');
    await expect(page.locator('html')).not.toHaveAttribute('data-ready', /.*/);
  });

  // @spec JOURNEY-FLOW-LOAD-005
  test.fixme('the interactive calendar replaces the loader within 2.5 s on Lighthouse’s mobile profile (Lighthouse check)', async () => {
    // Measured with a Lighthouse run against the built site, not in this suite.
    // The build-and-deploy design will decide where that run lives.
  });
});

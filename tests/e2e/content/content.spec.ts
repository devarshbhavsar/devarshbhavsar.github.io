import { test, expect, type Page } from '@playwright/test';
import { passBothGates, stop, goToStop, tokenRgb, WITH_POPUP, type StopId } from '../helpers';
import content from '../../../src/content/stops.json' with { type: 'json' };

/*
 * Popup story markers, inside [data-popup]:
 *   [data-story-summary]     the summary paragraph
 *   [data-story-results] li  the results
 *   [data-story-built]       the "Built with" line; its label in <strong>, the entries in [data-story-tools]
 */

type Story = { summary: string; results: string[]; builtWith: string[] };
const story = (id: StopId) => (content.stops as unknown as Record<string, { story: Story }>)[id].story;
const popup = (page: Page, id: StopId) => stop(page, id).locator('[data-popup]');

test.describe('popup stories', () => {
  // @spec CONTENT-POPUP-003
  test('each popup shows its story below its title: summary, results, then Built with', async ({ page }) => {
    await passBothGates(page);
    for (const id of WITH_POPUP) {
      await goToStop(page, id);
      await stop(page, id).locator('[data-popup-control]').click();
      const p = popup(page, id), s = story(id);
      await expect(p.locator('[data-story-summary]'), id).toHaveText(s.summary);
      await expect(p.locator('[data-story-results] li'), id).toHaveText(s.results);
      if (s.builtWith.length) {
        await expect(p.locator('[data-story-built]'), id).toHaveText(`${content.ui.builtWith} ${s.builtWith.join(', ')}`);
      } else {
        await expect(p.locator('[data-story-built]'), id).toHaveCount(0);
      }
      if (!s.results.length) await expect(p.locator('[data-story-results]'), id).toHaveCount(0);
      // In order, below the title.
      const ys = await p.evaluate((el) => ['[data-popup-title]', '[data-story-summary]', '[data-story-results]', '[data-story-built]']
        .map((q) => el.querySelector(q)?.getBoundingClientRect().top ?? null));
      const present = ys.filter((y): y is number => y !== null);
      expect(present, id).toEqual([...present].sort((a, b) => a - b));
      await page.keyboard.press('Escape');
    }
  });

  // @spec VISUAL-POPUP-004
  test('title and summary in ink, the Built with label bold in ink, its entries in ink-muted', async ({ page }) => {
    await passBothGates(page);
    await goToStop(page, 'buckets');
    await stop(page, 'buckets').locator('[data-popup-control]').click();
    const p = popup(page, 'buckets');
    const st = (q: string) => p.locator(q).evaluate((e) => ({ color: getComputedStyle(e).color, weight: Number(getComputedStyle(e).fontWeight) }));
    const ink = await tokenRgb(page, 'ink'), muted = await tokenRgb(page, 'ink-muted');
    expect((await st('[data-popup-title]')).color).toBe(ink);
    expect((await st('[data-story-summary]')).color).toBe(ink);
    const label = await st('[data-story-built] strong');
    expect(label.color).toBe(ink);
    expect(label.weight).toBeGreaterThanOrEqual(700);
    expect((await st('[data-story-tools]')).color).toBe(muted);
  });
});

test.describe('links', () => {
  // @spec CONTENT-LINK-001, CONTENT-LINK-002
  test('LinkedIn opens in a new tab, cut off from the site; the resume opens in place, wherever shown', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto('/');
    const links = await page.locator('a[data-link]').evaluateAll((as) =>
      as.map((a) => ({ key: a.getAttribute('data-link'), target: a.getAttribute('target'), rel: a.getAttribute('rel') ?? '' })));
    const where = (k: string) => links.filter((l) => l.key === k);
    // Shown on the calendar's sidebar and on the contact stop's sign.
    expect(where('linkedin').length).toBeGreaterThanOrEqual(2);
    for (const l of where('linkedin')) { expect(l.target).toBe('_blank'); expect(l.rel).toContain('noopener'); }
    for (const l of where('resume')) expect(l.target, l.key!).toBeNull();
  });
});

test.describe('no email', () => {
  // @spec CONTENT-LINK-003
  test('the site shows no email link and no email address, with or without JavaScript', async ({ page, request }) => {
    const html = await (await request.get('/')).text();
    expect(html).not.toMatch(/mailto:/i);
    expect(html).not.toMatch(/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/);
    await page.goto('/');
    expect(await page.locator('a[href^="mailto:"], a[data-link="email"]').count()).toBe(0);
  });
});

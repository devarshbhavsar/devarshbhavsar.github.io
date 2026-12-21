import { test, expect } from '@playwright/test';
import { passBothGates, completeChat, settle } from '../helpers';

test.describe('stops follow the visitor interface', () => {
  // @spec JOURNEY-VISITOR-API-004
  test('stops already passed show a name changed later', async ({ page }) => {
    await passBothGates(page, 'Sam');
    const masked = page.locator('[data-visitor="masked-name"]');
    expect(await masked.count()).toBeGreaterThan(0);
    for (const text of await masked.allInnerTexts()) expect(text.trim()).toBe('XxX');

    await page.evaluate(() => {
      const chat = document.querySelector('section[data-stop="chat"]')!;
      window.scrollTo(0, chat.getBoundingClientRect().top + window.scrollY);
    });
    await settle(page);
    await completeChat(page, 'Priya');

    for (const text of await masked.allInnerTexts()) expect(text.trim()).toBe('XxXxX');
    for (const text of await page.locator('[data-visitor="name"]').allInnerTexts()) expect(text.trim()).toBe('Priya');
  });
});

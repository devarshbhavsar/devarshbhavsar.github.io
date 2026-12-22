import { test, expect } from '@playwright/test';
import { openJourney, completeCalendar, completeChat, settle } from '../helpers';

test.describe('stops follow the visitor interface', () => {
  // @spec JOURNEY-VISITOR-API-004
  test('stops already on the page show the name once it changes', async ({ page }) => {
    await openJourney(page);
    await completeCalendar(page);
    const masked = page.locator('[data-visitor="masked-name"]');
    expect(await masked.count()).toBeGreaterThan(0);
    // Before the chat, every stop shows the visitor as Guest.
    for (const text of await masked.allInnerTexts()) expect(text.trim()).toBe('XxXxX');

    await page.evaluate(() => {
      const chat = document.querySelector('section[data-stop="chat"]')!;
      window.scrollTo(0, chat.getBoundingClientRect().top + window.scrollY);
    });
    await settle(page);
    await completeChat(page, 'Sam');

    for (const text of await masked.allInnerTexts()) expect(text.trim()).toBe('XxX');
    for (const text of await page.locator('[data-visitor="name"]').allInnerTexts()) expect(text.trim()).toBe('Sam');
  });
});

import { test, expect, type Page, type Locator } from '@playwright/test';
import { settle, openJourney, passBothGates, stop, stopTop, expectNear, tokenRgb, jumpTo, panInto, recordFrames } from '../helpers';
import content from '../../../src/content/stops.json' with { type: 'json' };

/*
 * Airport stop markers:
 *   [data-pass]                     the boarding pass; [data-pass-main] its main part, [data-stub] its stub
 *   [data-print][data-field=<name>] a printed value
 *   [data-barcode] [data-bar]       the stub's barcode
 *   [data-stamp]                    the lounge stamp
 *   section[data-print]             waiting | printing | scanning | stamped | done (full motion)
 */

const WIDE = { width: 1280, height: 800 };
const TALL = { width: 390, height: 844 };
const MONTHS = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
const airport = (page: Page) => stop(page, 'airport');
const field = (page: Page, name: string) => airport(page).locator(`[data-field="${name}"]`);
const box = async (l: Locator) => (await l.boundingBox())!;
const cx = (b: { x: number; width: number }) => b.x + b.width / 2;
const cy = (b: { y: number; height: number }) => b.y + b.height / 2;

async function reduced(page: Page, size = WIDE) {
  await page.setViewportSize(size);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  // Past both gates, so nothing holds the page back from this stop.
  await passBothGates(page);
  await airport(page).scrollIntoViewIfNeeded();
  await settle(page);
}

test.describe('the pass', () => {
  // @spec JOURNEY-AIRPORT-PASS-001
  test('a surface card with an ink outline, a dashed perforation and a dark header band', async ({ page }) => {
    await reduced(page);
    const s = await airport(page).evaluate((el) => {
      const pass = getComputedStyle(el.querySelector('[data-pass]')!);
      const stub = getComputedStyle(el.querySelector('[data-stub]')!);
      const header = getComputedStyle(el.querySelector('.pass-header')!);
      return { bg: pass.backgroundColor, border: pass.borderTopColor, perforation: stub.borderLeftStyle, header: header.backgroundColor };
    });
    expect(s.bg).toBe(await tokenRgb(page, 'surface'));
    expect(s.border).toBe(await tokenRgb(page, 'ink'));
    expect(s.perforation).toBe('dashed');
    expect(s.header).toBe(await tokenRgb(page, 'dark'));
  });

  // @spec JOURNEY-AIRPORT-PASS-002, JOURNEY-AIRPORT-PASS-003, JOURNEY-AIRPORT-PASS-004
  test('the fields, the visitor’s masked name and the journey date, in monospace', async ({ page }) => {
    await passBothGates(page, 'Priya');
    await jumpTo(page, await stopTop(page, 'airport'));
    const labels = await airport(page).locator('[data-pass-main] .pass-label').allInnerTexts();
    const p = content.stops.airport.pass;
    expect(labels.map((l) => l.trim().toLowerCase())).toEqual([p.passenger, p.from, p.to, p.date, p.flight, p.seat].map((l) => l.toLowerCase()));
    await expect(field(page, 'passenger')).toHaveText('XxXxX');
    const now = new Date();
    await expect(field(page, 'date')).toHaveText(`${now.getDate()} ${MONTHS[now.getMonth()]}`);
    for (const f of ['passenger', 'from', 'to', 'date', 'flight', 'seat']) {
      expect(await field(page, f).evaluate((el) => getComputedStyle(el).fontFamily), f).toContain('JetBrains Mono');
    }
  });

  // @spec JOURNEY-AIRPORT-PASS-010
  test('without JavaScript the date reads TODAY', async ({ browser }) => {
    const context = await browser.newContext({ javaScriptEnabled: false });
    const page = await context.newPage();
    await page.goto('/');
    await expect(field(page, 'date')).toHaveText('TODAY');
    await context.close();
  });

  // @spec JOURNEY-AIRPORT-PASS-005
  test('an ink barcode on the stub', async ({ page }) => {
    await reduced(page);
    const bars = airport(page).locator('[data-stub] [data-bar]');
    expect(await bars.count()).toBeGreaterThan(10);
    const ink = await tokenRgb(page, 'ink');
    for (const c of await bars.evaluateAll((els) => els.map((e) => getComputedStyle(e).backgroundColor))) expect(c).toBe(ink);
  });

  // @spec JOURNEY-AIRPORT-PASS-006, JOURNEY-AIRPORT-PASS-007, JOURNEY-AIRPORT-PASS-008, JOURNEY-AIRPORT-PASS-009
  test('centered on the wire at its share of the screen, the wire meeting both sides', async ({ page }) => {
    for (const [size, lo, hi] of [[WIDE, 0.4, 0.52], [TALL, 0.66, 0.78]] as const) {
      await reduced(page, size);
      const p = await box(airport(page).locator('[data-pass]'));
      const wire = await box(airport(page).locator('[data-wire]'));
      const panel = await box(airport(page));
      await expectNear(cx(p), size.width / 2, 2, 'centered');
      await expectNear(cy(p), cy(wire), 2, 'on the wire');
      expect(p.width / size.width).toBeGreaterThanOrEqual(lo);
      expect(p.width / size.width).toBeLessThanOrEqual(hi);
      await expectNear(wire.x, panel.x, 1, 'from the left edge');
      await expectNear(wire.x + wire.width, panel.x + panel.width, 1, 'to the right edge');
    }
  });
});

test.describe('the route', () => {
  // @spec JOURNEY-AIRPORT-ROUTE-001, JOURNEY-AIRPORT-ROUTE-003
  test.describe('on Central time', () => {
    test.use({ timezoneId: 'America/Chicago' });
    test('flies from ORD to JFK', async ({ page }) => {
      await reduced(page);
      await expect(field(page, 'from')).toHaveText('ORD');
      await expect(field(page, 'to')).toHaveText('JFK');
    });
  });

  // @spec JOURNEY-AIRPORT-ROUTE-001
  test.describe('on London time', () => {
    test.use({ timezoneId: 'Europe/London' });
    test('flies from LHR', async ({ page }) => {
      await reduced(page);
      await expect(field(page, 'from')).toHaveText('LHR');
    });
  });

  // @spec JOURNEY-AIRPORT-ROUTE-003
  test.describe('on New York time', () => {
    test.use({ timezoneId: 'America/New_York' });
    test('flies from JFK to SFO, never to where it leaves from', async ({ page }) => {
      await reduced(page);
      await expect(field(page, 'from')).toHaveText('JFK');
      await expect(field(page, 'to')).toHaveText('SFO');
    });
  });

  // @spec JOURNEY-AIRPORT-ROUTE-002
  test.describe('on a time zone the table does not hold', () => {
    test.use({ timezoneId: 'Antarctica/Troll' });
    test('flies from SFO to JFK', async ({ page }) => {
      await reduced(page);
      await expect(field(page, 'from')).toHaveText('SFO');
      await expect(field(page, 'to')).toHaveText('JFK');
    });
  });

  // @spec JOURNEY-AIRPORT-ROUTE-002
  test('without JavaScript the pass flies from SFO to JFK', async ({ browser }) => {
    const context = await browser.newContext({ javaScriptEnabled: false, timezoneId: 'America/Chicago' });
    const page = await context.newPage();
    await page.goto('/');
    await expect(field(page, 'from')).toHaveText('SFO');
    await expect(field(page, 'to')).toHaveText('JFK');
    await context.close();
  });

  // @spec JOURNEY-AIRPORT-ROUTE-004
  test.describe('privately', () => {
    test.use({ timezoneId: 'America/Chicago' });
    test('asks for no location and sends the time zone nowhere', async ({ page }) => {
      const sent: string[] = [];
      page.on('request', (r) => sent.push(`${r.url()} ${r.postData() ?? ''}`));
      await page.addInitScript(() => {
        const w = window as unknown as { __asked: boolean };
        w.__asked = false;
        const ask = () => { w.__asked = true; };
        if (navigator.geolocation) {
          navigator.geolocation.getCurrentPosition = ask as never;
          navigator.geolocation.watchPosition = (() => { ask(); return 0; }) as never;
        }
        const query = navigator.permissions?.query?.bind(navigator.permissions);
        if (query) navigator.permissions.query = ((d: PermissionDescriptor) => { if (d.name === 'geolocation') ask(); return query(d); }) as never;
      });
      await reduced(page);
      await expect(field(page, 'from')).toHaveText('ORD');
      expect(await page.evaluate(() => (window as unknown as { __asked: boolean }).__asked), 'no location asked').toBe(false);
      for (const r of sent) expect(r, 'time zone not sent').not.toMatch(/Chicago|ORD/);
    });
  });
});

test.describe('printing and check-in', () => {
  // @spec JOURNEY-AIRPORT-PRINT-001
  test('before the pan is nine tenths done, nothing printed and no stamp', async ({ page }) => {
    await passBothGates(page);
    await panInto(page, 'airport', 0.85);
    await expect(airport(page)).toHaveAttribute('data-print', 'waiting');
    for (const clip of await airport(page).locator('[data-print]').evaluateAll((els) => els.map((e) => getComputedStyle(e).clipPath))) {
      expect(clip).toMatch(/inset\(0(px)? 100% 0(px)? 0(px)?\)/);
    }
    await expect(airport(page).locator('[data-stamp]')).toBeHidden();
  });

  // @spec JOURNEY-AIRPORT-PRINT-002, JOURNEY-AIRPORT-PRINT-003
  test('the values type out, the passenger first, then the barcode is scanned and the stamp lands', async ({ page }) => {
    await passBothGates(page, 'Priya');
    const top = await stopTop(page, 'airport');
    type F = { print: string; typed: number[]; stamp: string };
    const frames = await recordFrames<F>(page, 'airport', `
      return {
        print: section.dataset.print,
        typed: [...section.querySelectorAll('[data-print]')].map((v) => Number(v.style.getPropertyValue('--typed') || 0)),
        stamp: getComputedStyle(section.querySelector('[data-stamp]')).visibility,
      };
    `, 3500, () => page.evaluate((y) => window.scrollTo(0, y), top));
    const first = (pred: (f: F & { t: number }) => boolean) => frames.find(pred)?.t ?? NaN;
    const startT = first((f) => f.print === 'printing');
    const scanT = first((f) => f.print === 'scanning');
    const stampT = first((f) => f.stamp === 'visible');
    // The passenger's value starts typing before any other.
    const firstTyped = frames.find((f) => f.typed.some((n) => n > 0))!;
    expect(firstTyped.typed[0]).toBeGreaterThan(0);
    expect(firstTyped.typed.slice(1).every((n) => n === 0)).toBe(true);
    const chars = await airport(page).locator('[data-print]').evaluateAll((els) => els.reduce((n, e) => n + [...(e.textContent ?? '')].length, 0));
    const perChar = (scanT - startT) / chars;
    expect(perChar).toBeGreaterThanOrEqual(20);
    expect(perChar).toBeLessThanOrEqual(50);
    expect(stampT, 'the stamp after the scan').toBeGreaterThan(scanT);
  });

  // @spec JOURNEY-AIRPORT-PRINT-002
  test('the printing starts as the pan settles, nine tenths in', async ({ page }) => {
    await passBothGates(page);
    await panInto(page, 'airport', 0.85);
    await expect(airport(page)).toHaveAttribute('data-print', 'waiting');
    await panInto(page, 'airport', 0.92);
    await expect(airport(page)).not.toHaveAttribute('data-print', 'waiting');
  });

  // @spec JOURNEY-AIRPORT-PRINT-004
  test('once stamped, the pass stays printed and stamped', async ({ page }) => {
    await passBothGates(page);
    await jumpTo(page, await stopTop(page, 'airport'));
    await expect(airport(page)).toHaveAttribute('data-print', 'done', { timeout: 5000 });
    await jumpTo(page, await stopTop(page, 'machine'));
    await jumpTo(page, await stopTop(page, 'airport'));
    await expect(airport(page)).toHaveAttribute('data-print', 'done');
    await expect(airport(page).locator('[data-stamp]')).toBeVisible();
    for (const clip of await airport(page).locator('[data-print]').evaluateAll((els) => els.map((e) => getComputedStyle(e).clipPath))) expect(clip).toBe('none');
  });
});

test.describe('popup, text and modes', () => {
  // @spec JOURNEY-AIRPORT-POPUP-001, JOURNEY-AIRPORT-POPUP-002
  test('the pass opens its popup and carries the highlight border', async ({ page }) => {
    await reduced(page);
    const control = airport(page).locator('[data-popup-control]');
    expect(await control.evaluate((el) => getComputedStyle(el).outlineColor)).toBe(await tokenRgb(page, 'highlight'));
    await control.click();
    await expect(airport(page).locator('[data-popup]')).toBeVisible();
  });

  // @spec JOURNEY-AIRPORT-TEXT-001
  test('a title and a smaller line, centered below the pass', async ({ page }) => {
    for (const size of [WIDE, TALL]) {
      await reduced(page, size);
      const text = airport(page).locator('[data-floating-text]');
      await expect(text.locator('h2')).toHaveText(content.stops.airport.label);
      await expect(text.locator('p')).toHaveText(content.stops.airport.line);
      const t = await box(text), c = await box(airport(page).locator('[data-popup-control]'));
      await expectNear(cx(t), size.width / 2, 2, 'centered');
      expect(t.y).toBeGreaterThanOrEqual(c.y + c.height);
    }
  });

  // @spec JOURNEY-AIRPORT-MODE-001
  test('reduced motion shows the pass printed and stamped, no beam', async ({ page }) => {
    await reduced(page);
    await expect(airport(page).locator('[data-stamp]')).toBeVisible();
    await expect(airport(page).locator('[data-scan-beam]')).toBeHidden();
    for (const clip of await airport(page).locator('[data-print]').evaluateAll((els) => els.map((e) => getComputedStyle(e).clipPath))) expect(clip).toBe('none');
  });
});

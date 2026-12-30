import { test, expect, type Page } from '@playwright/test';
import { openJourney, completeCalendar, stop, stopTop, stopMaxScroll, settle, expectNear, progress } from '../helpers';

/*
 * Laptop stop markers (beyond those in helpers.ts):
 *   [data-device="laptop"|"phone"]   the two device drawings; only one shows at a time
 *   [data-device-screen]             the device's screen area, holding the calendar copy
 *   [data-laptop-title], [data-laptop-subtitle]   the floating text's title and the line below it
 */

const TODAY = new Date(2026, 11, 20, 10, 0, 0);
const lap = (page: Page) => stop(page, 'laptop');
const shown = (page: Page) => lap(page).locator('[data-device]:visible');
const screen = (page: Page) => lap(page).locator('[data-device]:visible [data-device-screen]');

async function open(page: Page, opts: { reduced?: boolean; size?: { width: number; height: number } } = {}) {
  await page.clock.setFixedTime(TODAY);
  if (opts.size) await page.setViewportSize(opts.size);
  await page.emulateMedia({ reducedMotion: opts.reduced ? 'reduce' : 'no-preference' });
  await openJourney(page);
  await completeCalendar(page);
}

/** Scroll so the laptop stop is at progress p. */
async function at(page: Page, p: number) {
  const top = await stopTop(page, 'laptop');
  const max = await stopMaxScroll(page, 'laptop');
  await page.evaluate((y) => window.scrollTo(0, y), Math.round(top + p * (max - top)));
  await settle(page, 200);
}

const rect = async (page: Page) => (await screen(page).boundingBox())!;
const viewport = (page: Page) => page.evaluate(() => ({ w: document.documentElement.clientWidth, h: innerHeight }));
/** The device for the current screen shape, found even while it is hidden. */
const active = async (page: Page) => {
  const v = await viewport(page);
  return lap(page).locator(`[data-device="${v.w >= v.h ? 'laptop' : 'phone'}"]`);
};
/** The device screen's box, measured even while the device is hidden. */
const screenRect = async (page: Page) =>
  (await active(page)).locator('[data-device-screen]').evaluate((el) => {
    const r = el.getBoundingClientRect();
    return { x: r.x, y: r.y, width: r.width, height: r.height };
  });

test.describe('the device', () => {
  // @spec JOURNEY-LAPTOP-DEVICE-001
  test('a screen at least as wide as tall shows a laptop', async ({ page }) => {
    for (const size of [{ width: 1280, height: 800 }, { width: 800, height: 800 }]) {
      await open(page, { size });
      await at(page, 1);
      await expect(shown(page)).toHaveCount(1);
      await expect(shown(page)).toHaveAttribute('data-device', 'laptop');
    }
  });

  // @spec JOURNEY-LAPTOP-DEVICE-002
  test('a screen taller than wide shows a phone', async ({ page }) => {
    await open(page, { size: { width: 390, height: 844 } });
    await at(page, 1);
    await expect(shown(page)).toHaveCount(1);
    await expect(shown(page)).toHaveAttribute('data-device', 'phone');
  });

  // @spec JOURNEY-LAPTOP-DEVICE-003
  test('rotating the screen swaps the device without a reload', async ({ page }) => {
    await open(page, { size: { width: 390, height: 844 } });
    await at(page, 1);
    await page.evaluate(() => ((window as any).__sameLoad = true));
    await page.setViewportSize({ width: 844, height: 390 });
    await settle(page);
    await expect(shown(page)).toHaveAttribute('data-device', 'laptop');
    expect(await page.evaluate(() => (window as any).__sameLoad)).toBe(true);
  });

  // @spec JOURNEY-LAPTOP-DEVICE-004
  test('the device’s screen has the visitor’s screen’s proportions', async ({ page }) => {
    for (const size of [{ width: 1280, height: 800 }, { width: 1920, height: 1080 }, { width: 390, height: 844 }, { width: 800, height: 360 }]) {
      await open(page, { size });
      await at(page, 1);
      const r = await rect(page);
      const v = await viewport(page);
      const ratio = (r.width / r.height) / (v.w / v.h);
      expect(Math.abs(ratio - 1), `${size.width}x${size.height}`).toBeLessThanOrEqual(0.01);
    }
  });
});

test.describe('the device’s screen', () => {
  // @spec JOURNEY-LAPTOP-SCREEN-001
  test('the screen shows the calendar component laid out at the visitor’s screen size, scaled to fit', async ({ page }) => {
    await open(page, { size: { width: 1280, height: 800 } });
    await at(page, 1);
    const copy = screen(page).locator('[data-calendar]');
    await expect(copy).toHaveCount(1);
    const layout = await copy.evaluate((el) => ({ w: (el as HTMLElement).offsetWidth, h: (el as HTMLElement).offsetHeight }));
    const v = await viewport(page);
    await expectNear(layout.w, v.w, 2, 'laid out at the screen’s width');
    await expectNear(layout.h, v.h, 2, 'laid out at the screen’s height');
    const c = (await copy.boundingBox())!;
    const s = await rect(page);
    await expectNear(c.x, s.x, 2, 'fills the device screen (left)');
    await expectNear(c.width, s.width, 2, 'fills the device screen (width)');
  });

  // @spec JOURNEY-LAPTOP-SCREEN-002
  test('the copy shows the same month, today and red circle as the calendar stop', async ({ page }) => {
    await open(page, { size: { width: 1280, height: 800 } });
    await at(page, 1);
    const copy = screen(page).locator('[data-calendar]');
    await expect(copy.locator('[data-calendar-heading]')).toHaveText(/Devarsh['’]s December/);
    await expect(copy.locator('[data-today]')).toHaveAttribute('data-date', '2026-12-20');
    await expect(copy.locator('[data-today-circle]')).toHaveText('20');
  });

  // @spec JOURNEY-LAPTOP-SCREEN-003
  test('the copy, including its “learn more”, cannot be clicked, tabbed to or read by screen readers', async ({ page }) => {
    await open(page, { size: { width: 1280, height: 800 } });
    await at(page, 1);
    const flags = await lap(page).locator('[data-device-screen]').evaluateAll((els) =>
      els.map((el) => ({ inert: !!el.closest('[inert]'), hidden: !!el.closest('[aria-hidden="true"]') })),
    );
    expect(flags.length).toBe(2);
    for (const f of flags) expect(f).toEqual({ inert: true, hidden: true });
    for (let i = 0; i < 30; i++) {
      await page.keyboard.press('Tab');
      const inCopy = await page.evaluate(() => !!document.activeElement?.closest('section[data-stop="laptop"] [data-device-screen]'));
      expect(inCopy, `Tab ${i}`).toBe(false);
    }
    const learn = screen(page).locator('[data-learn-more]');
    const url = page.url();
    await learn.click({ force: true });
    await page.keyboard.press('Escape');
    expect(page.url()).toBe(url);
  });
});

test.describe('the zoom-out', () => {
  // @spec JOURNEY-LAPTOP-ZOOM-001
  test('at progress 0, the hidden device’s screen covers the visitor’s screen exactly', async ({ page }) => {
    for (const size of [{ width: 1280, height: 800 }, { width: 390, height: 844 }]) {
      await open(page, { size });
      await at(page, 0);
      await expect(await active(page)).toHaveCSS('visibility', 'hidden');
      const r = await screenRect(page);
      const v = await viewport(page);
      await expectNear(r.x, 0, 2, `left at ${size.width}`);
      await expectNear(r.y, 0, 2, `top at ${size.width}`);
      await expectNear(r.x + r.width, v.w, 2, `right at ${size.width}`);
      await expectNear(r.y + r.height, v.h, 2, `bottom at ${size.width}`);
    }
  });

  // @spec JOURNEY-LAPTOP-ZOOM-007
  test('once progress passes 0, the device shows in place of the calendar', async ({ page }) => {
    await open(page, { size: { width: 1280, height: 800 } });
    await page.evaluate(() => window.scrollTo(0, 0));
    await settle(page, 200);
    await page.evaluate(() => window.scrollBy(0, 4));
    await settle(page, 200);
    expect(await progress(page, 'laptop')).toBeGreaterThan(0);
    await expect(await active(page)).toHaveCSS('visibility', 'visible');
    const hit = await page.evaluate(() => {
      const el = document.elementFromPoint(innerWidth / 2, innerHeight / 2);
      return !!el?.closest('section[data-stop="laptop"]');
    });
    expect(hit, 'the device is on top').toBe(true);
  });

  // @spec JOURNEY-LAPTOP-ZOOM-008
  test('as the device settles, its border fades in over 0.2 to 0.4 seconds', async ({ page }) => {
    await open(page, { size: { width: 1280, height: 800 } });
    await at(page, 0.5);
    const controlFade = await lap(page).locator('[data-popup-control]').evaluate((el) => {
      const c = getComputedStyle(el);
      const i = c.transitionProperty.split(',').map((p) => p.trim()).findIndex((p) => p === '--ring-color' || p === 'outline-color' || p === 'all');
      return i < 0 ? null : parseFloat(c.transitionDuration.split(',')[i]);
    });
    expect(controlFade, 'border fades').not.toBeNull();
    expect(controlFade!).toBeGreaterThanOrEqual(0.2);
    expect(controlFade!).toBeLessThanOrEqual(0.4);
  });

  // @spec JOURNEY-LAPTOP-ZOOM-009
  test('the text zooms out with the device, keeping its place below it', async ({ page }) => {
    for (const size of [{ width: 1280, height: 800 }, { width: 390, height: 844 }]) {
      await open(page, { size });
      await at(page, 1);
      const rest = await relative(page);
      for (const p of [0.15, 0.3, 0.45]) {
        await at(page, p);
        const now = await relative(page);
        // Positions are measured in units of the device's own width, so they hold at any scale.
        await expectNear(now.dx, rest.dx, 0.02, `text beside the device at ${p} (${size.width})`);
        await expectNear(now.dy, rest.dy, 0.02, `text level with the device at ${p} (${size.width})`);
        await expectNear(now.scale, rest.scale, 0.02, `text scaled with the device at ${p} (${size.width})`);
        expect(now.visible, `text not hidden at ${p}`).toBe(true);
      }
    }
  });

  // @spec JOURNEY-LAPTOP-ZOOM-005
  test('scrolling down from the calendar starts the zoom-out without the calendar on screen sliding up or sideways', async ({ page }) => {
    await open(page, { size: { width: 1280, height: 800 } });
    await page.evaluate(() => window.scrollTo(0, 0));
    await settle(page, 200);
    expect(await progress(page, 'laptop')).toBe(0);
    const before = (await stop(page, 'calendar').locator('[data-today-circle]').boundingBox())!;
    await page.evaluate(() => window.scrollBy(0, 30));
    await settle(page, 200);
    expect(await progress(page, 'laptop'), 'zoom-out begun').toBeGreaterThan(0);
    // What is on screen now is the device's copy; today's circle there has not slid with the scroll.
    const circle = (await active(page)).locator('[data-today-circle]');
    const after = (await circle.boundingBox())!;
    expect(after.y, 'no slide up').toBeGreaterThan(before.y - 5);
    // Shrinking toward the middle draws a circle left of center slightly right, never left.
    expect(after.x, 'no slide left').toBeGreaterThan(before.x - 5);
    const onTop = await circle.evaluate((el) => {
      const r = el.getBoundingClientRect();
      return document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2)?.closest('section')?.id;
    });
    expect(onTop, 'the device’s calendar is what shows').toBe('laptop');
  });

  // @spec JOURNEY-LAPTOP-ZOOM-010
  test('through the zoom-out the device’s screen stays centered on the visitor’s screen', async ({ page }) => {
    for (const size of [{ width: 1280, height: 800 }, { width: 390, height: 844 }]) {
      await open(page, { size });
      const v = await viewport(page);
      for (const p of [0.05, 0.2, 0.4, 0.55]) {
        await at(page, p);
        const r = await screenRect(page);
        await expectNear(r.x + r.width / 2, v.w / 2, 2, `across at ${p} (${size.width})`);
        await expectNear(r.y + r.height / 2, v.h / 2, 2, `up and down at ${p} (${size.width})`);
      }
    }
  });

  // @spec JOURNEY-LAPTOP-ZOOM-006
  test('at progress 0, a click on “learn more” reaches the calendar stop’s own button', async ({ page }) => {
    await page.clock.setFixedTime(TODAY);
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await openJourney(page);
    const learn = stop(page, 'calendar').locator('[data-learn-more]');
    const b = (await learn.boundingBox())!;
    const isOwn = await page.evaluate(([x, y]) => {
      const el = document.elementFromPoint(x, y);
      return !!el?.closest('section[data-stop="calendar"] [data-learn-more]');
    }, [b.x + b.width / 2, b.y + b.height / 2]);
    expect(isOwn).toBe(true);
    await expect(await active(page)).toHaveCSS('visibility', 'hidden');
  });

  // @spec JOURNEY-LAPTOP-ZOOM-002
  test('over the first 60% the device shrinks continuously, easing out', async ({ page }) => {
    await open(page, { size: { width: 1280, height: 800 } });
    const widths: number[] = [];
    for (const p of [0, 0.15, 0.3, 0.45, 0.6]) {
      await at(page, p);
      widths.push((await screenRect(page)).width);
    }
    for (let i = 1; i < widths.length; i++) expect(widths[i], `shrinks by ${i}`).toBeLessThan(widths[i - 1]);
    expect(widths[0] - widths[2], 'eases out: faster early').toBeGreaterThan(widths[2] - widths[4]);
  });

  // @spec JOURNEY-LAPTOP-ZOOM-003
  test('from 60% on, the device rests still at about half size', async ({ page }) => {
    for (const [size, kind] of [[{ width: 1280, height: 800 }, 'laptop'], [{ width: 390, height: 844 }, 'phone']] as const) {
      await open(page, { size });
      const boxes = [];
      for (const p of [0.6, 0.8, 1]) {
        await at(page, p);
        boxes.push((await shown(page).boundingBox())!);
      }
      for (const b of boxes.slice(1)) {
        await expectNear(b.width, boxes[0].width, 1, 'still');
        await expectNear(b.x, boxes[0].x, 1, 'still');
      }
      const v = await viewport(page);
      const b = boxes[0];
      const share = kind === 'laptop' ? b.width / v.w : b.height / v.h;
      expect(share, `${kind} about half`).toBeGreaterThanOrEqual(0.4);
      expect(share, `${kind} about half`).toBeLessThanOrEqual(0.6);
    }
  });

  // @spec JOURNEY-LAPTOP-ZOOM-003
  test('a resize at rest keeps the device at rest, its text still shown', async ({ page }) => {
    await open(page, { size: { width: 1288, height: 690 } });
    // 311 tall: 0.6 of the stretch falls between whole pixels.
    for (const height of [311, 527, 690]) {
      await page.setViewportSize({ width: 1288, height });
      await settle(page, 300);
      await expect(lap(page), `at ${height}`).toHaveAttribute('data-zoom', 'rest');
      await expect(lap(page).locator('[data-floating-text]'), `at ${height}`).toBeVisible();
    }
  });

  // @spec JOURNEY-LAPTOP-ZOOM-004
  test('below 60% the highlight border is hidden; at rest it shows', async ({ page }) => {
    await open(page, { size: { width: 1280, height: 800 } });
    const control = lap(page).locator('[data-popup-control]');
    /** The border shows when it has a style and a color that is not fully transparent. */
    const borderShown = () =>
      control.evaluate((el) => {
        return !/rgba\(.*,\s*0\)$|transparent/.test(getComputedStyle(el).getPropertyValue('--ring-color').trim());
      });
    await at(page, 0.3);
    await expect.poll(borderShown).toBe(false);
    await at(page, 0.8);
    await expect.poll(borderShown).toBe(true);
  });
});

/** The text's position and size relative to the shown device, in units of the device's width. */
async function relative(page: Page) {
  return page.evaluate(() => {
    const device = [...document.querySelectorAll<HTMLElement>('#laptop [data-device]')].find((el) => el.offsetParent !== null)!;
    const text = document.querySelector<HTMLElement>('#laptop [data-floating-text]')!;
    const title = text.querySelector('h2')!;
    const d = device.getBoundingClientRect();
    const t = text.getBoundingClientRect();
    const c = getComputedStyle(text);
    return {
      dx: (t.left - d.left) / d.width,
      dy: (t.top - d.top) / d.width,
      scale: title.getBoundingClientRect().height / d.width,
      visible: c.visibility !== 'hidden' && parseFloat(c.opacity) > 0.99,
    };
  });
}

test.describe('the resting layout', () => {
  // @spec JOURNEY-LAPTOP-LAYOUT-001
  test('the resting device’s screen is centered on the visitor’s screen', async ({ page }) => {
    for (const size of [{ width: 1280, height: 800 }, { width: 1920, height: 1080 }, { width: 900, height: 700 }, { width: 390, height: 844 }]) {
      await open(page, { size });
      await at(page, 1);
      const r = await rect(page);
      const v = await viewport(page);
      await expectNear(r.x + r.width / 2, v.w / 2, v.w * 0.02, `across at ${size.width}`);
      await expectNear(r.y + r.height / 2, v.h / 2, v.h * 0.02, `up and down at ${size.width}`);
    }
  });

  // @spec JOURNEY-LAPTOP-LAYOUT-002
  test('the text rests below the device, centered under it and on screen', async ({ page }) => {
    for (const size of [{ width: 1280, height: 800 }, { width: 900, height: 700 }, { width: 390, height: 844 }]) {
      await open(page, { size });
      await at(page, 1);
      const d = (await shown(page).boundingBox())!;
      const t = (await lap(page).locator('[data-floating-text]').boundingBox())!;
      const v = await viewport(page);
      expect(t.y, `text below the device at ${size.width}`).toBeGreaterThanOrEqual(d.y + d.height);
      await expectNear(t.x + t.width / 2, d.x + d.width / 2, v.w * 0.02, `centered under it at ${size.width}`);
      expect(t.y + t.height, `on screen at ${size.width}`).toBeLessThanOrEqual(v.h);
    }
  });
});

test.describe('the wire', () => {
  // @spec JOURNEY-LAPTOP-WIRE-001
  test('the wire leaves the resting device’s right side, level with its screen’s middle, running right', async ({ page }) => {
    for (const size of [{ width: 1280, height: 800 }, { width: 390, height: 844 }]) {
      await open(page, { size });
      await at(page, 1);
      const r = await rect(page);
      const w = (await lap(page).locator('[data-wire]').boundingBox())!;
      const v = await viewport(page);
      expect(w.width, `horizontal at ${size.width}`).toBeGreaterThan(w.height);
      await expectNear(w.y + w.height / 2, r.y + r.height / 2, 2, `level with the screen's middle at ${size.width}`);
      // No gap: the wire starts at or left of the right of the device's drawn outline at the
      // wire's height: a laptop's lid (its base is wider), or the phone's frame.
      const outlineRight = await shown(page).evaluate((el) => {
        const body = el.querySelector('.lid') ?? el;
        return Math.max(...[...body.querySelectorAll('svg path, svg rect')].map((n) => n.getBoundingClientRect().right));
      });
      expect(w.x, `touches the outline at ${size.width}`).toBeLessThanOrEqual(outlineRight);
      expect(w.x, `starts at the right side at ${size.width}`).toBeGreaterThan(outlineRight - 12);
      await expectNear(w.x + w.width, v.w, 2, `runs to the stop's right edge at ${size.width}`);
    }
  });
});

test.describe('floating text', () => {
  const title = (page: Page) => lap(page).locator('[data-floating-text] [data-laptop-title]');
  const subtitle = (page: Page) => lap(page).locator('[data-floating-text] [data-laptop-subtitle]');

  // @spec JOURNEY-LAPTOP-TEXT-001
  test('the title reads “Appointment Scheduling App”', async ({ page }) => {
    await open(page, { size: { width: 1280, height: 800 } });
    await at(page, 1);
    await expect(title(page)).toHaveText('Appointment Scheduling App');
  });

  // @spec JOURNEY-LAPTOP-TEXT-002
  test('the Dick’s line sits below the title in a smaller size', async ({ page }) => {
    await open(page, { size: { width: 1280, height: 800 } });
    await at(page, 1);
    await expect(subtitle(page)).toHaveText('Dick’s Sporting Goods Internship (2020)');
    const tb = (await title(page).boundingBox())!;
    const sb = (await subtitle(page).boundingBox())!;
    expect(sb.y).toBeGreaterThanOrEqual(tb.y + tb.height - 1);
    const size = (l: ReturnType<typeof title>) => l.evaluate((el) => parseFloat(getComputedStyle(el).fontSize));
    expect(await size(subtitle(page))).toBeLessThan(await size(title(page)));
  });
});

test.describe('modes', () => {
  // @spec JOURNEY-LAPTOP-MODE-001
  test('reduced motion shows the resting device with its text and wire from the start', async ({ page }) => {
    await open(page, { reduced: true, size: { width: 1280, height: 800 } });
    await at(page, 0);
    const b = (await shown(page).boundingBox())!;
    const v = await viewport(page);
    expect(b.width / v.w).toBeLessThanOrEqual(0.6);
    await expect(lap(page).locator('[data-floating-text]')).toBeVisible();
    await expect(lap(page).locator('[data-wire]')).toBeVisible();
  });

  // @spec JOURNEY-LAPTOP-MODE-001
  test('the no-script presentation shows the resting device with its text and wire', async ({ browser }) => {
    const context = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 1280, height: 800 } });
    const page = await context.newPage();
    await page.goto('/');
    const s = stop(page, 'laptop');
    await s.scrollIntoViewIfNeeded();
    const b = (await s.locator('[data-device]:visible').boundingBox())!;
    expect(b.width / 1280).toBeLessThanOrEqual(0.6);
    await expect(s.locator('[data-floating-text]')).toBeVisible();
    await expect(s.locator('[data-wire]')).toBeVisible();
    await context.close();
  });
});

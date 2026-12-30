import { test, expect, type Page, type Locator } from '@playwright/test';
import content from '../../../src/content/stops.json' with { type: 'json' };
import { passBothGates, openJourney, completeCalendar, stop, stopTop, scrollY, settle, expectNear } from '../helpers';

/*
 * Calendar markers (beyond those in helpers.ts):
 *   [data-calendar]            the calendar app
 *   [data-calendar-heading]    the month heading
 *   [data-day]                 a day box; data-date="YYYY-MM-DD" once dates are filled in
 *   [data-date-number]         the date number inside a day box
 *   [data-today]               today's box
 *   [data-today-circle]        the red circle around today's number
 *   [data-event]               the event in today's box
 */

// Sunday 20 December 2026, mid-morning local time.
const TODAY = new Date(2026, 11, 20, 10, 0, 0);

const cal = (page: Page) => stop(page, 'calendar');
const today = (page: Page) => cal(page).locator('[data-today]');
const learnMore = (page: Page) => cal(page).locator('[data-learn-more]');

async function open(page: Page, opts: { reduced?: boolean; size?: { width: number; height: number } } = {}) {
  await page.clock.setFixedTime(TODAY);
  if (opts.size) await page.setViewportSize(opts.size);
  await page.emulateMedia({ reducedMotion: opts.reduced ? 'reduce' : 'no-preference' });
  await openJourney(page);
}

const tokenRgb = (page: Page, role: string) =>
  page.evaluate((r) => {
    const probe = document.createElement('div');
    probe.style.color = `var(--${r})`;
    document.body.append(probe);
    const c = getComputedStyle(probe).color;
    probe.remove();
    return c;
  }, role);

const box = async (l: Locator) => (await l.boundingBox())!;

async function noScriptPage(browser: import('@playwright/test').Browser) {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto('/');
  return { page, context };
}

test.describe('the month view', () => {
  // @spec JOURNEY-CALENDAR-VIEW-001
  test('shows the journey date’s month as Sunday-first weeks of seven', async ({ page }) => {
    await open(page);
    const dates = await cal(page).locator('[data-day]').evaluateAll((els) => els.map((e) => e.getAttribute('data-date')));
    expect(dates.length % 7).toBe(0);
    expect(new Date(`${dates[0]}T12:00`).getDay(), 'grid starts on a Sunday').toBe(0);
    for (let i = 1; i < dates.length; i++) {
      const prev = new Date(`${dates[i - 1]}T12:00`);
      prev.setDate(prev.getDate() + 1);
      expect(dates[i], `day ${i} follows day ${i - 1}`).toBe(
        `${prev.getFullYear()}-${String(prev.getMonth() + 1).padStart(2, '0')}-${String(prev.getDate()).padStart(2, '0')}`,
      );
    }
    // The month's own weeks run from the Sunday before the 1st to the Saturday after the 31st.
    expect(dates).toContain('2026-11-29');
    expect(dates).toContain('2027-01-02');
    const firstRow = await Promise.all([...Array(7).keys()].map((i) => box(cal(page).locator('[data-day]').nth(i))));
    for (let i = 1; i < 7; i++) {
      await expectNear(firstRow[i].y, firstRow[0].y, 1, `day ${i} on the first row`);
      expect(firstRow[i].x, `day ${i} right of day ${i - 1}`).toBeGreaterThan(firstRow[i - 1].x);
    }
  });

  // @spec JOURNEY-CALENDAR-VIEW-002
  test('the heading reads “Devarsh’s” and the month in English, with no year', async ({ page }) => {
    await open(page);
    await expect(cal(page).locator('[data-calendar-heading]')).toHaveText(/^\s*Devarsh['’]s December\s*$/);
  });

  // @spec JOURNEY-CALENDAR-VIEW-003
  test('today’s box is centered and large, with neighboring boxes cut off at the card’s edges', async ({ page }) => {
    for (const [size, share] of [
      [{ width: 390, height: 844 }, 0.6],
      [{ width: 1280, height: 800 }, 0.4],
    ] as const) {
      await open(page, { size });
      const t = await box(today(page));
      expect(t.width / size.width, `share at ${size.width}`).toBeGreaterThanOrEqual(share);
      await expectNear(t.x + t.width / 2, size.width / 2, size.width * 0.02, `horizontal center at ${size.width}`);
      await expectNear(t.y + t.height / 2, size.height / 2, size.height * 0.1, `vertical center at ${size.width}`);
      const cutOff = await cal(page).locator('[data-day]:not([data-today])').evaluateAll((els) => {
        const c = document.querySelector('section[data-stop="calendar"] [data-calendar-card]')!.getBoundingClientRect();
        return els.some((e) => {
          const r = e.getBoundingClientRect();
          const partlyIn = r.right > c.left && r.left < c.right && r.bottom > c.top && r.top < c.bottom;
          const partlyOut = r.left < c.left || r.right > c.right || r.top < c.top || r.bottom > c.bottom;
          return partlyIn && partlyOut;
        });
      });
      expect(cutOff, `a neighbor is cut off at ${size.width}`).toBe(true);
    }
  });

  // @spec JOURNEY-CALENDAR-VIEW-004
  test('each day box shows its date number in its top-left corner', async ({ page }) => {
    await open(page);
    const rows = await cal(page).locator('[data-day]').evaluateAll((els) =>
      els.map((e) => {
        const n = e.querySelector('[data-date-number]');
        const b = e.getBoundingClientRect();
        const r = n?.getBoundingClientRect();
        return {
          date: e.getAttribute('data-date')!,
          text: n?.textContent?.trim(),
          left: r ? (r.left - b.left) / b.width : 1,
          top: r ? (r.top - b.top) / b.height : 1,
        };
      }),
    );
    expect(rows.length).toBeGreaterThanOrEqual(28);
    for (const row of rows) {
      expect(row.text, row.date).toBe(String(Number(row.date.slice(8))));
      expect(row.left, `${row.date} near left`).toBeLessThan(0.25);
      expect(row.top, `${row.date} near top`).toBeLessThan(0.25);
    }
  });

  // @spec JOURNEY-CALENDAR-VIEW-006
  test('day boxes cover the calendar card below the day labels, top to bottom, across the grid’s columns', async ({ page }) => {
    // Wednesday 2, Thursday 31 (first and last weeks), Sunday 20 and Saturday 26 (first and last columns).
    for (const day of [2, 31, 20, 26]) {
      for (const size of [
        { width: 320, height: 320 },
        { width: 320, height: 568 },
        { width: 390, height: 844 },
        { width: 360, height: 1000 },
        { width: 800, height: 360 },
        { width: 1280, height: 800 },
        { width: 1920, height: 1080 },
      ]) {
        await page.clock.setFixedTime(new Date(2026, 11, day, 10));
        await page.setViewportSize(size);
        await page.emulateMedia({ reducedMotion: 'no-preference' });
        await openJourney(page);
        const label = `December ${day} at ${size.width}x${size.height}`;
        const labels = await box(cal(page).locator('[data-day-labels]'));
        // Sample points below the day labels, within the grid's columns: each must land on a day box.
        const uncovered = await page.evaluate((top) => {
          const grid = document.querySelector('section[data-stop="calendar"] [data-calendar-grid]')!.getBoundingClientRect();
          const card = document.querySelector('section[data-stop="calendar"] [data-calendar-card]')!.getBoundingClientRect();
          const misses: string[] = [];
          for (let y = top + 2; y < Math.min(innerHeight, card.bottom - 1); y += 20) {
            for (let x = Math.max(card.left + 2, grid.left + 2); x < Math.min(document.documentElement.clientWidth - 1, card.right - 2, grid.right - 2); x += 20) {
              const hit = document.elementsFromPoint(x, y).some((el) => el.closest('section[data-stop="calendar"] [data-day]'));
              if (!hit) misses.push(`${x},${y}`);
            }
          }
          return misses.slice(0, 5);
        }, labels.y + labels.height);
        expect(uncovered, label).toEqual([]);
      }
    }
  });

  // @spec JOURNEY-CALENDAR-VIEW-007
  test('days outside the month have faded date numbers', async ({ page }) => {
    await open(page);
    const shade = await tokenRgb(page, 'shade');
    const rows = await cal(page).locator('[data-day]:not([data-today]) [data-date-number]').evaluateAll((els) =>
      els.map((n) => ({ date: n.closest('[data-day]')!.getAttribute('data-date')!, color: getComputedStyle(n).color })),
    );
    const outside = rows.filter((r) => !r.date.startsWith('2026-12'));
    const inside = rows.filter((r) => r.date.startsWith('2026-12'));
    expect(outside.length).toBeGreaterThan(0);
    for (const r of outside) expect(r.color, r.date).toBe(shade);
    for (const r of inside) expect(r.color, r.date).not.toBe(shade);
  });

  // @spec JOURNEY-CALENDAR-VIEW-008
  test('a row of day names sits directly under the heading, each over its column', async ({ page }) => {
    for (const size of [{ width: 390, height: 844 }, { width: 1280, height: 800 }]) {
      await open(page, { size });
      const heading = await box(cal(page).locator('[data-calendar-heading]'));
      const row = await box(cal(page).locator('[data-day-labels]'));
      await expectNear(row.y, heading.y + heading.height, 2, 'directly under the heading');
      const labels = cal(page).locator('[data-day-labels] [data-day-label]');
      await expect(labels).toHaveText(['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT']);
      const muted = await tokenRgb(page, 'ink-muted');
      const cols = await cal(page).locator('[data-day]').evaluateAll((els) =>
        els.slice(0, 7).map((e) => { const r = e.getBoundingClientRect(); return r.left + r.width / 2; }),
      );
      for (let i = 0; i < 7; i++) {
        const l = labels.nth(i);
        expect(await l.evaluate((el) => getComputedStyle(el).color), `label ${i} color`).toBe(muted);
        const b = await box(l);
        await expectNear(b.x + b.width / 2, cols[i], 2, `label ${i} over its column at ${size.width}`);
      }
    }
  });

  // @spec JOURNEY-CALENDAR-VIEW-008
  test('the day names show in the no-script presentation too', async ({ browser }) => {
    const { page, context } = await noScriptPage(browser);
    await expect(cal(page).locator('[data-day-labels] [data-day-label]')).toHaveText(['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT']);
    await context.close();
  });

  // @spec JOURNEY-CALENDAR-VIEW-009
  test('when today is a Sunday or Saturday it stays centered, with empty space beyond the grid’s edge', async ({ page }) => {
    for (const [day, side] of [[20, 'left'], [26, 'right']] as const) {
      for (const size of [{ width: 390, height: 844 }, { width: 1280, height: 800 }]) {
        await page.clock.setFixedTime(new Date(2026, 11, day, 10));
        await page.setViewportSize(size);
        await page.emulateMedia({ reducedMotion: 'no-preference' });
        await openJourney(page);
        const label = `December ${day} at ${size.width}`;
        const t = await box(today(page));
        await expectNear(t.x + t.width / 2, size.width / 2, size.width * 0.02, `${label}: centered`);
        const grid = await box(cal(page).locator('[data-calendar-grid]'));
        const edge = side === 'left' ? grid.x : grid.x + grid.width;
        expect(edge, `${label}: grid edge on screen`).toBeGreaterThan(0);
        expect(edge, `${label}: grid edge on screen`).toBeLessThan(size.width);
        const beyond = await page.evaluate(([x, y]) =>
          document.elementsFromPoint(x, y).some((el) => el.closest('[data-day]')),
          [side === 'left' ? edge - 4 : edge + 4, t.y + t.height / 2] as const,
        );
        expect(beyond, `${label}: no day box beyond the edge`).toBe(false);
      }
    }
  });

  // @spec JOURNEY-CALENDAR-VIEW-005
  test('neighboring boxes hold nothing but their date number', async ({ page }) => {
    await open(page);
    expect(await cal(page).locator('[data-day]:not([data-today])').count()).toBeGreaterThanOrEqual(27);
    const extras = await cal(page).locator('[data-day]:not([data-today])').evaluateAll((els) =>
      els.filter((e) => {
        const n = e.querySelector('[data-date-number]');
        return (e.textContent ?? '').trim() !== (n?.textContent ?? '').trim() || e.querySelectorAll('a, button, img, svg').length > 0;
      }).map((e) => e.getAttribute('data-date')),
    );
    expect(extras).toEqual([]);
  });
});

test.describe('the app’s look', () => {
  const bg = (l: Locator) => l.evaluate((el) => getComputedStyle(el).backgroundColor);

  // @spec JOURNEY-CALENDAR-LOOK-001
  test('the header and sidebar sit on the frame color, the month view on a rounded white card below the header', async ({ page }) => {
    await open(page, { size: { width: 1280, height: 800 } });
    const chrome = await tokenRgb(page, 'chrome');
    expect(await bg(cal(page).locator('[data-calendar-heading]'))).toBe(chrome);
    expect(await bg(cal(page).locator('[data-sidebar]'))).toBe(chrome);
    const card = cal(page).locator('[data-calendar-card]');
    expect(await bg(card)).toBe(await tokenRgb(page, 'surface'));
    const radius = await card.evaluate((el) => parseFloat(getComputedStyle(el).borderTopLeftRadius));
    expect(radius).toBeGreaterThan(4);
    const heading = await box(cal(page).locator('[data-calendar-heading]'));
    await expectNear((await box(card)).y, heading.y + heading.height, 1, 'card begins below the header');
  });

  // @spec JOURNEY-CALENDAR-LOOK-002
  test('gridlines are drawn in the rule color', async ({ page }) => {
    await open(page);
    const rule = await tokenRgb(page, 'rule');
    const colors = await cal(page).locator('[data-day]').evaluateAll((els) =>
      els.slice(0, 10).map((e) => [getComputedStyle(e).borderRightColor, getComputedStyle(e).borderBottomColor]).flat(),
    );
    for (const c of colors) expect(c).toBe(rule);
  });

  // @spec JOURNEY-CALENDAR-LOOK-003
  test('the event is a teal chip with white text', async ({ page }) => {
    await open(page);
    const ev = today(page).locator('[data-event]');
    expect(await bg(ev)).toBe(await tokenRgb(page, 'teal'));
    expect(await ev.evaluate((el) => getComputedStyle(el).color)).toBe(await tokenRgb(page, 'surface'));
  });

  // @spec JOURNEY-CALENDAR-LOOK-004
  test('an app icon beside the heading shows today’s date', async ({ page }) => {
    await open(page);
    const icon = cal(page).locator('[data-app-icon]');
    await expect(icon).toBeVisible();
    await expect(icon).toHaveText('20');
    const i = await box(icon);
    const h = await box(cal(page).locator('[data-calendar-heading]'));
    expect(i.y).toBeGreaterThanOrEqual(h.y);
    expect(i.y + i.height).toBeLessThanOrEqual(h.y + h.height);
  });

  // @spec JOURNEY-CALENDAR-LOOK-005
  test('each sidebar link has its color marker', async ({ page }) => {
    await open(page, { size: { width: 1280, height: 800 } });
    for (const [key, role] of [['resume', 'violet'], ['linkedin', 'teal']] as const) {
      const marker = cal(page).locator(`[data-sidebar] a[data-link="${key}"] [data-marker]`);
      await expect(marker, key).toBeVisible();
      expect(await bg(marker), key).toBe(await tokenRgb(page, role));
    }
  });
});

test.describe('sidebar', () => {
  const sidebar = (page: Page) => cal(page).locator('[data-sidebar]');

  // @spec JOURNEY-CALENDAR-SIDE-001
  test('on screens at least 768 wide, a sidebar runs down the left edge directly below the heading', async ({ page }) => {
    await open(page, { size: { width: 1280, height: 800 } });
    await expect(sidebar(page)).toBeVisible();
    const sb = await box(sidebar(page));
    const heading = await box(cal(page).locator('[data-calendar-heading]'));
    expect(sb.x).toBe(0);
    await expectNear(sb.y, heading.y + heading.height, 1, 'directly below the heading');
    await expectNear(sb.y + sb.height, 800, 1, 'reaches the bottom');
    const t = await box(today(page));
    await expectNear(t.x + t.width / 2, 640, 1, 'today still centered');
  });

  // @spec JOURNEY-CALENDAR-SIDE-002
  test('the sidebar never covers today’s box', async ({ page }) => {
    for (const width of [768, 1024, 1280, 1920]) {
      await open(page, { size: { width, height: 800 } });
      const sb = await box(sidebar(page));
      const t = await box(today(page));
      expect(sb.x + sb.width, `at ${width}`).toBeLessThanOrEqual(t.x);
    }
  });

  // @spec JOURNEY-CALENDAR-SIDE-003
  test('the sidebar shows a small month view with today in a red circle', async ({ page }) => {
    await open(page, { size: { width: 1280, height: 800 } });
    const days = sidebar(page).locator('[data-mini-day]');
    expect(await days.count()).toBeGreaterThanOrEqual(31);
    const t = sidebar(page).locator('[data-mini-today]');
    await expect(t).toHaveText('20');
    expect(await t.evaluate((el) => getComputedStyle(el).backgroundColor)).toBe(await tokenRgb(page, 'accent'));
    await expect(sidebar(page).locator('[data-mini-heading]')).toHaveText(/December/);
  });

  // @spec JOURNEY-CALENDAR-SIDE-006
  test('the small month view’s heading is left-aligned, on the calendar page and on the laptop’s screen', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await passBothGates(page);
    const headings = page.locator('[data-mini-heading]');
    const n = await headings.count();
    expect(n, 'the calendar page and the laptop screen').toBeGreaterThanOrEqual(2);
    let checked = 0;
    for (let i = 0; i < n; i++) {
      const m = await headings.nth(i).evaluate((el) => {
        const view = el.closest('[data-mini-month]') as HTMLElement;
        if (view.hidden || !el.textContent) return null;
        const range = document.createRange();
        range.selectNodeContents(el);
        const text = range.getBoundingClientRect(), box = view.getBoundingClientRect();
        if (!text.width) return null;
        const pad = parseFloat(getComputedStyle(view).paddingLeft) * (box.width / view.offsetWidth);
        return { textLeft: text.left, contentLeft: box.left + pad, scale: box.width / view.offsetWidth };
      });
      if (!m) continue;
      checked++;
      expect(Math.abs(m.textLeft - m.contentLeft), `heading ${i} at the left edge`).toBeLessThanOrEqual(2 * m.scale + 0.5);
    }
    expect(checked, 'at least the page and the laptop screen').toBeGreaterThanOrEqual(2);
  });

  // @spec JOURNEY-CALENDAR-SIDE-004
  test('the sidebar links to the resume and LinkedIn from the content file', async ({ page }) => {
    await open(page, { size: { width: 1280, height: 800 } });
    const c = content.links;
    for (const key of ['resume', 'linkedin'] as const) {
      const link = sidebar(page).locator(`a[data-link="${key}"]`);
      await expect(link, key).toBeVisible();
      await expect(link, key).toHaveText(c[key].label);
      await expect(link, key).toHaveAttribute('href', c[key].href);
    }
  });

  // @spec JOURNEY-CALENDAR-SIDE-005
  test('without the journey’s scripts, or on short screens, the sidebar shows only its links', async ({ browser, page }) => {
    const { page: ns, context } = await noScriptPage(browser);
    await ns.setViewportSize({ width: 1280, height: 800 });
    await expect(cal(ns).locator('[data-sidebar] [data-mini-month]')).toBeHidden();
    await expect(cal(ns).locator('[data-sidebar] a[data-link="resume"]')).toBeVisible();
    await context.close();

    await open(page, { size: { width: 1280, height: 560 } });
    await expect(sidebar(page).locator('[data-mini-month]')).toBeHidden();
    await expect(sidebar(page).locator('a[data-link="resume"]')).toBeVisible();
  });

  // @spec JOURNEY-CALENDAR-SIDE-006
  test('screens narrower than 768 show no sidebar', async ({ page }) => {
    for (const width of [390, 767]) {
      await open(page, { size: { width, height: 844 } });
      await expect(sidebar(page), `at ${width}`).toBeHidden();
    }
  });
});

test.describe('today’s box', () => {
  // @spec JOURNEY-CALENDAR-TODAY-001
  test('today’s date number sits in a filled red circle', async ({ page }) => {
    await open(page);
    await expect(today(page)).toHaveAttribute('data-date', '2026-12-20');
    const circle = today(page).locator('[data-today-circle]');
    await expect(circle).toHaveText('20');
    const s = await circle.evaluate((el) => {
      const c = getComputedStyle(el);
      return { bg: c.backgroundColor, radius: c.borderRadius, w: el.getBoundingClientRect().width, h: el.getBoundingClientRect().height };
    });
    expect(s.bg).toBe(await tokenRgb(page, 'accent'));
    expect(s.radius).toMatch(/50%|9999?px|\d{3,}px/);
    await expectNear(s.w, s.h, 1, 'circle is round');
  });

  // @spec JOURNEY-CALENDAR-TODAY-002
  test('today’s box holds one event titled “What has Devarsh worked on?”', async ({ page }) => {
    await open(page);
    await expect(today(page).locator('[data-event]')).toHaveCount(1);
    await expect(today(page).locator('[data-event]')).toHaveText(/^\s*What has Devarsh worked on\?\s*$/);
    await expect(cal(page).locator('[data-event]')).toHaveCount(1);
  });

  // @spec JOURNEY-CALENDAR-TODAY-003
  test('on screens at least 600 pixels tall, “learn more” is in today’s box below the event', async ({ page }) => {
    for (const size of [{ width: 390, height: 844 }, { width: 1280, height: 800 }]) {
      await open(page, { size });
      await expect(today(page).locator('[data-learn-more]')).toHaveCount(1);
      const e = await box(today(page).locator('[data-event]'));
      const l = await box(learnMore(page));
      expect(l.y, `below the event at ${size.width}x${size.height}`).toBeGreaterThanOrEqual(e.y + e.height - 1);
    }
  });
});

test.describe('learn more', () => {
  // @spec JOURNEY-CALENDAR-LEARN-001
  test('“learn more” shows from the first frame, without hover or focus', async ({ page }) => {
    await open(page);
    await page.mouse.move(0, 0);
    await expect(learnMore(page)).toBeVisible();
    const s = await learnMore(page).evaluate((el) => ({ opacity: getComputedStyle(el).opacity, focused: el === document.activeElement }));
    expect(s.focused).toBe(false);
    expect(Number(s.opacity)).toBe(1);
  });

  // @spec JOURNEY-CALENDAR-LEARN-002
  test('“learn more” is a Tab-reachable link to the start of the laptop stop', async ({ page }) => {
    await open(page);
    const link = await learnMore(page).evaluate((el) => ({
      tag: el.tagName,
      href: el.getAttribute('href'),
      tabbable: (el as HTMLElement).tabIndex >= 0,
    }));
    expect(link.tag).toBe('A');
    expect(link.tabbable).toBe(true);
    expect(link.href).toMatch(/^#/);
    const target = await page.evaluate((id) => document.getElementById(id)?.getAttribute('data-stop'), link.href!.slice(1));
    expect(target).toBe('laptop');
  });

  // @spec JOURNEY-CALENDAR-LEARN-003
  test('with JavaScript running, activating “learn more” does not follow the link’s jump', async ({ page }) => {
    await open(page);
    await completeCalendar(page);
    expect(new URL(page.url()).hash).toBe('');
    expect(Number(await page.locator('section[data-stop="laptop"]').getAttribute('data-progress')), 'glided to the laptop').toBeCloseTo(0.6, 2);
  });

  const outline = (page: Page) =>
    learnMore(page).evaluate((el) => {
      const c = getComputedStyle(el);
      return {
        style: c.outlineStyle,
        color: c.outlineColor,
        ring: c.getPropertyValue('--ring-color').trim(),
        // The pulse is the ring that spreads from the outline (popup-control.css).
        animating: el.getAnimations({ subtree: true }).some((a) => a.playState === 'running'),
      };
    });

  // @spec JOURNEY-CALENDAR-LEARN-004
  test('in full motion, a highlight pulse, with no steady outline, surrounds “learn more”', async ({ page }) => {
    await open(page);
    const o = await outline(page);
    expect(o.style, 'no steady outline').toBe('none');
    expect(o.ring).toBe(await tokenRgb(page, 'highlight'));
    expect(o.animating).toBe(true);
  });

  // @spec JOURNEY-CALENDAR-LEARN-005
  test('in reduced motion, the highlight outline around “learn more” holds still', async ({ page }) => {
    await open(page, { reduced: true });
    const o = await outline(page);
    expect(o.style).not.toBe('none');
    expect(o.color).toBe(await tokenRgb(page, 'highlight'));
    expect(o.animating).toBe(false);
  });

  // @spec JOURNEY-CALENDAR-LEARN-004
  test('after the journey has started, the outline still pulses around “learn more” on returning to the calendar', async ({ page }) => {
    await open(page);
    await completeCalendar(page);
    await page.evaluate(() => window.scrollTo(0, 0));
    await settle(page);
    await page.mouse.click(5, 5);
    const o = await outline(page);
    expect(o.ring).toBe(await tokenRgb(page, 'highlight'));
    expect(o.animating).toBe(true);
  });
});

test.describe('screen sizes', () => {
  // @spec JOURNEY-CALENDAR-SIZE-001
  test('on screens under 600 pixels tall, today’s number, event and “learn more” sit on one line', async ({ page }) => {
    for (const size of [{ width: 800, height: 360 }, { width: 1280, height: 560 }]) {
      await open(page, { size });
      const [n, e, l] = await Promise.all([
        box(today(page).locator('[data-today-circle]')),
        box(today(page).locator('[data-event]')),
        box(learnMore(page)),
      ]);
      const mid = (b: { y: number; height: number }) => b.y + b.height / 2;
      await expectNear(mid(e), mid(n), Math.max(n.height, e.height) / 2, `event beside number at ${size.height}`);
      await expectNear(mid(l), mid(n), Math.max(n.height, l.height) / 2, `learn more beside number at ${size.height}`);
      expect(e.x).toBeGreaterThan(n.x);
      expect(l.x).toBeGreaterThan(e.x);
    }
  });

  // @spec JOURNEY-CALENDAR-SIZE-002
  test('from 320 pixels tall and 320 to 1920 wide, the heading and all of today’s box stay on screen', async ({ page }) => {
    for (const size of [
      { width: 320, height: 320 },
      { width: 320, height: 568 },
      { width: 390, height: 844 },
      { width: 800, height: 360 },
      { width: 1280, height: 800 },
      { width: 1920, height: 1080 },
      { width: 1920, height: 320 },
    ]) {
      await open(page, { size });
      for (const l of [cal(page).locator('[data-calendar-heading]'), today(page)]) {
        const b = await box(l);
        const label = `${size.width}x${size.height}`;
        expect(b.x, label).toBeGreaterThanOrEqual(0);
        expect(b.y, label).toBeGreaterThanOrEqual(0);
        expect(b.x + b.width, label).toBeLessThanOrEqual(size.width + 0.5);
        expect(b.y + b.height, label).toBeLessThanOrEqual(size.height + 0.5);
      }
      const overflowing = await today(page).evaluate((el) =>
        [...el.querySelectorAll('*')].some((c) => {
          const r = c.getBoundingClientRect(), b = el.getBoundingClientRect();
          return r.width > 0 && (r.left < b.left - 0.5 || r.right > b.right + 0.5 || r.top < b.top - 0.5 || r.bottom > b.bottom + 0.5);
        }),
      );
      expect(overflowing, `today's contents inside its box at ${size.width}x${size.height}`).toBe(false);
    }
  });
});

test.describe('no-script presentation', () => {
  // @spec JOURNEY-CALENDAR-NOSCRIPT-001
  test('the heading reads “Devarsh’s calendar”', async ({ browser }) => {
    const { page, context } = await noScriptPage(browser);
    await expect(cal(page).locator('[data-calendar-heading]')).toHaveText(/^\s*Devarsh['’]s calendar\s*$/);
    await context.close();
  });

  // @spec JOURNEY-CALENDAR-NOSCRIPT-002
  test('no box shows a date number and today’s box has no circle', async ({ browser }) => {
    const { page, context } = await noScriptPage(browser);
    const numbers = await cal(page).locator('[data-date-number]').evaluateAll((els) =>
      els.filter((e) => (e.textContent ?? '').trim() !== '' && getComputedStyle(e).display !== 'none').length,
    );
    expect(numbers).toBe(0);
    await expect(cal(page).locator('[data-today-circle]')).toBeHidden();
    await expect(today(page).locator('[data-event]')).toBeVisible();
    await expect(learnMore(page)).toBeVisible();
    await context.close();
  });

  // @spec JOURNEY-CALENDAR-NOSCRIPT-002
  test('after the loader falls back, late scripts still fill in no dates', async ({ page }) => {
    await page.clock.setFixedTime(TODAY);
    await page.route('**/_astro/*.js', async (route) => {
      await new Promise((r) => setTimeout(r, 9000));
      await route.continue();
    });
    await page.goto('/', { waitUntil: 'commit' });
    await expect(page.locator('html')).toHaveAttribute('data-mode', 'noscript', { timeout: 10000 });
    await page.waitForTimeout(2500);
    await expect(cal(page).locator('[data-calendar-heading]')).toHaveText(/calendar/);
    const numbers = await cal(page).locator('[data-date-number]').evaluateAll((els) =>
      els.filter((e) => (e.textContent ?? '').trim() !== '').length,
    );
    expect(numbers).toBe(0);
  });

  // @spec JOURNEY-CALENDAR-NOSCRIPT-003
  test('activating “learn more” moves the visitor to the start of the laptop stop', async ({ browser }) => {
    const { page, context } = await noScriptPage(browser);
    await learnMore(page).click();
    await page.waitForTimeout(200);
    await expectNear(await scrollY(page), await stopTop(page, 'laptop'), 2, 'at the laptop stop');
    await context.close();
  });
});

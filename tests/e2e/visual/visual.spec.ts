import { test, expect, type Page } from '@playwright/test';
import { openJourney, passBothGates, stop, stopTop, stopMaxScroll, settle, goToStop, expectNear, WITH_POPUP, WITH_OBJECT, type StopId } from '../helpers';

const control = (page: Page, id: StopId) => stop(page, id).locator('[data-popup-control]');
const popup = (page: Page, id: StopId) => stop(page, id).locator('[data-popup]');
const tokenRgb = (page: Page, role: string) =>
  page.evaluate((r) => {
    const probe = document.createElement('div');
    probe.style.color = `var(--${r})`;
    document.body.append(probe);
    const c = getComputedStyle(probe).color;
    probe.remove();
    return c;
  }, role);

const goTo = goToStop;
/** The laptop stop at rest, where its border shows (JOURNEY-LAPTOP-ZOOM-004). */
async function laptopAtRest(page: Page) {
  await page.evaluate((y) => window.scrollTo(0, y), await stopMaxScroll(page, 'laptop'));
  await settle(page);
}

test.describe('cartoon objects', () => {
  // @spec VISUAL-DRAW-001
  test('every main object is an inline SVG coloured only by color roles', async ({ page }) => {
    await openJourney(page);
    // The event stop's red dot is a light, not a drawn object (VISUAL-DRAW-001).
    for (const id of WITH_OBJECT.filter((s) => s !== 'event')) {
      const svg = stop(page, id).locator('[data-main-object] svg, svg[data-main-object]').first();
      await expect(svg, id).toHaveCount(1);
      const paints = await svg.evaluate((el) =>
        [...el.querySelectorAll('*')].flatMap((n) => ['fill', 'stroke'].map((a) => n.getAttribute(a)).filter(Boolean) as string[]),
      );
      for (const paint of paints) expect(paint, id).toMatch(/^(none|currentColor|var\(--[a-z-]+\))$/);
    }
  });

  // @spec VISUAL-DRAW-002
  test('drawings use flat fills: no gradients, patterns, filters or shadows', async ({ page }) => {
    await openJourney(page);
    const offenders = await page.evaluate(() =>
      [...document.querySelectorAll('section[data-stop] svg')].flatMap((svg) => [
        ...[...svg.querySelectorAll('linearGradient, radialGradient, pattern, filter')].map((n) => n.tagName),
        ...[svg, ...svg.querySelectorAll('*')]
          .filter((n) => {
            const s = getComputedStyle(n as Element);
            return s.filter !== 'none' || s.boxShadow !== 'none';
          })
          .map((n) => `${(n as Element).tagName} filter/shadow`),
      ]),
    );
    expect(offenders).toEqual([]);
  });

  // @spec VISUAL-DRAW-003
  test('in full motion the wire runs in ink through every stop from the laptop to the contact stop', async ({ page }) => {
    await openJourney(page);
    const ink = await tokenRgb(page, 'ink');
    for (const id of WITH_OBJECT) {
      // One wire, or at the buckets stop two pieces: in to the first bucket and out of the second.
      const wire = stop(page, id).locator('[data-wire]');
      expect(await wire.count(), id).toBe(id === 'buckets' ? 2 : 1);
      for (const stroke of await wire.evaluateAll((els) => els.map((el) => getComputedStyle(el).stroke))) expect(stroke, id).toBe(ink);
    }
    expect(await stop(page, 'calendar').locator('[data-wire]').count()).toBe(0);
  });

  // @spec VISUAL-DRAW-005
  test('in reduced motion each stop’s wire runs across its panel from edge to edge, through its main object', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await openJourney(page);
    const ink = await tokenRgb(page, 'ink');
    for (const id of WITH_OBJECT) {
      const r = await stop(page, id).evaluate((el) => {
        const box = (e: Element) => { const b = e.getBoundingClientRect(); return { x: b.x, y: b.y, w: b.width, h: b.height }; };
        // The wire's pieces together (the buckets stop's wire is broken by its pair of buckets).
        const pieces = [...el.querySelectorAll('[data-wire]')].map(box);
        const x0 = Math.min(...pieces.map((p) => p.x)), x1 = Math.max(...pieces.map((p) => p.x + p.w));
        const wire = { x: x0, y: pieces[0].y, w: x1 - x0, h: pieces[0].h };
        return { panel: box(el), wire, object: box(el.querySelector('[data-main-object]')!) };
      });
      expect(r.wire.w, `${id}: across`).toBeGreaterThan(r.wire.h);
      // The wire starts at the laptop stop's device and ends at the contact stop's object.
      if (id === 'laptop') expect(r.wire.x, 'laptop: from its main object').toBeLessThanOrEqual(r.object.x + r.object.w);
      else await expectNear(r.wire.x, r.panel.x, 1, `${id}: from the left edge`);
      if (id === 'contact') expect(r.wire.x + r.wire.w, 'contact: to its main object').toBeGreaterThanOrEqual(r.object.x);
      else await expectNear(r.wire.x + r.wire.w, r.panel.x + r.panel.w, 1, `${id}: to the right edge`);
      const y = r.wire.y + r.wire.h / 2;
      expect(y >= r.object.y && y <= r.object.y + r.object.h, `${id}: through its main object`).toBe(true);
      for (const stroke of await stop(page, id).locator('[data-wire]').evaluateAll((els) => els.map((el) => getComputedStyle(el).stroke))) expect(stroke, id).toBe(ink);
    }
  });

  // @spec VISUAL-DRAW-004
  test('the wire is 6 pixels wide', async ({ page }) => {
    await passBothGates(page);
    for (const id of WITH_OBJECT) {
      await goTo(page, id);
      const widths = await stop(page, id).locator('[data-wire]').evaluateAll((svgs) => svgs.map((svg) => {
        const line = svg.querySelector('line, path')!;
        return { stroke: parseFloat(getComputedStyle(line).strokeWidth), scaling: getComputedStyle(line).getPropertyValue('vector-effect') };
      }));
      for (const width of widths) expect(width, id).toEqual({ stroke: 6, scaling: 'non-scaling-stroke' });
    }
  });
});

test.describe('popup controls', () => {
  // @spec VISUAL-CLICK-001
  test('every popup control has a thick highlight border', async ({ page }) => {
    await passBothGates(page);
    const blue = await tokenRgb(page, 'highlight');
    for (const id of WITH_POPUP) {
      await goTo(page, id);
      const style = await control(page, id).evaluate((el) => {
        // Read the border at the start of its pulse (VISUAL-CLICK-004), where it is at full thickness.
        for (const a of el.getAnimations()) { a.pause(); a.currentTime = 0; }
        const s = getComputedStyle(el);
        return { color: s.outlineColor, width: parseFloat(s.outlineWidth), outline: s.outlineStyle };
      });
      expect(style.outline, id).not.toBe('none');
      expect(style.color, id).toBe(blue);
      expect(style.width, id).toBeGreaterThanOrEqual(3);
    }
  });

  const pulsing = (page: Page, id: StopId) =>
    control(page, id).evaluate((el) => el.getAnimations().some((a) => a.playState === 'running'));

  // @spec VISUAL-CLICK-004
  test('in full motion, every shown popup control’s border pulses, even after a popup has been opened', async ({ page }) => {
    await passBothGates(page);
    for (const id of WITH_POPUP) {
      await goTo(page, id);
      expect(await pulsing(page, id), id).toBe(true);
    }
    await goTo(page, 'laptop');
    await control(page, 'laptop').click();
    await page.keyboard.press('Escape');
    expect(await pulsing(page, 'laptop'), 'after a popup').toBe(true);
  });

  // @spec VISUAL-CLICK-005
  test('in reduced motion, popup control borders are steady', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await passBothGates(page);
    for (const id of WITH_POPUP) {
      expect(await pulsing(page, id), id).toBe(false);
      const style = await control(page, id).evaluate((el) => getComputedStyle(el).outlineStyle);
      expect(style, id).not.toBe('none');
    }
  });
});

test.describe('floating text', () => {
  // @spec VISUAL-TEXT-001
  test('floating text sits below its main object, never overlapping it, from 320 to 1920 pixels wide', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    for (const width of [320, 390, 768, 1280, 1920]) {
      await page.setViewportSize({ width, height: 800 });
      await openJourney(page);
      for (const id of WITH_OBJECT.filter((s) => s !== 'contact')) {
        const text = await stop(page, id).locator('[data-floating-text]').boundingBox();
        const object = await stop(page, id).locator('[data-main-object]').boundingBox();
        expect(text && object, `${id} at ${width}`).toBeTruthy();
        const overlap =
          text!.x < object!.x + object!.width && object!.x < text!.x + text!.width &&
          text!.y < object!.y + object!.height && object!.y < text!.y + text!.height;
        expect(overlap, `${id} at ${width}px`).toBe(false);
        expect(text!.y, `${id} below its main object at ${width}px`).toBeGreaterThanOrEqual(object!.y + object!.height - 1);
      }
    }
  });
});

test.describe('popup look', () => {
  // @spec VISUAL-POPUP-001
  test('an open popup is a centered card in the background color with an ink outline', async ({ page }) => {
    await passBothGates(page);
    await goTo(page, 'airport');
    await control(page, 'airport').click();
    const card = popup(page, 'airport');
    const box = (await card.boundingBox())!;
    const vp = page.viewportSize()!;
    expect(Math.abs(box.x + box.width / 2 - vp.width / 2)).toBeLessThanOrEqual(2);
    expect(Math.abs(box.y + box.height / 2 - vp.height / 2)).toBeLessThanOrEqual(2);
    const s = await card.evaluate((el) => {
      const c = getComputedStyle(el);
      return { backgroundColor: c.backgroundColor, borderTopColor: c.borderTopColor };
    });
    expect(s.backgroundColor).toBe(await tokenRgb(page, 'background'));
    expect(s.borderTopColor).toBe(await tokenRgb(page, 'ink'));
  });

  // @spec VISUAL-POPUP-002
  test('an open popup dims the page behind it', async ({ page }) => {
    await passBothGates(page);
    await goTo(page, 'airport');
    await control(page, 'airport').click();
    const backdrop = await popup(page, 'airport').evaluate((el) => getComputedStyle(el, '::backdrop').backgroundColor);
    expect(backdrop).toMatch(/rgba\(43, 43, 43, 0\.5\)/);
  });

  // @spec VISUAL-POPUP-003
  test('every popup has a visible close control in its top corner', async ({ page }) => {
    await passBothGates(page);
    for (const id of WITH_POPUP) {
      await goTo(page, id);
      await control(page, id).click();
      const card = (await popup(page, id).boundingBox())!;
      const close = popup(page, id).locator('[data-popup-close]');
      await expect(close, id).toBeVisible();
      const b = (await close.boundingBox())!;
      expect(b.y - card.y, `${id} near top`).toBeLessThan(48);
      expect(card.x + card.width - (b.x + b.width), `${id} near right`).toBeLessThan(48);
      await page.keyboard.press('Escape');
    }
  });
});

test.describe('typography', () => {
  // @spec VISUAL-TYPE-001
  test('floating text, popups, the calendar and the chat are set in Figtree', async ({ page }) => {
    await passBothGates(page);
    expect(await page.evaluate(() => document.fonts.check('16px Figtree'))).toBe(true);
    const families = await page.evaluate(() =>
      [
        ...document.querySelectorAll('[data-floating-text], [data-popup], section[data-stop="calendar"] .stage, [data-chat-name]'),
      ].map((el) => getComputedStyle(el).fontFamily),
    );
    for (const f of families) expect(f).toMatch(/^"?Figtree/);
  });

  // @spec VISUAL-TYPE-002
  test('the masked name is set in JetBrains Mono', async ({ page }) => {
    await passBothGates(page);
    expect(await page.evaluate(() => document.fonts.check('16px "JetBrains Mono"'))).toBe(true);
    const families = await page.locator('[data-visitor="masked-name"]').evaluateAll((els) => els.map((el) => getComputedStyle(el).fontFamily));
    expect(families.length).toBeGreaterThan(0);
    for (const f of families) expect(f).toMatch(/^"?JetBrains Mono/);
  });

  // @spec VISUAL-TYPE-003
  test('fonts come from the site itself, with no request to another origin', async ({ page }) => {
    const origins = new Set<string>();
    const fonts: string[] = [];
    page.on('request', (r) => {
      origins.add(new URL(r.url()).origin);
      if (r.resourceType() === 'font') fonts.push(r.url());
    });
    await passBothGates(page);
    await page.evaluate(() => document.fonts.ready);
    expect([...origins]).toEqual(['http://localhost:4322']);
    expect(fonts.length).toBeGreaterThan(0);
  });
});

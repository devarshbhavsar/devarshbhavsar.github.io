import { test, expect, type Page } from '@playwright/test';
import { openJourney, passBothGates, withScrollbarRoom, stop, stopTop, stopMaxScroll, settle, goToStop, expectNear, WITH_POPUP, WITH_OBJECT, type StopId, box, popup, control, tokenRgb, screenSize } from '../helpers';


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
  /** The pulsing ring's box shadow at 0, 600 and 1300 ms into its cycle: spread in pixels, opacity, color. */
  const ringCycle = (el: Element) => {
    const after = el.getAnimations({ subtree: true }).find((a) => (a.effect as KeyframeEffect | null)?.pseudoElement === '::after');
    const at = (t: number) => {
      after!.currentTime = t;
      const a = getComputedStyle(el, '::after');
      const fn = /rgba?\(([^)]*)\)/.exec(a.boxShadow);
      const rgb = fn ? fn[1].split(',').slice(0, 3).map((n) => parseFloat(n)) : [];
      const lengths = a.boxShadow.replace(/rgba?\([^)]*\)/, '').trim().split(/\s+/).map((n) => parseFloat(n));
      const alpha = parseFloat(a.opacity);
      return { rgb: rgb.join(', '), alpha, spread: lengths[3] ?? 0 };
    };
    if (!after) return { border: getComputedStyle(el).outlineStyle, own: el.getAnimations().length, cycle: null };
    after.pause();
    const cycle = { start: at(0), mid: at(600), late: at(1300) };
    after.play();
    return { border: getComputedStyle(el).outlineStyle, own: el.getAnimations().length, cycle };
  };

  // @spec VISUAL-CLICK-001
  test('every popup control is marked in highlight blue', async ({ page }) => {
    await passBothGates(page);
    const blue = await tokenRgb(page, 'highlight');
    for (const id of WITH_POPUP) {
      await goTo(page, id);
      const color = await control(page, id).evaluate((el) => getComputedStyle(el).getPropertyValue('--ring-color').trim());
      expect(color, id).toBe(blue);
    }
  });

  const pulsing = (page: Page, id: StopId) =>
    control(page, id).evaluate((el) => el.getAnimations({ subtree: true }).some((a) => a.playState === 'running'));

  // @spec VISUAL-CLICK-004
  test('in full motion, every shown popup control is marked only by a ring that grows from nothing and fades, even after a popup has been opened', async ({ page }) => {
    await passBothGates(page);
    const blue = (await tokenRgb(page, 'highlight')).replace(/^rgba?\(|\)$/g, '');
    for (const id of WITH_POPUP) {
      await goTo(page, id);
      const r = await control(page, id).evaluate(ringCycle);
      const m = { border: r.border, own: r.own, ...r.cycle };
      expect(m.border, `${id}: no steady border`).toBe('none');
      expect(m.own, `${id}: the control itself does not animate`).toBe(0);
      expect(r.cycle, `${id}: a ring runs`).not.toBeNull();
      expect(m.start!.spread, `${id}: from nothing`).toBeLessThan(0.5);
      expect(m.mid!.spread, `${id}: growing`).toBeGreaterThan(m.start!.spread + 4);
      expect(m.late!.spread, `${id}: further`).toBeGreaterThan(m.mid!.spread);
      expect(m.mid!.alpha, `${id}: fading`).toBeLessThan(m.start!.alpha);
      expect(m.late!.alpha, `${id}: almost gone`).toBeLessThan(0.15);
      expect(m.mid!.rgb, `${id}: in highlight blue`).toBe(blue);
    }
    await goTo(page, 'laptop');
    await control(page, 'laptop').click();
    await page.keyboard.press('Escape');
    expect(await pulsing(page, 'laptop'), 'after a popup').toBe(true);
  });

  // @spec VISUAL-CLICK-005
  test('in reduced motion, popup controls have a steady highlight border, with no ring', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await passBothGates(page);
    const blue = await tokenRgb(page, 'highlight');
    for (const id of WITH_POPUP) {
      expect(await pulsing(page, id), id).toBe(false);
      const s = await control(page, id).evaluate((el) => {
        const c = getComputedStyle(el);
        return { style: c.outlineStyle, color: c.outlineColor, width: parseFloat(c.outlineWidth), after: getComputedStyle(el, '::after').content };
      });
      expect(s.style, id).not.toBe('none');
      expect(s.color, id).toBe(blue);
      expect(s.width, `${id}: thick`).toBeGreaterThanOrEqual(3);
      expect(['none', 'normal'], `${id}: no ring`).toContain(s.after);
    }
  });

  // @spec VISUAL-CLICK-006
  test('every marker starts at least 8 pixels clear of its control, pulsing or steady', async ({ page }) => {
    const learn = (page: Page) => page.locator('section[data-stop="calendar"] [data-learn-more]');
    // Full motion: the box the ring grows from stands clear of the control on every side.
    await passBothGates(page);
    // How far the ring's box reaches past the control on its nearest side (its insets are negative).
    const clearance = (el: Element) => {
      const a = getComputedStyle(el, '::after');
      return -Math.max(parseFloat(a.top), parseFloat(a.left), parseFloat(a.right), parseFloat(a.bottom));
    };
    for (const id of WITH_POPUP) {
      await goTo(page, id);
      expect(await control(page, id).evaluate(clearance), id).toBeGreaterThanOrEqual(8);
    }
    await page.evaluate(() => window.scrollTo(0, 0));
    await settle(page);
    expect(await learn(page).evaluate(clearance), 'learn more').toBeGreaterThanOrEqual(8);
    // Reduced motion: the steady border's offset.
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.reload();
    await page.waitForSelector('html[data-ready]');
    for (const id of WITH_POPUP) {
      expect(await control(page, id).evaluate((el) => parseFloat(getComputedStyle(el).outlineOffset)), `${id}, reduced`).toBeGreaterThanOrEqual(8);
    }
    expect(await learn(page).evaluate((el) => parseFloat(getComputedStyle(el).outlineOffset)), 'learn more, reduced').toBeGreaterThanOrEqual(8);
  });
  // @spec VISUAL-CLICK-007
  test('the laptop’s and the pass’s markers start at least 20 pixels clear of them', async ({ page }) => {
    for (const size of [{ width: 1280, height: 800 }, { width: 390, height: 844 }]) {
      await page.setViewportSize(size);
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await openJourney(page);
      for (const id of ['laptop', 'airport'] as StopId[]) {
        const clear = await stop(page, id).evaluate((sec) => {
          const c = sec.querySelector('[data-popup-control]')!;
          const gap = parseFloat(getComputedStyle(c).outlineOffset);
          const r = c.getBoundingClientRect();
          const o = sec.querySelector('[data-main-object]')!.getBoundingClientRect();
          return Math.min(o.left - (r.left - gap), r.right + gap - o.right, o.top - (r.top - gap), r.bottom + gap - o.bottom);
        });
        expect(clear, `${id} at ${size.width}`).toBeGreaterThanOrEqual(20);
      }
    }
  });

  // @spec VISUAL-CLICK-008
  test('each stop’s floating text sits at least 8 pixels below its pulse’s furthest reach', async ({ page }) => {
    for (const size of [{ width: 1280, height: 800 }, { width: 390, height: 844 }, { width: 320, height: 640 }]) {
      await page.setViewportSize(size);
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await openJourney(page);
      for (const id of WITH_POPUP.filter((s) => s !== 'chat')) {
        const room = await stop(page, id).evaluate((sec) => {
          const c = sec.querySelector('[data-popup-control]')!;
          const cs = getComputedStyle(c);
          const reach = c.getBoundingClientRect().bottom + parseFloat(cs.getPropertyValue('--ring-gap')) + parseFloat(cs.getPropertyValue('--ring-spread'));
          return sec.querySelector('[data-floating-text]')!.getBoundingClientRect().top - reach;
        });
        expect(room, `${id} at ${size.width}x${size.height}`).toBeGreaterThanOrEqual(7.5);
      }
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
    const screenBefore = await screenSize(page);
    await control(page, 'airport').click();
    const card = popup(page, 'airport');
    const box = (await card.boundingBox())!;
    // Measured before the popup opens: while one is open the page's scrolling is locked, and
    // the browser then reports the width without the scrollbar's strip.
    const vp = { width: screenBefore.w, height: screenBefore.h };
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

test.describe('the screen', () => {
  // @spec VISUAL-SCREEN-001
  test('beside a scrollbar that takes room, objects, text and wires are sized and centered on the width beside it', async ({ page }) => {
    await withScrollbarRoom(page);
    for (const size of [{ width: 1280, height: 800 }, { width: 768, height: 1024 }]) {
      for (const reduced of [true, false]) {
        await page.setViewportSize(size);
        await page.emulateMedia({ reducedMotion: reduced ? 'reduce' : 'no-preference' });
        await passBothGates(page);
        const screen = await page.evaluate(() => document.documentElement.clientWidth);
        expect(screen, 'the scrollbar takes room').toBeLessThan(size.width - 10);
        for (const id of WITH_OBJECT.filter((s) => s !== 'chat')) {
          const at = `${id} at ${size.width}, ${reduced ? 'reduced' : 'full'}`;
          if (!reduced) {
            await page.evaluate((y) => window.scrollTo(0, y), await stopMaxScroll(page, id));
            await settle(page);
          } else {
            await stop(page, id).scrollIntoViewIfNeeded();
          }
          const m = await stop(page, id).evaluate((sec) => {
            const r = (q: string) => sec.querySelector(q)?.getBoundingClientRect() ?? null;
            const stage = sec.getBoundingClientRect();
            // The object as framed: its popup control's border where it has one, else the object.
            const o = r('[data-popup-control]') ?? r('[data-main-object]')!;
            const t = r('[data-floating-text]');
            const wires = [...sec.querySelectorAll('[data-wire]')].map((w) => w.getBoundingClientRect()).filter((w) => w.width > 0);
            return {
              left: stage.left, width: stage.width, object: (o.left + o.right) / 2 - stage.left, right: o.right - stage.left,
              text: t ? (t.left + t.right) / 2 - stage.left : null,
              wireRight: wires.length ? Math.max(...wires.map((w) => w.right)) - stage.left : null,
            };
          });
          await expectNear(m.width, screen, 1, `${at}: the stop is the screen's width`);
          if (id !== 'event') await expectNear(m.object, screen / 2, 2, `${at}: object centered`);
          if (id !== 'event') expect(m.right, `${at}: object inside the screen`).toBeLessThanOrEqual(screen);
          if (!reduced && id !== 'event' && id !== 'contact') {
            // Sized as a share of the screen, each object stays clear of the continue pill.
            const pill = await page.locator('[data-continue-pill]').boundingBox();
            const ring = await stop(page, id).locator('[data-popup-control]').evaluate((c) => {
              const r = c.getBoundingClientRect();
              const cs = getComputedStyle(c);
              return r.right + parseFloat(cs.getPropertyValue('--ring-gap')) + parseFloat(cs.getPropertyValue('--ring-spread'));
            });
            if (pill && size.width >= size.height) expect(ring, `${at}: the pulse clear of the pill`).toBeLessThan(pill.x);
          }
          if (m.text !== null && id !== 'event') await expectNear(m.text, screen / 2, 2, `${at}: text centered`);
          // The contact stop's wire ends at the sign (JOURNEY-CONTACT).
          if (m.wireRight !== null && id !== 'contact') await expectNear(m.wireRight, screen, 2, `${at}: wire to the screen's edge`);
        }
      }
    }
  });
});

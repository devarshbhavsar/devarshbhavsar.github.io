import { test, expect, type Page } from '@playwright/test';
import { openJourney, completeCalendar, stop, stopTop, stopMaxScroll, settle, expectNear } from '../helpers';
import content from '../../../src/content/stops.json' with { type: 'json' };

/*
 * Event stop markers (beyond those in helpers.ts):
 *   [data-dot]            the red dot; also the stop's popup control and main object
 *   [data-dot-core]       the dot itself
 *   [data-dot-glow]       the glow around it
 *   [data-dot-tail]       the fading tail behind it while it moves
 *   [data-event-title], [data-event-subtitle]   the floating text's two lines
 */

const ev = (page: Page) => stop(page, 'event');
const dot = (page: Page) => ev(page).locator('[data-dot]');
const core = (page: Page) => ev(page).locator('[data-dot-core]');
const viewport = (page: Page) => page.evaluate(() => ({ w: document.documentElement.clientWidth, h: innerHeight }));
const center = (b: { x: number; y: number; width: number; height: number }) => ({ x: b.x + b.width / 2, y: b.y + b.height / 2 });
/** The visible device of the laptop stop. */
const device = (page: Page) => stop(page, 'laptop').locator('[data-device]:visible');

async function open(page: Page, opts: { reduced?: boolean; size?: { width: number; height: number } } = {}) {
  await page.setViewportSize(opts.size ?? { width: 1280, height: 800 });
  await page.emulateMedia({ reducedMotion: opts.reduced ? 'reduce' : 'no-preference' });
  await openJourney(page);
  await completeCalendar(page);
}

/** Scroll so the event stop is at progress p. */
async function at(page: Page, p: number) {
  const top = await stopTop(page, 'event');
  const max = await stopMaxScroll(page, 'event');
  await page.evaluate((y) => window.scrollTo(0, y), Math.ceil(top + p * (max - top)));
  await settle(page, 250);
}

/** The highlight ring shows when it has a style and a color that is not fully transparent. */
const ringShown = (page: Page) =>
  dot(page).evaluate((el) => {
    const c = getComputedStyle(el);
    return c.outlineStyle !== 'none' && !/rgba\(.*,\s*0\)$|transparent/.test(c.outlineColor);
  });

async function accentRgb(page: Page) {
  return page.evaluate(() => {
    const probe = document.createElement('span');
    probe.style.color = 'var(--accent)';
    document.body.append(probe);
    const c = getComputedStyle(probe).color;
    probe.remove();
    return c;
  });
}
const rgbOnly = (c: string) => c.replace(/^rgba?\(/, '').split(',').slice(0, 3).map((n) => n.trim()).join(', ');

test.describe('the wire', () => {
  // @spec JOURNEY-EVENT-WIRE-001
  test('the wire runs at the resting device’s horizontal center', async ({ page }) => {
    for (const size of [{ width: 1280, height: 800 }, { width: 390, height: 844 }]) {
      await open(page, { size });
      await at(page, 0.55);
      const wire = (await ev(page).locator('[data-wire]').boundingBox())!;
      // Compare against the laptop stop's resting device.
      await page.evaluate((y) => window.scrollTo(0, y), Math.ceil(await stopMaxScroll(page, 'laptop')));
      await settle(page, 250);
      const d = (await device(page).boundingBox())!;
      await expectNear(wire.x + wire.width / 2, d.x + d.width / 2, 2, `at ${size.width}`);
    }
  });
});

test.describe('the dot', () => {
  // @spec JOURNEY-EVENT-DOT-001
  test('one dot in the accent color with an accent glow', async ({ page }) => {
    await open(page);
    await at(page, 0.55);
    await expect(core(page)).toHaveCount(1);
    const accent = rgbOnly(await accentRgb(page));
    expect(rgbOnly(await core(page).evaluate((el) => getComputedStyle(el).backgroundColor))).toBe(accent);
    const glow = ev(page).locator('[data-dot-glow]');
    await expect(glow).toBeVisible();
    expect(await glow.evaluate((el) => getComputedStyle(el).boxShadow)).toContain(accent.split(', ').join(', '));
  });

  // @spec JOURNEY-EVENT-DOT-002
  test('a fading tail follows the dot while it moves', async ({ page }) => {
    await open(page);
    for (const p of [0.2, 0.85]) {
      await at(page, p);
      const tail = ev(page).locator('[data-dot-tail]');
      await expect(tail, `at ${p}`).toBeVisible();
      expect(await tail.evaluate((el) => getComputedStyle(el).backgroundImage), `fades at ${p}`).toMatch(/gradient/);
    }
  });

  // @spec JOURNEY-EVENT-DOT-003
  test('the paused dot has no tail', async ({ page }) => {
    await open(page);
    await at(page, 0.55);
    await expect(ev(page).locator('[data-dot-tail]')).toBeHidden();
  });
});

test.describe('the dot emerging', () => {
  // @spec JOURNEY-EVENT-DOT-005
  test('nothing of the dot, glow or tail shows above the top of the wire', async ({ page }) => {
    await open(page);
    for (const p of [0.005, 0.02, 0.05]) {
      await at(page, p);
      const r = await page.evaluate(() => {
        const host = document.querySelector<HTMLElement>('#event [data-event-dot]')!;
        const wire = document.querySelector('#event [data-wire]')!.getBoundingClientRect();
        const clip = getComputedStyle(host).clipPath;
        const m = clip.match(/^inset\((-?[\d.]+)px/);
        const tail = document.querySelector('#event [data-dot-tail]')!.getBoundingClientRect();
        return { clip, clipTop: m ? host.getBoundingClientRect().top + parseFloat(m[1]) : null, wireTop: wire.top, tailTop: tail.top };
      });
      expect(r.clipTop, `clipped at ${p}: ${r.clip}`).not.toBeNull();
      // The clip's top edge is the wire's top: whatever lies above it is not drawn.
      await expectNear(r.clipTop!, r.wireTop, 3, `clip at the wire's top at ${p}`);
      expect(r.tailTop, `the tail would reach above the wire at ${p}`).toBeLessThan(r.wireTop + 40);
    }
  });
});

test.describe('the tail follows the dot’s speed', () => {
  const tailLength = (page: Page) =>
    ev(page).locator('[data-dot-tail]').evaluate((el) => (getComputedStyle(el).display === 'none' ? 0 : el.getBoundingClientRect().height));

  // @spec JOURNEY-EVENT-DOT-006
  test('leaving the pause, the tail grows out from nothing as the visitor scrolls', async ({ page }) => {
    await open(page);
    await at(page, 0.85);
    const full = await tailLength(page);
    const lengths: number[] = [];
    for (const p of [0.705, 0.72, 0.74, 0.76]) {
      await at(page, p);
      lengths.push(await tailLength(page));
    }
    expect(lengths[0], 'starts short').toBeLessThan(full * 0.25);
    for (let i = 1; i < lengths.length; i++) expect(lengths[i], `grows by ${i}`).toBeGreaterThan(lengths[i - 1]);
    expect(lengths[2], 'not yet full at 0.74').toBeLessThan(full);
  });

  // @spec JOURNEY-EVENT-DOT-008
  test('slowing into the chat device, the tail shrinks to nothing', async ({ page }) => {
    await open(page);
    const lengths: number[] = [];
    for (const p of [0.9, 0.95, 0.98, 0.995]) {
      await at(page, p);
      lengths.push(await tailLength(page));
    }
    for (let i = 1; i < lengths.length; i++) expect(lengths[i], `shrinks by ${i}`).toBeLessThan(lengths[i - 1]);
    expect(lengths[3], 'nearly gone').toBeLessThan(lengths[0] * 0.25);
  });

  // @spec JOURNEY-EVENT-DOT-007
  test('slowing into the pause, the tail shrinks to nothing', async ({ page }) => {
    await open(page);
    const lengths: number[] = [];
    for (const p of [0.3, 0.35, 0.38, 0.395]) {
      await at(page, p);
      lengths.push(await tailLength(page));
    }
    for (let i = 1; i < lengths.length; i++) expect(lengths[i], `shrinks by ${i}`).toBeLessThan(lengths[i - 1]);
    expect(lengths[3], 'nearly gone').toBeLessThan(lengths[0] * 0.25);
  });
});

test.describe('the dot’s size', () => {
  // @spec JOURNEY-EVENT-DOT-004
  test('the dot is 28 pixels across, with its ring around its glow', async ({ page }) => {
    await open(page);
    await at(page, 0.55);
    const c = (await core(page).boundingBox())!;
    await expectNear(c.width, 28, 1, 'width');
    await expectNear(c.height, 28, 1, 'height');
    const ring = (await dot(page).boundingBox())!;
    expect(ring.width, 'ring clears the dot').toBeGreaterThanOrEqual(c.width * 1.6);
  });
});

test.describe('the dot’s journey', () => {
  // @spec JOURNEY-EVENT-TRAVEL-001
  test('at progress 0 the screen is the resting laptop, with no dot yet', async ({ page }) => {
    await open(page);
    const max = await stopMaxScroll(page, 'laptop');
    await page.evaluate((y) => window.scrollTo(0, y), Math.ceil(max));
    await settle(page, 250);
    const rest = (await device(page).boundingBox())!;
    await at(page, 0);
    const now = (await device(page).boundingBox())!;
    await expectNear(now.x, rest.x, 2, 'device x');
    await expectNear(now.y, rest.y, 2, 'device y');
    await expect(core(page)).toBeHidden();
  });

  // @spec JOURNEY-EVENT-TRAVEL-002
  test('as progress passes 0 the dot appears at the top of the wire, at the device’s bottom edge', async ({ page }) => {
    await open(page);
    await at(page, 0);
    await page.evaluate(() => window.scrollBy(0, 2));
    await settle(page, 250);
    await expect(core(page)).toBeVisible();
    const c = center((await core(page).boundingBox())!);
    const d = (await device(page).boundingBox())!;
    await expectNear(c.x, d.x + d.width / 2, 4, 'x');
    await expectNear(c.y, d.y + d.height, 4, 'y');
  });

  // @spec JOURNEY-EVENT-TRAVEL-003
  test('over the first 40% the dot moves down and the device up, reaching mid-screen', async ({ page }) => {
    await open(page);
    // Down the wire: the dot's distance below the device's bottom edge grows, while the
    // device itself moves up the screen as the view follows the dot.
    const along: number[] = [];
    const devs: number[] = [];
    for (const p of [0.05, 0.15, 0.25, 0.35]) {
      await at(page, p);
      const d = (await device(page).boundingBox())!;
      along.push(center((await core(page).boundingBox())!).y - (d.y + d.height));
      devs.push(d.y);
    }
    for (let i = 1; i < along.length; i++) {
      expect(along[i], `dot down the wire by ${i}`).toBeGreaterThan(along[i - 1]);
      expect(devs[i], `device up by ${i}`).toBeLessThan(devs[i - 1]);
    }
    await at(page, 0.4);
    const v = await viewport(page);
    await expectNear(center((await core(page).boundingBox())!).y, v.h / 2, v.h * 0.02, 'mid-screen at 0.4');
  });

  // @spec JOURNEY-EVENT-TRAVEL-004
  test('from 40% to 70% the dot holds still at mid-screen', async ({ page }) => {
    for (const size of [{ width: 1280, height: 800 }, { width: 390, height: 844 }]) {
      await open(page, { size });
      const v = await viewport(page);
      for (const p of [0.42, 0.55, 0.68]) {
        await at(page, p);
        await expectNear(center((await core(page).boundingBox())!).y, v.h / 2, v.h * 0.02, `at ${p}, ${size.width}`);
      }
    }
  });

  // @spec JOURNEY-EVENT-TRAVEL-005
  test('over the last 30% the dot travels on down the wire into the chat device', async ({ page }) => {
    for (const size of [{ width: 1280, height: 800 }, { width: 390, height: 844 }]) {
      await open(page, { size });
      const ys: number[] = [];
      for (const p of [0.75, 0.85, 0.95]) {
        await at(page, p);
        // Down the wire: further down the page, whatever the view does.
        ys.push(center((await core(page).boundingBox())!).y + (await page.evaluate(() => window.scrollY)));
      }
      expect(ys[1], `moving down at ${size.width}`).toBeGreaterThan(ys[0]);
      expect(ys[2], `moving down at ${size.width}`).toBeGreaterThan(ys[1]);
      await at(page, 1);
      const chatDevice = (await stop(page, 'chat').locator('[data-device]:visible').boundingBox())!;
      const c = await core(page).evaluate((el) => { const r = el.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; });
      await expectNear(c.y, chatDevice.y + 40, 3, `40px inside the device’s top edge at ${size.width}`);
      await expectNear(c.x, chatDevice.x + chatDevice.width / 2, 2, `through the middle of the top edge at ${size.width}`);
    }
  });
});

test.describe('the dot as the popup control', () => {
  // @spec JOURNEY-EVENT-CONTROL-001
  test('the paused dot opens the Philips popup', async ({ page }) => {
    await open(page);
    await at(page, 0.55);
    await expect(dot(page)).toHaveAttribute('data-popup-control', '');
    await dot(page).click();
    const popup = ev(page).locator('[data-popup]');
    await expect(popup).toBeVisible();
    await expect(popup).toContainText(content.stops.event.role);
  });

  // @spec JOURNEY-EVENT-CONTROL-002
  test('the ring is hidden while the dot moves', async ({ page }) => {
    await open(page);
    for (const p of [0.2, 0.85]) {
      await at(page, p);
      await expect.poll(() => ringShown(page), `at ${p}`).toBe(false);
    }
  });

  // @spec JOURNEY-EVENT-CONTROL-003
  test('the ring shows around the paused dot', async ({ page }) => {
    await open(page);
    await at(page, 0.55);
    await expect.poll(() => ringShown(page)).toBe(true);
  });
});

test.describe('floating text', () => {
  const title = (page: Page) => ev(page).locator('[data-event-title]');
  const subtitle = (page: Page) => ev(page).locator('[data-event-subtitle]');

  // @spec JOURNEY-EVENT-TEXT-001
  test('the title reads “Notification System”', async ({ page }) => {
    await open(page);
    await at(page, 0.55);
    await expect(title(page)).toHaveText('Notification System');
  });

  // @spec JOURNEY-EVENT-TEXT-002
  test('the Philips line sits below the title in a smaller size', async ({ page }) => {
    await open(page);
    await at(page, 0.55);
    await expect(subtitle(page)).toHaveText('Philips Respironics Internship (2021)');
    const tb = (await title(page).boundingBox())!;
    const sb = (await subtitle(page).boundingBox())!;
    expect(sb.y).toBeGreaterThanOrEqual(tb.y + tb.height - 1);
    const size = (l: ReturnType<typeof title>) => l.evaluate((el) => parseFloat(getComputedStyle(el).fontSize));
    expect(await size(subtitle(page))).toBeLessThan(await size(title(page)));
  });

  // @spec JOURNEY-EVENT-TEXT-003
  test('on a wide screen the text sits to the right of the paused dot', async ({ page }) => {
    await open(page);
    await at(page, 0.55);
    const d = (await ev(page).locator('[data-dot-glow]').boundingBox())!;
    const t = (await ev(page).locator('[data-floating-text]').boundingBox())!;
    expect(t.x).toBeGreaterThanOrEqual(d.x + d.width);
  });

  // @spec JOURNEY-EVENT-TEXT-004
  test('on a tall screen the text sits below the paused dot', async ({ page }) => {
    await open(page, { size: { width: 390, height: 844 } });
    await at(page, 0.55);
    const d = (await ev(page).locator('[data-dot-glow]').boundingBox())!;
    const t = (await ev(page).locator('[data-floating-text]').boundingBox())!;
    expect(t.y).toBeGreaterThanOrEqual(d.y + d.height);
  });

  // @spec JOURNEY-EVENT-TEXT-005
  test('outside the pause the text is hidden', async ({ page }) => {
    await open(page);
    for (const p of [0.2, 0.85]) {
      await at(page, p);
      await expect(ev(page).locator('[data-floating-text]'), `at ${p}`).toBeHidden();
    }
  });

  // @spec JOURNEY-EVENT-TEXT-005
  test('leaving the pause, the text and ring are hidden at once, not faded out', async ({ page }) => {
    await open(page);
    for (const p of [0.2, 0.85]) {
      await at(page, 0.55);
      const top = await stopTop(page, 'event');
      const max = await stopMaxScroll(page, 'event');
      const after = await page.evaluate(async (y) => {
        window.scrollTo(0, y);
        await new Promise(requestAnimationFrame);
        await new Promise(requestAnimationFrame);
        const text = document.querySelector('#event [data-floating-text]')!;
        const ring = document.querySelector('#event [data-popup-control]')!;
        return { text: parseFloat(getComputedStyle(text).opacity), ring: getComputedStyle(ring).outlineColor };
      }, Math.ceil(top + p * (max - top)));
      expect(after.text, `text gone two frames after leaving for ${p}`).toBe(0);
      expect(after.ring, `ring gone two frames after leaving for ${p}`).toMatch(/rgba\(.*,\s*0\)$|transparent/);
    }
  });

  // @spec JOURNEY-EVENT-TEXT-006
  test('entering the pause, the text and ring fade in over 0.2 to 0.4 seconds', async ({ page }) => {
    await open(page);
    await at(page, 0.3);
    const top = await stopTop(page, 'event');
    const max = await stopMaxScroll(page, 'event');
    const samples: [number, number][] = await page.evaluate(async (y) => {
      const text = document.querySelector('#event [data-floating-text]')!;
      const out: [number, number][] = [];
      window.scrollTo(0, y);
      const t0 = performance.now();
      while (performance.now() - t0 < 800) {
        await new Promise(requestAnimationFrame);
        out.push([performance.now() - t0, parseFloat(getComputedStyle(text).opacity)]);
      }
      return out;
    }, Math.ceil(top + 0.55 * (max - top)));
    expect(samples.filter(([, o]) => o > 0.05 && o < 0.95).length, 'fades rather than switching').toBeGreaterThanOrEqual(3);
    const done = samples.find(([, o]) => o >= 0.99)![0];
    expect(done).toBeGreaterThanOrEqual(150);
    expect(done).toBeLessThanOrEqual(450);
    expect(await dot(page).evaluate((el) => getComputedStyle(el).transitionProperty), 'ring fades too').toMatch(/outline-color|all/);
  });
});

test.describe('modes', () => {
  // @spec JOURNEY-EVENT-MODE-001
  test('reduced motion shows the paused dot with its glow, ring and text', async ({ page }) => {
    await open(page, { reduced: true });
    await ev(page).scrollIntoViewIfNeeded();
    await settle(page, 250);
    await expect(core(page)).toBeVisible();
    await expect(ev(page).locator('[data-dot-glow]')).toBeVisible();
    await expect(ev(page).locator('[data-floating-text]')).toBeVisible();
    await expect.poll(() => ringShown(page)).toBe(true);
    await expect(ev(page).locator('[data-dot-tail]')).toBeHidden();
  });

  // @spec JOURNEY-EVENT-MODE-001
  test('the no-script presentation shows the paused dot with its glow, ring and text', async ({ browser }) => {
    const context = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 1280, height: 800 } });
    const page = await context.newPage();
    await page.goto('/');
    const s = page.locator('section[data-stop="event"]');
    await s.scrollIntoViewIfNeeded();
    await expect(s.locator('[data-dot-core]')).toBeVisible();
    await expect(s.locator('[data-dot-glow]')).toBeVisible();
    await expect(s.locator('[data-floating-text]')).toBeVisible();
    await expect(s.locator('[data-dot-tail]')).toBeHidden();
    const ring = await s.locator('[data-dot]').evaluate((el) => getComputedStyle(el).outlineStyle);
    expect(ring).not.toBe('none');
    await context.close();
  });
});

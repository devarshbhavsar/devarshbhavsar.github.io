import { test, expect, type Page } from '@playwright/test';
import { openJourney, completeCalendar, completeChat, stop, stopTop, stopMaxScroll, settle, expectNear, panInto } from '../helpers';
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
/** A device's box at the wire's height: a laptop's lid (its base is wider), or the whole phone. */
const side = async (d: ReturnType<Page['locator']>) => {
  const lid = d.locator('.lid');
  return (await (await lid.count() ? lid : d).boundingBox())!;
};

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
    return !/rgba\(.*,\s*0\)$|transparent/.test(getComputedStyle(el).getPropertyValue('--ring-color').trim());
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
  test('the wire runs across, level with the middle of the resting device’s screen', async ({ page }) => {
    for (const size of [{ width: 1280, height: 800 }, { width: 390, height: 844 }]) {
      await open(page, { size });
      await at(page, 0.375);
      const wire = (await ev(page).locator('[data-wire]').boundingBox())!;
      expect(wire.width, `horizontal at ${size.width}`).toBeGreaterThan(wire.height);
      // Compare against the laptop stop's resting device.
      await page.evaluate((y) => window.scrollTo(0, y), Math.ceil(await stopMaxScroll(page, 'laptop')));
      await settle(page, 250);
      const s = (await device(page).locator('[data-device-screen]').boundingBox())!;
      await expectNear(wire.y + wire.height / 2, s.y + s.height / 2, 2, `at ${size.width}`);
    }
  });
});

test.describe('the dot', () => {
  // @spec JOURNEY-EVENT-DOT-001
  test('one dot in the accent color with an accent glow', async ({ page }) => {
    await open(page);
    await at(page, 0.375);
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
    for (const p of [0.125, 0.75]) {
      await at(page, p);
      const tail = ev(page).locator('[data-dot-tail]');
      await expect(tail, `at ${p}`).toBeVisible();
      expect(await tail.evaluate((el) => getComputedStyle(el).backgroundImage), `fades at ${p}`).toMatch(/gradient/);
    }
  });

  // @spec JOURNEY-EVENT-DOT-003
  test('the paused dot has no tail', async ({ page }) => {
    await open(page);
    await at(page, 0.375);
    await expect(ev(page).locator('[data-dot-tail]')).toBeHidden();
  });
});

test.describe('the dot emerging', () => {
  // @spec JOURNEY-EVENT-DOT-005
  test('the dot, its glow and its tail are drawn behind the laptop', async ({ page }) => {
    for (const size of [{ width: 1280, height: 800 }, { width: 390, height: 844 }]) {
      await open(page, { size });
      let checked = 0;
      for (const p of [0.01, 0.03, 0.06, 0.1, 0.14]) {
        await at(page, p);
        const r = await page.evaluate(() => {
          const d = [...document.querySelectorAll<HTMLElement>('#laptop [data-device]')].find((x) => x.offsetParent !== null)!;
          const body = (d.querySelector('.lid') ?? d).getBoundingClientRect();
          const parts = ['[data-dot-core]', '[data-dot-glow]', '[data-dot-tail]'].map((q) => document.querySelector(`#event ${q}`)!);
          const over: string[] = [];
          let n = 0;
          for (const el of parts) {
            const b = el.getBoundingClientRect();
            // Points of this part that lie over the device's body.
            const x0 = Math.max(b.left, body.left) + 2, x1 = Math.min(b.right, body.right) - 2;
            const y0 = Math.max(b.top, body.top) + 2, y1 = Math.min(b.bottom, body.bottom) - 2;
            if (x1 <= x0 || y1 <= y0) continue;
            for (const fx of [0, 0.5, 1]) for (const fy of [0, 0.5, 1]) {
              const x = x0 + fx * (x1 - x0), y = y0 + fy * (y1 - y0);
              n++;
              const top = document.elementFromPoint(x, y);
              if (!top?.closest('#laptop')) over.push(`${el.getAttribute('class') ?? el.tagName} at ${Math.round(x)},${Math.round(y)}`);
            }
          }
          return { n, over };
        });
        checked += r.n;
        expect(r.over, `drawn over the device at ${p}, ${size.width}`).toEqual([]);
      }
      expect(checked, `the dot passes under the device at ${size.width}`).toBeGreaterThan(0);
    }
  });
});

test.describe('the tail follows the dot’s speed', () => {
  const tailLength = (page: Page) =>
    ev(page).locator('[data-dot-tail]').evaluate((el) => (getComputedStyle(el).display === 'none' ? 0 : el.getBoundingClientRect().width));

  // @spec JOURNEY-EVENT-DOT-006
  test('leaving the pause, the tail grows out from nothing as the visitor scrolls', async ({ page }) => {
    await open(page);
    await at(page, 0.75);
    const full = await tailLength(page);
    const lengths: number[] = [];
    for (const p of [0.505, 0.52, 0.54, 0.56]) {
      await at(page, p);
      lengths.push(await tailLength(page));
    }
    expect(lengths[0], 'starts short').toBeLessThan(full * 0.25);
    for (let i = 1; i < lengths.length; i++) expect(lengths[i], `grows by ${i}`).toBeGreaterThan(lengths[i - 1]);
    expect(lengths[2], 'not yet full at 0.54').toBeLessThan(full);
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
    for (const p of [0.19, 0.22, 0.24, 0.247]) {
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
    await at(page, 0.375);
    const c = (await core(page).boundingBox())!;
    await expectNear(c.width, 28, 1, 'width');
    await expectNear(c.height, 28, 1, 'height');
    const ring = (await dot(page).boundingBox())!;
    expect(ring.width, 'ring clears the dot').toBeGreaterThanOrEqual(c.width * 1.6);
  });
});

/** How far the view has moved along the strip: the event stop's stage starts one screen to the right. */
const viewAt = async (page: Page) => -(await ev(page).boundingBox())!.x;
const SIZES = [{ width: 1280, height: 800 }, { width: 390, height: 844 }];

test.describe('the dot’s journey', () => {
  // @spec JOURNEY-EVENT-TRAVEL-001
  test('at progress 0 the screen is the resting laptop, with the dot not drawn over it', async ({ page }) => {
    await open(page);
    const max = await stopMaxScroll(page, 'laptop');
    await page.evaluate((y) => window.scrollTo(0, y), Math.ceil(max));
    await settle(page, 250);
    const rest = (await device(page).boundingBox())!;
    await at(page, 0);
    const now = (await device(page).boundingBox())!;
    await expectNear(now.x, rest.x, 2, 'device x');
    await expectNear(now.y, rest.y, 2, 'device y');
    const front = await page.evaluate(() => {
      const c = document.querySelector('#event [data-dot-core]')!.getBoundingClientRect();
      return document.elementFromPoint(c.left + c.width / 2, c.top + c.height / 2)?.closest('section')?.id;
    });
    expect(front, 'the device covers the dot').toBe('laptop');
  });

  // @spec JOURNEY-EVENT-TRAVEL-002
  test('the dot stays in the middle of the screen, on the wire, the whole way', async ({ page }) => {
    for (const size of SIZES) {
      await open(page, { size });
      const v = await viewport(page);
      for (let p = 0.01; p <= 1.0001; p += 0.03) {
        await at(page, p);
        const r = await page.evaluate(() => {
          const c = document.querySelector('#event [data-dot-core]')!.getBoundingClientRect();
          const w = document.querySelector('#event [data-wire]')!.getBoundingClientRect();
          return { x: c.left + c.width / 2, y: c.top + c.height / 2, size: c.width, wire: w.top + w.height / 2 };
        });
        expect(r.size, `the dot is laid out at ${p.toFixed(2)}, ${size.width}`).toBeGreaterThan(0);
        await expectNear(r.x, v.w / 2, 2, `mid-screen at ${p.toFixed(2)}, ${size.width}`);
        await expectNear(r.y, r.wire, 2, `on the wire at ${p.toFixed(2)}, ${size.width}`);
      }
    }
  });

  // @spec JOURNEY-EVENT-TRAVEL-003
  test('over the first 25% the view moves right from the laptop to this stop', async ({ page }) => {
    for (const size of SIZES) {
      await open(page, { size });
      const devs: number[] = [];
      for (const p of [0, 0.05, 0.1, 0.15, 0.2, 0.25]) {
        await at(page, p);
        devs.push((await device(page).boundingBox())!.x);
      }
      for (let i = 1; i < devs.length; i++) expect(devs[i], `device moving left by step ${i}, ${size.width}`).toBeLessThan(devs[i - 1]);
      await expectNear(await viewAt(page), 0, 2, `this stop's screen in view at 0.25, ${size.width}`);
      const d = (await side(device(page)));
      expect(d.x + d.width, `device out of view at 0.25, ${size.width}`).toBeLessThanOrEqual(1);
    }
  });

  // @spec JOURNEY-EVENT-TRAVEL-004
  test('from 25% to 50% the view holds still', async ({ page }) => {
    for (const size of SIZES) {
      await open(page, { size });
      const where = async () => ({
        event: (await ev(page).boundingBox())!.x,
        chat: (await stop(page, 'chat').boundingBox())!.x,
        dot: center((await core(page).boundingBox())!).x,
      });
      await at(page, 0.25);
      const first = await where();
      for (const p of [0.3, 0.375, 0.45, 0.5]) {
        await at(page, p);
        const now = await where();
        await expectNear(now.event, first.event, 1, `this stop unmoved at ${p}, ${size.width}`);
        await expectNear(now.chat, first.chat, 1, `the chat stop unmoved at ${p}, ${size.width}`);
        await expectNear(now.dot, first.dot, 1, `the dot unmoved at ${p}, ${size.width}`);
      }
    }
  });

  // @spec JOURNEY-EVENT-TRAVEL-005
  test('over the last half the view moves on to the chat, where the dot ends behind the device', async ({ page }) => {
    for (const size of SIZES) {
      await open(page, { size });
      const chatDevice = stop(page, 'chat').locator('[data-device]:visible');
      const lefts: number[] = [];
      for (const p of [0.5, 0.6, 0.75, 0.9, 1]) {
        await at(page, p);
        lefts.push((await chatDevice.boundingBox())!.x);
      }
      for (let i = 1; i < lefts.length; i++) expect(lefts[i], `chat device moving left by step ${i}, ${size.width}`).toBeLessThan(lefts[i - 1]);
      await expectNear((await stop(page, 'chat').boundingBox())!.x, 0, 2, `the chat stop's screen in view at 1, ${size.width}`);
      const front = await page.evaluate(() => {
        const c = document.querySelector('#event [data-dot-core]')!.getBoundingClientRect();
        return document.elementFromPoint(c.left + c.width / 2, c.top + c.height / 2)?.closest('section')?.id;
      });
      expect(front, `the device covers the dot at 1, ${size.width}`).toBe('chat');
    }
  });

  // @spec JOURNEY-EVENT-TRAVEL-006
  test('the view never moves left as progress rises', async ({ page }) => {
    for (const size of SIZES) {
      await open(page, { size });
      let before = -Infinity;
      for (let p = 0; p <= 1.0001; p += 0.025) {
        await at(page, p);
        const now = await viewAt(page);
        expect(now, `at ${p.toFixed(3)}, ${size.width}`).toBeGreaterThanOrEqual(before - 0.5);
        before = now;
      }
    }
  });

  // @spec JOURNEY-EVENT-TRAVEL-007
  test('the view eases into and out of each leg', async ({ page }) => {
    await open(page);
    const moved = async (a: number, b: number) => {
      await at(page, a);
      const from = await viewAt(page);
      await at(page, b);
      return Math.abs((await viewAt(page)) - from);
    };
    for (const [start, end] of [[0, 0.25], [0.5, 1]]) {
      const mid = (start + end) / 2;
      const middle = await moved(mid - 0.005, mid + 0.005);
      expect(middle, `moving midway through ${start}–${end}`).toBeGreaterThan(4);
      expect(await moved(start, start + 0.01), `setting off at ${start}`).toBeLessThan(middle * 0.25);
      expect(await moved(end - 0.01, end), `arriving at ${end}`).toBeLessThan(middle * 0.25);
    }
  });

  // @spec JOURNEY-EVENT-TRAVEL-009
  test('the dot is in sight once it is clear of the laptop', async ({ page }) => {
    for (const size of SIZES) {
      await open(page, { size });
      let seen = 0;
      for (let p = 0; p <= 0.2501; p += 0.01) {
        await at(page, p);
        const r = await page.evaluate(() => {
          const core = document.querySelector('#event [data-dot-core]')!;
          const c = core.getBoundingClientRect();
          const d = [...document.querySelectorAll<HTMLElement>('#laptop [data-device]')].find((x) => x.offsetParent !== null)!;
          const right = (d.querySelector('.lid') ?? d).getBoundingClientRect().right;
          const x = c.left + c.width / 2, y = c.top + c.height / 2;
          return { x, right, shown: document.elementsFromPoint(x, y).includes(core) };
        });
        // Clear of the device's outline, the dot is what is drawn at its own center.
        if (r.x > r.right + 14) { seen++; expect(r.shown, `drawn at ${p.toFixed(2)}, ${size.width}`).toBe(true); }
      }
      expect(seen, `the dot clears the laptop before the pause at ${size.width}`).toBeGreaterThan(0);
    }
  });

  // @spec JOURNEY-EVENT-TRAVEL-008
  test('the dot stays in sight until it reaches the chat device', async ({ page }) => {
    for (const size of SIZES) {
      await open(page, { size });
      for (let p = 0.5; p <= 1.0001; p += 0.025) {
        await at(page, p);
        const r = await page.evaluate(() => {
          const core = document.querySelector('#event [data-dot-core]')!;
          const c = core.getBoundingClientRect();
          const d = [...document.querySelectorAll<HTMLElement>('#chat [data-device]')].find((x) => x.offsetParent !== null)!;
          const x = c.left + c.width / 2;
          const y = c.top + c.height / 2;
          const left = (d.querySelector('.lid') ?? d).getBoundingClientRect().left;
          return { x, left, shown: x >= 0 && document.elementsFromPoint(x, y).includes(core) };
        });
        // Clear of the device's outline, the dot is what is drawn at its own center.
        if (r.x < r.left - 14) expect(r.shown, `drawn at ${p.toFixed(3)}, ${size.width}`).toBe(true);
      }
    }
  });
});

test.describe('the dot past its stretch', () => {
  /** Whether any part of the event dot (core, glow or tail) is drawn inside the window. */
  const anyShown = (page: Page) => page.evaluate(() =>
    [...document.querySelectorAll<HTMLElement>('#event [data-dot-core], #event [data-dot-glow], #event [data-dot-tail]')].some((e) => {
      const r = e.getBoundingClientRect();
      return getComputedStyle(e).visibility === 'visible' && r.right > 0 && r.left < innerWidth && r.width > 0;
    }));

  // @spec JOURNEY-EVENT-TRAVEL-008
  test('nothing of the dot shows at the chat stop or in the pan on to the buckets, and it is back when the visitor returns', async ({ page }) => {
    for (const size of SIZES) {
      await open(page, { size });
      await at(page, 1);
      await completeChat(page, 'Sam');
      for (const f of [0, 0.1, 0.25, 0.4, 0.5, 0.6, 0.75, 0.9]) {
        await panInto(page, 'buckets', f);
        expect(await anyShown(page), `no event dot ${f} of the way into the buckets, ${size.width}`).toBe(false);
      }
      await at(page, 0.4);
      expect(await anyShown(page), `the paused dot is back, ${size.width}`).toBe(true);
    }
  });
});

test.describe('the dot as the popup control', () => {
  // @spec JOURNEY-EVENT-CONTROL-001
  test('the paused dot opens the Philips popup', async ({ page }) => {
    await open(page);
    await at(page, 0.375);
    await expect(dot(page)).toHaveAttribute('data-popup-control', '');
    await dot(page).click();
    const popup = ev(page).locator('[data-popup]');
    await expect(popup).toBeVisible();
    await expect(popup).toContainText(content.stops.event.role);
  });

  // @spec JOURNEY-EVENT-CONTROL-002
  test('the ring is hidden while the dot moves', async ({ page }) => {
    await open(page);
    for (const p of [0.125, 0.75]) {
      await at(page, p);
      await expect.poll(() => ringShown(page), `at ${p}`).toBe(false);
    }
  });

  // @spec JOURNEY-EVENT-CONTROL-003
  test('the ring shows around the paused dot', async ({ page }) => {
    await open(page);
    await at(page, 0.375);
    await expect.poll(() => ringShown(page)).toBe(true);
  });
});

test.describe('floating text', () => {
  const title = (page: Page) => ev(page).locator('[data-event-title]');
  const subtitle = (page: Page) => ev(page).locator('[data-event-subtitle]');

  // @spec JOURNEY-EVENT-TEXT-001
  test('the title reads “Notification System”', async ({ page }) => {
    await open(page);
    await at(page, 0.375);
    await expect(title(page)).toHaveText('Notification System');
  });

  // @spec JOURNEY-EVENT-TEXT-002
  test('the Philips line sits below the title in a smaller size', async ({ page }) => {
    await open(page);
    await at(page, 0.375);
    await expect(subtitle(page)).toHaveText('Philips Respironics Internship (2021)');
    const tb = (await title(page).boundingBox())!;
    const sb = (await subtitle(page).boundingBox())!;
    expect(sb.y).toBeGreaterThanOrEqual(tb.y + tb.height - 1);
    const size = (l: ReturnType<typeof title>) => l.evaluate((el) => parseFloat(getComputedStyle(el).fontSize));
    expect(await size(subtitle(page))).toBeLessThan(await size(title(page)));
  });

  // @spec JOURNEY-EVENT-TEXT-003
  test('the text sits below the paused dot, centered under it, on every screen', async ({ page }) => {
    for (const size of [{ width: 1280, height: 800 }, { width: 390, height: 844 }]) {
      await open(page, { size });
      await at(page, 0.375);
      const v = await viewport(page);
      const ring = (await dot(page).boundingBox())!;
      const t = (await ev(page).locator('[data-floating-text]').boundingBox())!;
      expect(t.y, `below the ring at ${size.width}`).toBeGreaterThanOrEqual(ring.y + ring.height);
      await expectNear(t.x + t.width / 2, ring.x + ring.width / 2, v.w * 0.02, `centered at ${size.width}`);
      expect(t.y + t.height, `on screen at ${size.width}`).toBeLessThanOrEqual(v.h);
    }
  });

  // @spec JOURNEY-EVENT-TEXT-005
  test('outside the pause the text is hidden', async ({ page }) => {
    await open(page);
    for (const p of [0.125, 0.75]) {
      await at(page, p);
      await expect(ev(page).locator('[data-floating-text]'), `at ${p}`).toBeHidden();
    }
  });

  // @spec JOURNEY-EVENT-TEXT-005
  test('leaving the pause, the text and ring are hidden at once, not faded out', async ({ page }) => {
    await open(page);
    for (const p of [0.125, 0.75]) {
      await at(page, 0.375);
      const top = await stopTop(page, 'event');
      const max = await stopMaxScroll(page, 'event');
      const after = await page.evaluate(async (y) => {
        window.scrollTo(0, y);
        await new Promise(requestAnimationFrame);
        await new Promise(requestAnimationFrame);
        const text = document.querySelector('#event [data-floating-text]')!;
        const ring = document.querySelector('#event [data-popup-control]')!;
        return { text: parseFloat(getComputedStyle(text).opacity), ring: getComputedStyle(ring).getPropertyValue('--ring-color').trim() };
      }, Math.ceil(top + p * (max - top)));
      expect(after.text, `text gone two frames after leaving for ${p}`).toBe(0);
      expect(after.ring, `ring gone two frames after leaving for ${p}`).toMatch(/rgba\(.*,\s*0\)$|transparent/);
    }
  });

  // @spec JOURNEY-EVENT-TEXT-006
  test('entering the pause, the text and ring fade in over 0.2 to 0.4 seconds', async ({ page }) => {
    await open(page);
    await at(page, 0.19);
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
    }, Math.ceil(top + 0.375 * (max - top)));
    expect(samples.filter(([, o]) => o > 0.05 && o < 0.95).length, 'fades rather than switching').toBeGreaterThanOrEqual(3);
    const done = samples.find(([, o]) => o >= 0.99)![0];
    expect(done).toBeGreaterThanOrEqual(150);
    expect(done).toBeLessThanOrEqual(450);
    expect(await dot(page).evaluate((el) => getComputedStyle(el).transitionProperty), 'ring fades too').toMatch(/--ring-color|outline-color|all/);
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

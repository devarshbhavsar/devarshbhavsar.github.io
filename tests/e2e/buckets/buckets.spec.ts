import { test, expect, type Page, type Locator } from '@playwright/test';
import { openJourney, completeCalendar, completeChat, passBothGates, stop, stopTop, stopMaxScroll, settle, expectNear, goToStop, panInto, box, cx, cy, popup, control, WIDE, TALL, tokenRgb, openJourneyAt, type Size, screenSize } from '../helpers';
import content from '../../../src/content/stops.json' with { type: 'json' };

/*
 * Buckets stop markers (beyond those in helpers.ts):
 *   [data-pair]                          the two buckets together (inside the popup control)
 *   [data-bucket="first|second"]         one bucket's drawing
 *   [data-bucket-front]                  a bucket's front, which hides the lower part of its files
 *   [data-file][data-in="first|second"]  a file standing in a bucket; data-index 0..2, left to right
 *   [data-line]                          a stroke standing for a line of text on a file; three, top to bottom
 *   [data-handle], [data-stud]           a bucket's handle and the stud it pivots on
 *   [data-copy]                          a file in flight; data-index 0..2, data-state waiting|flying|landed
 *   section[data-round]                  counts the rounds of the copy started so far
 *   [data-wire="in"], [data-wire="out"]  the wire coming in to the first bucket, and leaving the second
 *   [data-arrival-dot]                   the red dot carrying the visitor's answer from the chat to the first bucket
 *   section[data-arrived], [data-risen]  the visitor's data has arrived in the first bucket; its files stand
 */

const buckets = (page: Page) => stop(page, 'buckets');
const pair = (page: Page) => buckets(page).locator('[data-pair]');
const bucket = (page: Page, which: 'first' | 'second') => buckets(page).locator(`[data-bucket="${which}"]`);
const front = (page: Page, which: 'first' | 'second') => bucket(page, which).locator('[data-bucket-front]');
const files = (page: Page, which: 'first' | 'second') => buckets(page).locator(`[data-file][data-in="${which}"]`);
const copies = (page: Page) => buckets(page).locator('[data-copy]');


async function open(page: Page, opts: { reduced?: boolean; size?: Size } = {}) {
  // Answering the chat glides on to the buckets stop's catch point, its start.
  await openJourneyAt(page, { reduced: opts.reduced, size: opts.size ?? WIDE, through: 'both' });
  if (!opts.reduced) await expect(buckets(page)).toHaveAttribute('data-risen', 'true');
}

/** The chat device's right side on screen, at the wire's height: a laptop's lid, or the phone. */
function chatRightIn() {
  const d = [...document.querySelectorAll<HTMLElement>('#chat [data-device]')].find((x) => x.offsetParent !== null)!;
  return (d.querySelector('.lid') ?? d).getBoundingClientRect().right;
}

type DotFrame = { t: number; shown: boolean; x: number; y: number; visL: number; visR: number; chatR: number; wallL: number; pan: number; first: number[]; f0y: number; second: number[]; arrived: boolean; risen: boolean; round: number };

/** Answer the chat and record the dot, the pan and the files on every frame, from just before answering. */
async function recordArrival(page: Page, size = WIDE, ms = 3200) {
  await page.setViewportSize(size);
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await openJourney(page);
  await completeCalendar(page);
  await page.evaluate((y) => window.scrollTo(0, y), await stopTop(page, 'chat'));
  await settle(page);
  await page.evaluate(([src, ms]) => {
    const chatRight = new Function(`return (${src})()`) as () => number;
    const w = window as unknown as { arrival?: DotFrame[]; arrivalDone?: boolean };
    const section = document.querySelector<HTMLElement>('section[data-stop="buckets"]')!;
    const frames: DotFrame[] = [];
    w.arrival = frames;
    const start = performance.now();
    const tick = () => {
      const t = performance.now() - start;
      const dot = section.querySelector<HTMLElement>('[data-arrival-dot]')!;
      const core = dot.querySelector<HTMLElement>('[data-dot-core]')!.getBoundingClientRect();
      const host = dot.getBoundingClientRect();
      const shown = getComputedStyle(dot).visibility !== 'hidden' && getComputedStyle(dot).display !== 'none';
      // The part of the dot's drawing left unclipped: clip-path inset(top right bottom left), relative to its box.
      const m = /inset\(([-\d.]+)px ([-\d.]+)px ([-\d.]+)px ([-\d.]+)px\)/.exec(getComputedStyle(dot).clipPath);
      const visL = m ? host.left + parseFloat(m[4]) : -Infinity;
      const visR = m ? host.right - parseFloat(m[2]) : Infinity;
      const op = (q: string) => [...section.querySelectorAll<HTMLElement>(q)].map((f) => parseFloat(getComputedStyle(f).opacity));
      frames.push({
        t, shown, x: (core.left + core.right) / 2, y: (core.top + core.bottom) / 2, visL, visR,
        chatR: chatRight(), wallL: section.querySelector('[data-wire="in"]')!.getBoundingClientRect().right,
        pan: Math.min(1, Math.max(0, 1 - section.getBoundingClientRect().left / document.documentElement.clientWidth)),
        first: op('[data-file][data-in="first"]'), f0y: section.querySelector('[data-file][data-in="first"] [data-sheet]')!.getBoundingClientRect().top, second: op('[data-file][data-in="second"]'),
        arrived: section.dataset.arrived === 'true', risen: section.dataset.risen === 'true', round: Number(section.dataset.round),
      });
      if (t < ms) requestAnimationFrame(tick);
      else w.arrivalDone = true;
    };
    requestAnimationFrame(tick);
  }, [chatRightIn.toString(), ms] as const);
  await page.waitForTimeout(300);
  await completeChat(page);
  await page.waitForFunction(() => (window as unknown as { arrivalDone?: boolean }).arrivalDone, null, { timeout: ms + 5000 });
  return page.evaluate(() => (window as unknown as { arrival: DotFrame[] }).arrival);
}

/** Wait for the next round of the copy to start; resolves with its start time on the page's clock. */
async function nextRound(page: Page): Promise<number> {
  return page.evaluate(() => new Promise<number>((resolve, reject) => {
    const section = document.querySelector<HTMLElement>('section[data-stop="buckets"]')!;
    const timer = setTimeout(() => reject(new Error('no new round within 6 s')), 6000);
    const watch = new MutationObserver(() => {
      watch.disconnect();
      clearTimeout(timer);
      resolve(performance.now());
    });
    watch.observe(section, { attributes: true, attributeFilter: ['data-round'] });
  }));
}

/** Record every copy's and every second-bucket file's state on each frame, for `ms` milliseconds. */
async function recordRound(page: Page, ms: number) {
  return page.evaluate(async (ms) => {
    const section = document.querySelector('section[data-stop="buckets"]')!;
    const frames: { t: number; round: number; copies: { state: string; x: number; y: number; bottom: number; angle: number }[]; second: { opacity: number; scaleY: number }[] }[] = [];
    const start = performance.now();
    await new Promise<void>((done) => {
      const tick = () => {
        const t = performance.now() - start;
        frames.push({
          t,
          round: Number(section.getAttribute('data-round')),
          copies: [...section.querySelectorAll<SVGGraphicsElement>('[data-copy]')].map((c) => {
            const r = c.getBoundingClientRect();
            const t = getComputedStyle(c).transform;
            const m = new DOMMatrix(t === 'none' ? undefined : t);
            // Clockwise on screen is positive: the top tipping toward the second bucket.
            return { state: c.dataset.state ?? '', x: r.left, y: r.top, bottom: r.bottom, angle: (Math.atan2(m.b, m.a) * 180) / Math.PI };
          }),
          second: [...section.querySelectorAll<SVGGraphicsElement>('[data-file][data-in="second"]')].map((f) => {
            const m = new DOMMatrix(getComputedStyle(f).transform === 'none' ? undefined : getComputedStyle(f).transform);
            return { opacity: parseFloat(getComputedStyle(f).opacity), scaleY: m.d };
          }),
        });
        if (t < ms) requestAnimationFrame(tick);
        else done();
      };
      requestAnimationFrame(tick);
    });
    return frames;
  }, ms);
}

test.describe('the picture', () => {
  // @spec JOURNEY-BUCKETS-DRAW-001
  test('two buckets of the same drawing, in the bucket colors, with no text or logo', async ({ page }) => {
    await open(page);
    await expect(buckets(page).locator('[data-bucket]')).toHaveCount(2);
    // The bucket's own drawing: everything in it but the files standing in it.
    const own = (g: Element) => [...g.querySelectorAll('path, ellipse, rect')].filter((s) => !s.closest('[data-file]')).map((s) => s.outerHTML.replace(/\s+/g, ' '));
    const shapes = await bucket(page, 'first').evaluate(own);
    const shapes2 = await bucket(page, 'second').evaluate(own);
    expect(shapes2, 'the same drawing').toEqual(shapes);
    // A pail: a handle on a stud on the front, its arm reaching out past the right wall.
    for (const which of ['first', 'second'] as const) {
      await expect(bucket(page, which).locator('[data-stud]')).toHaveCount(1);
      const handle = await box(bucket(page, which).locator('[data-handle]'));
      const body = await box(bucket(page, which).locator('[data-bucket-outline]'));
      const stud = await box(bucket(page, which).locator('[data-stud]'));
      expect(cx(stud) > body.x && cx(stud) < body.x + body.width, `${which}: the stud on the front`).toBe(true);
      expect(handle.x + handle.width, `${which}: the handle reaches past the right wall`).toBeGreaterThan(body.x + body.width + 2);
    }
    const allowed = await Promise.all(['body', 'shade', 'dark', 'ink'].map((t) => tokenRgb(page, t)));
    for (const which of ['first', 'second'] as const) {
      expect(await bucket(page, which).locator('text').count(), 'no text').toBe(0);
      const fills = await bucket(page, which).evaluate((g) =>
        [...g.querySelectorAll<SVGElement>('path, ellipse, rect')].filter((s) => !s.closest('[data-file]')).map((s) => getComputedStyle(s).fill).filter((f) => f !== 'none'));
      for (const f of fills) expect(allowed, `fill ${f}`).toContain(f);
    }
  });

  // @spec JOURNEY-BUCKETS-DRAW-002, JOURNEY-BUCKETS-DRAW-003, JOURNEY-BUCKETS-DRAW-004, JOURNEY-BUCKETS-DRAW-005, JOURNEY-BUCKETS-DRAW-006
  test('the pair sits centered on the wire, sized to the screen, each bucket about as tall as wide', async ({ page }) => {
    for (const size of [WIDE, TALL]) {
      await open(page, { size });
      const p = await box(pair(page));
      // What is drawn: from the first bucket's left side to the second bucket's handle at its furthest.
      const drawn = await buckets(page).evaluate((el) => {
        const first = el.querySelector('[data-bucket="first"] [data-bucket-outline]')!.getBoundingClientRect();
        const handle = el.querySelector('[data-bucket="second"] [data-handle]')!.getBoundingClientRect();
        return { left: first.left, right: handle.right };
      });
      await expectNear((drawn.left + drawn.right) / 2, (await screenSize(page)).w / 2, 2, `pair centered as drawn at ${size.width}`);
      const ratio = p.width / (await screenSize(page)).w;
      const [lo, hi] = size.width >= size.height ? [0.45, 0.55] : [0.65, 0.75];
      expect(ratio, `pair width at ${size.width}`).toBeGreaterThanOrEqual(lo);
      expect(ratio).toBeLessThanOrEqual(hi);
      // Clear of the scroll-to-continue pill at the right edge.
      const pill = page.locator('[data-continue-pill]');
      await expect(pill).toBeVisible();
      expect(p.x + p.width, `pair clear of the pill at ${size.width}`).toBeLessThanOrEqual((await box(pill)).x);
      for (const which of ['first', 'second'] as const) {
        const body = await box(bucket(page, which).locator('[data-bucket-outline]'));
        await expectNear(cy(body), size.height / 2, 2, `${which} bucket on the wire at ${size.width}`);
        expect(body.height / body.width, `${which} bucket about as tall as wide`).toBeGreaterThanOrEqual(0.9);
        expect(body.height / body.width).toBeLessThanOrEqual(1.1);
      }
    }
  });
});

test.describe('the gap', () => {
  // @spec JOURNEY-BUCKETS-DRAW-007
  test('the buckets stand one and a quarter to one and three quarter buckets apart', async ({ page }) => {
    for (const size of [WIDE, TALL]) {
      await open(page, { size });
      const first = await box(bucket(page, 'first').locator('[data-bucket-outline]'));
      const second = await box(bucket(page, 'second').locator('[data-bucket-outline]'));
      const ratio = (second.x - (first.x + first.width)) / first.width;
      expect(ratio, `gap in bucket widths at ${size.width}`).toBeGreaterThanOrEqual(1.25);
      expect(ratio).toBeLessThanOrEqual(1.75);
    }
  });
});

test.describe('the wire', () => {
  // @spec JOURNEY-BUCKETS-WIRE-001
  test('the wire runs edge to edge on the wire’s line, through both buckets, in both motion modes', async ({ page }) => {
    for (const reduced of [false, true]) {
      await open(page, { reduced });
      const stage = await box(buckets(page));
      const wireIn = await box(buckets(page).locator('[data-wire="in"]'));
      const wireOut = await box(buckets(page).locator('[data-wire="out"]'));
      const m = reduced ? ' in reduced motion' : '';
      await expectNear(wireIn.x, stage.x, 2, `the wire comes in from the stage’s left edge${m}`);
      await expectNear(wireOut.x + wireOut.width, stage.x + stage.width, 2, `and leaves at its right edge${m}`);
      await expectNear(cy(wireIn), stage.y + WIDE.height / 2, 2, 'on the wire’s line');
      await expectNear(cy(wireOut), stage.y + WIDE.height / 2, 2, 'on the wire’s line');
      // It ends at the first bucket's left side and starts again at the second bucket's right side.
      // (The wire takes no pointer, so look for the bucket on either side of each end.)
      const inBucket = (x: number) => page.evaluate(([x, y]) => document.elementFromPoint(x, y)?.closest('[data-bucket]')?.getAttribute('data-bucket') ?? null, [x, cy(wireIn)]);
      expect(await inBucket(wireIn.x + wireIn.width - 3), `just short of the first bucket${m}`).toBe(null);
      expect(await inBucket(wireIn.x + wireIn.width + 3), `into the first bucket's side${m}`).toBe('first');
      expect(await inBucket(wireOut.x - 3), `out of the second bucket's side${m}`).toBe('second');
      const second = await box(bucket(page, 'second').locator('[data-bucket-outline]'));
      expect(wireOut.x, 'from the second bucket’s right side').toBeGreaterThan(second.x + second.width * 0.85);
      expect(wireOut.x).toBeLessThanOrEqual(second.x + second.width + 1);
    }
  });

  // @spec JOURNEY-BUCKETS-WIRE-003
  test('no wire joins the two buckets', async ({ page }) => {
    for (const reduced of [false, true]) {
      await open(page, { reduced });
      const first = await box(bucket(page, 'first').locator('[data-bucket-outline]'));
      const second = await box(bucket(page, 'second').locator('[data-bucket-outline]'));
      await expect(buckets(page).locator('[data-wire]')).toHaveCount(2);
      const wireIn = await box(buckets(page).locator('[data-wire="in"]'));
      const wireOut = await box(buckets(page).locator('[data-wire="out"]'));
      expect(wireIn.x + wireIn.width, 'the wire in stops at the first bucket').toBeLessThanOrEqual(first.x + first.width / 2);
      expect(wireOut.x, 'the wire out starts at the second bucket').toBeGreaterThanOrEqual(second.x + second.width / 2);
    }
  });

  // @spec JOURNEY-BUCKETS-WIRE-002
  test('the wire has the chat stop’s height and width', async ({ page }) => {
    await open(page);
    const mine = await box(buckets(page).locator('[data-wire="in"]'));
    const chat = await box(stop(page, 'chat').locator('[data-wire]'));
    await expectNear(mine.height, chat.height, 1, 'same thickness');
    await expectNear(cy(mine) - (await box(buckets(page))).y, cy(chat) - (await box(stop(page, 'chat'))).y, 1, 'same height on its stage');
  });
});

test.describe('the files', () => {
  // @spec JOURNEY-BUCKETS-FILE-001, JOURNEY-BUCKETS-FILE-002
  test('three sheets with three lines, the top one red, stand in the first bucket', async ({ page }) => {
    await open(page);
    await expect(files(page, 'first')).toHaveCount(3);
    const surface = await tokenRgb(page, 'surface');
    const accent = await tokenRgb(page, 'accent');
    const ink = await tokenRgb(page, 'ink');
    const muted = await tokenRgb(page, 'ink-muted');
    for (let i = 0; i < 3; i++) {
      const f = files(page, 'first').nth(i);
      expect(await f.locator('text').count(), 'no text on a file').toBe(0);
      const sheet = await f.locator('[data-sheet]').evaluate((s) => ({ fill: getComputedStyle(s).fill, stroke: getComputedStyle(s).stroke }));
      expect(sheet.fill).toBe(surface);
      expect(sheet.stroke).toBe(ink);
      const lines = f.locator('[data-line]');
      await expect(lines).toHaveCount(3);
      const strokes = await lines.evaluateAll((ls) => ls.map((l) => getComputedStyle(l).stroke));
      expect(strokes, 'the top line red, the others muted').toEqual([accent, muted, muted]);
      const ys = await Promise.all([0, 1, 2].map(async (k) => cy(await box(lines.nth(k)))));
      expect(ys[0] < ys[1] && ys[1] < ys[2], 'top to bottom').toBe(true);
      const sb = await box(f.locator('[data-sheet]'));
      for (let k = 0; k < 3; k++) {
        const lb = await box(lines.nth(k));
        expect(lb.width > lb.height * 3, 'a short horizontal stroke').toBe(true);
        expect(lb.x >= sb.x && lb.x + lb.width <= sb.x + sb.width, 'on the sheet').toBe(true);
      }
      expect(await f.locator('[data-fold]').count(), 'a folded corner').toBe(1);
    }
  });

  // @spec JOURNEY-BUCKETS-FILE-003
  test('a standing file shows its top line above the rim and hides its lower part behind the bucket', async ({ page }) => {
    await open(page, { reduced: true });
    for (const which of ['first', 'second'] as const) {
      const outline = await box(bucket(page, which).locator('[data-bucket-outline]'));
      for (let i = 0; i < 3; i++) {
        const f = files(page, which).nth(i);
        const band = await box(f.locator('[data-line]').first());
        expect(band.y + band.height, `${which} file ${i}: top line above the rim`).toBeLessThanOrEqual(outline.y + 1);
        const sheet = await box(f.locator('[data-sheet]'));
        const hidden = await page.evaluate(([x, y]) => !!document.elementFromPoint(x, y)?.closest('[data-bucket-front]'), [cx(sheet), sheet.y + sheet.height - 3]);
        expect(hidden, `${which} file ${i}: lower part behind the front`).toBe(true);
      }
    }
  });
});

test.describe('the visitor’s data arrives', () => {
  // @spec JOURNEY-BUCKETS-ARRIVE-001, JOURNEY-BUCKETS-ARRIVE-002, JOURNEY-BUCKETS-ARRIVE-003, JOURNEY-BUCKETS-ARRIVE-007
  test('the red dot eases out of the chat device to the middle of the screen, holds it, and goes into the first bucket as it arrives', async ({ page }) => {
    for (const size of [WIDE, TALL]) {
      const frames = await recordArrival(page, size, 2600);
      const before = frames.filter((f) => f.t < 250);
      expect(before.every((f) => !f.shown), `no dot before the chat is answered at ${size.width}`).toBe(true);
      const riding = frames.filter((f) => f.shown && f.pan > 0.02 && f.pan < 0.98);
      expect(riding.length, `the dot rides the wire at ${size.width}`).toBeGreaterThan(10);
      for (const f of riding) {
        await expectNear(f.y, size.height / 2, 2, `on the wire’s line at pan ${f.pan.toFixed(2)}`);
        const mid = (await screenSize(page)).w / 2;
        if (f.pan >= 0.5) await expectNear(f.x, mid, 3, `at the middle at ${f.pan.toFixed(2)}, ${size.width}`);
        else {
          // Between where the device's side stood when the pan began and the middle.
          const start = f.chatR + f.pan * size.width;
          expect(f.x, `between the device and the middle at ${f.pan.toFixed(2)}`).toBeGreaterThanOrEqual(Math.min(start, mid) - 3);
          expect(f.x).toBeLessThanOrEqual(Math.max(start, mid) + 3);
        }
        expect(f.visL, `nothing of the dot over the chat device at ${f.pan.toFixed(2)}`).toBeGreaterThanOrEqual(f.chatR - 1);
        expect(f.visR, `nothing of the dot over the first bucket at ${f.pan.toFixed(2)}`).toBeLessThanOrEqual(f.wallL + 1);
      }
      // Relative to the wire it only ever moves on, away from the device.
      const early = riding.filter((f) => f.pan < 0.5).sort((a, b) => a.pan - b.pan);
      for (let i = 1; i < early.length; i++) expect(early[i].x - early[i].chatR, 'moving on along the wire').toBeGreaterThanOrEqual(early[i - 1].x - early[i - 1].chatR - 1);
      // It comes out of the device as the pan starts and holds the middle until the bucket takes it in.
      expect(Math.min(...riding.map((f) => f.pan)), 'from the start of the pan').toBeLessThan(0.2);
      expect(Math.max(...riding.map((f) => f.pan)), 'into the second half').toBeGreaterThan(0.6);
    }
  });

  // @spec JOURNEY-BUCKETS-ARRIVE-004, JOURNEY-BUCKETS-ARRIVE-005
  test('both buckets stay empty until the dot arrives, then the files rise into the first bucket', async ({ page }) => {
    const frames = await recordArrival(page, WIDE, 3200);
    const before = frames.filter((f) => !f.arrived);
    expect(before.length).toBeGreaterThan(10);
    for (const f of before) expect([...f.first, ...f.second].every((o) => o < 0.02), `empty at ${Math.round(f.t)} ms`).toBe(true);
    const arrival = frames.find((f) => f.arrived)!;
    // It arrives as the dot goes wholly behind the bucket, before the pan has crept its last pixels.
    const lastSeen = [...frames].reverse().find((f) => !f.arrived && f.shown && f.visR > f.x - 14);
    expect(arrival.pan, 'arrives before the pan ends').toBeLessThan(1);
    if (lastSeen) expect(arrival.t, 'not before the dot has gone in').toBeGreaterThanOrEqual(lastSeen.t);
    // One after another, left to right, all standing within a second.
    const shows = [0, 1, 2].map((i) => frames.find((f) => f.first[i] > 0.5)!.t);
    expect(shows[0] <= shows[1] && shows[1] <= shows[2], 'left to right').toBe(true);
    expect(shows[2] - shows[0], 'one after another').toBeGreaterThan(100);
    const risen = frames.find((f) => f.risen)!;
    expect((risen.t - arrival.t) / 1000, 'standing within a second').toBeLessThanOrEqual(1);
    expect(risen.first).toEqual([1, 1, 1]);
    // The copy begins once they stand.
    const firstRound = frames.find((f) => f.round > 0);
    if (firstRound) expect(firstRound.t, 'the copy waits for the files').toBeGreaterThanOrEqual(risen.t - 20);
    // Rising from inside the bucket: the first file shows first low down, then stands higher.
    const firstShown = frames.find((f) => f.first[0] > 0.5)!;
    expect(firstShown.f0y - risen.f0y, 'rises up out of the bucket').toBeGreaterThan(10);
  });

  // @spec JOURNEY-BUCKETS-ARRIVE-006
  test('once arrived, the files stay, and scrolling back the dot rides back toward the chat device', async ({ page }) => {
    await open(page);
    const dot = buckets(page).locator('[data-arrival-dot]');
    for (const f of [0.7, 0.3]) {
      await panInto(page, 'buckets', f);
      await expect(dot, `riding back at ${f}`).toHaveAttribute('data-shown', '');
      expect(await files(page, 'first').evaluateAll((fs) => fs.map((f) => parseFloat(getComputedStyle(f).opacity)))).toEqual([1, 1, 1]);
    }
    await page.evaluate((y) => window.scrollTo(0, y), await stopTop(page, 'chat'));
    await settle(page);
    await expect(dot).not.toHaveAttribute('data-shown', '');
    expect(await files(page, 'first').evaluateAll((fs) => fs.map((f) => parseFloat(getComputedStyle(f).opacity)))).toEqual([1, 1, 1]);
  });
});

test.describe('the copy', () => {
  // @spec JOURNEY-BUCKETS-COPY-001
  test('rounds repeat every 2.5 to 3.5 seconds while the stop is on screen', async ({ page }) => {
    await open(page);
    const t0 = await nextRound(page);
    const t1 = await nextRound(page);
    const t2 = await nextRound(page);
    for (const gap of [(t1 - t0) / 1000, (t2 - t1) / 1000]) {
      expect(gap).toBeGreaterThanOrEqual(2.4);
      expect(gap).toBeLessThanOrEqual(3.6);
    }
  });

  // @spec JOURNEY-BUCKETS-COPY-002
  test('the first time the copy plays, the second bucket starts empty and fills as copies land', async ({ page }) => {
    await page.setViewportSize(WIDE);
    await openJourney(page);
    await completeCalendar(page);
    await page.evaluate((y) => window.scrollTo(0, y), await stopTop(page, 'chat'));
    await settle(page);
    // Note the second bucket the moment the first round starts.
    await page.evaluate(() => {
      const section = document.querySelector<HTMLElement>('section[data-stop="buckets"]')!;
      const w = window as unknown as { firstRound?: number[] };
      new MutationObserver((_, o) => {
        o.disconnect();
        w.firstRound = [...section.querySelectorAll('[data-file][data-in="second"]')].map((f) => parseFloat(getComputedStyle(f).opacity));
      }).observe(section, { attributes: true, attributeFilter: ['data-round'] });
    });
    await completeChat(page);
    await expect.poll(() => page.evaluate(() => (window as unknown as { firstRound?: number[] }).firstRound)).toEqual([0, 0, 0]);
    expect(await files(page, 'first').evaluateAll((fs) => fs.map((f) => parseFloat(getComputedStyle(f).opacity)))).toEqual([1, 1, 1]);
    await nextRound(page);
    expect(await files(page, 'second').evaluateAll((fs) => fs.map((f) => parseFloat(getComputedStyle(f).opacity))), 'filled').toEqual([1, 1, 1]);
  });

  // @spec JOURNEY-BUCKETS-COPY-003, JOURNEY-BUCKETS-COPY-006
  test('one round: each file is copied in turn over an arc, eased', async ({ page }) => {
    await open(page);
    await nextRound(page);
    const frames = await recordRound(page, 2800);
    const firstFiles = await Promise.all([0, 1, 2].map((i) => box(files(page, 'first').nth(i).locator('[data-sheet]'))));
    const secondFiles = await Promise.all([0, 1, 2].map((i) => box(files(page, 'second').nth(i).locator('[data-sheet]'))));
    const rim = Math.min(
      (await box(bucket(page, 'first').locator('[data-bucket-outline]'))).y,
      (await box(bucket(page, 'second').locator('[data-bucket-outline]'))).y,
    );
    const starts: number[] = [];
    const lands: number[] = [];
    for (let i = 0; i < 3; i++) {
      const flying = frames.filter((f) => f.copies[i].state === 'flying');
      expect(flying.length, `copy ${i} flies`).toBeGreaterThan(5);
      starts.push(flying[0].t);
      const landed = frames.find((f) => f.t > flying[0].t && f.copies[i].state === 'landed')!;
      lands.push(landed.t);
      const flight = (landed.t - flying[0].t) / 1000;
      expect(flight, `copy ${i} flight time`).toBeGreaterThanOrEqual(1.25);
      expect(flight).toBeLessThanOrEqual(1.75);
      // From its place in the first bucket to the same place in the second, over the rims.
      await expectNear(flying[0].copies[i].x, firstFiles[i].x, 4, `copy ${i} leaves from its file`);
      const lastFlying = flying[flying.length - 1].copies[i];
      await expectNear(lastFlying.x, secondFiles[i].x, 6, `copy ${i} lands in the same place`);
      const top = Math.min(...flying.map((f) => f.copies[i].bottom));
      expect(top, `copy ${i}: arc above the rims`).toBeLessThan(rim);
      // Eased: slow at both ends of the flight, fastest in the middle.
      const d = (a: number, b: number) => {
        const at = (t: number) => flying.reduce((p, f) => (Math.abs(f.t - t) < Math.abs(p.t - t) ? f : p)).copies[i];
        const p = at(a), q = at(b);
        return Math.hypot(q.x - p.x, q.y - p.y);
      };
      const T = landed.t - flying[0].t, s = flying[0].t;
      const mid = d(s + 0.475 * T, s + 0.525 * T);
      expect(d(s, s + 0.05 * T), `copy ${i} eases in`).toBeLessThan(mid / 4);
      expect(d(s + 0.95 * T, s + T), `copy ${i} eases out`).toBeLessThan(mid / 4);
    }
    for (const gap of [starts[1] - starts[0], starts[2] - starts[1]]) {
      expect(gap / 1000, 'copies start 0.35 to 0.55 s apart, left to right').toBeGreaterThanOrEqual(0.33);
      expect(gap / 1000).toBeLessThanOrEqual(0.57);
    }
  });

  // @spec JOURNEY-BUCKETS-COPY-005
  test('a file that has landed in the second bucket never disappears', async ({ page }) => {
    await open(page);
    await nextRound(page); // the first round is done: the second bucket is full
    const frames = await recordRound(page, 6500);
    for (const f of frames) expect(f.second.every((s) => s.opacity > 0.99), `all shown at ${Math.round(f.t)} ms`).toBe(true);
    expect(new Set(frames.map((f) => f.round)).size, 'across rounds').toBeGreaterThan(1);
    // Still there after leaving and coming back.
    await goToStop(page, 'machine');
    await goToStop(page, 'buckets');
    const back = await recordRound(page, 1500);
    for (const f of back) expect(f.second.every((s) => s.opacity > 0.99), 'still shown on coming back').toBe(true);
  });

  // @spec JOURNEY-BUCKETS-COPY-011
  test('a copy leans forward as it flies, upright as it leaves and as it lands', async ({ page }) => {
    await open(page);
    await nextRound(page);
    const frames = await recordRound(page, 2600);
    for (let i = 0; i < 3; i++) {
      const flying = frames.filter((f) => f.copies[i].state === 'flying').map((f) => f.copies[i].angle);
      expect(flying.length, `copy ${i} flies`).toBeGreaterThan(5);
      expect(Math.abs(flying[0]), `copy ${i} upright as it leaves`).toBeLessThan(3);
      expect(Math.abs(flying[flying.length - 1]), `copy ${i} upright as it lands`).toBeLessThan(3);
      expect(Math.min(...flying), `copy ${i} never leans back`).toBeGreaterThan(-1);
      const most = Math.max(...flying);
      expect(most, `copy ${i} leans forward 15 to 25 degrees`).toBeGreaterThanOrEqual(15);
      expect(most).toBeLessThanOrEqual(25);
    }
  });

  // @spec JOURNEY-BUCKETS-COPY-004
  test('the originals stay in the first bucket while their copies fly', async ({ page }) => {
    await open(page);
    const before = await Promise.all([0, 1, 2].map((i) => box(files(page, 'first').nth(i))));
    await nextRound(page);
    await page.waitForTimeout(800);
    expect(await copies(page).evaluateAll((cs) => cs.some((c) => (c as HTMLElement).dataset.state === 'flying'))).toBe(true);
    for (let i = 0; i < 3; i++) {
      const now = await box(files(page, 'first').nth(i));
      await expectNear(now.x, before[i].x, 1, `original ${i} stays`);
      await expectNear(now.y, before[i].y, 1);
      expect(await files(page, 'first').nth(i).evaluate((f) => parseFloat(getComputedStyle(f).opacity))).toBeGreaterThan(0.95);
    }
  });

  // @spec JOURNEY-BUCKETS-COPY-007
  test('a copy in flight is drawn in front of both buckets', async ({ page }) => {
    await open(page);
    await nextRound(page);
    await page.waitForTimeout(500);
    const inFront = await page.evaluate(() => {
      const c = document.querySelector<SVGGraphicsElement>('section[data-stop="buckets"] [data-copy][data-state="flying"]')!;
      const layer = c.closest('[data-flying-layer]');
      const svg = c.ownerSVGElement!;
      const buckets = [...svg.querySelectorAll('[data-bucket]')];
      return !!layer && buckets.every((b) => b.compareDocumentPosition(layer) & Node.DOCUMENT_POSITION_FOLLOWING);
    });
    expect(inFront).toBe(true);
  });

  // @spec JOURNEY-BUCKETS-COPY-008
  test('a copy squashes slightly as it lands, then settles', async ({ page }) => {
    await open(page);
    await nextRound(page);
    const frames = await recordRound(page, 2200);
    const scales = frames.map((f) => f.second[0].scaleY).filter((s) => s > 0);
    const least = Math.min(...scales);
    expect(least, 'squashed').toBeLessThan(0.97);
    expect(least, 'slightly').toBeGreaterThan(0.75);
    expect(scales[scales.length - 1], 'settled').toBeCloseTo(1, 2);
  });

  // @spec JOURNEY-BUCKETS-COPY-009
  test('the copy stops off screen and starts a new round on coming back', async ({ page }) => {
    await open(page);
    await goToStop(page, 'machine');
    const n = Number(await buckets(page).getAttribute('data-round'));
    await page.waitForTimeout(4500);
    expect(Number(await buckets(page).getAttribute('data-round')), 'no rounds off screen').toBe(n);
    await goToStop(page, 'buckets');
    await expect.poll(async () => Number(await buckets(page).getAttribute('data-round'))).toBe(n + 1);
    const frames = await recordRound(page, 300);
    // From the beginning: the first copy has at most just left, the others are still waiting.
    expect(frames[0].copies.slice(1).every((c) => c.state === 'waiting'), 'from the beginning').toBe(true);
  });

  // @spec JOURNEY-BUCKETS-COPY-010
  test('the scroll position does not change the picture', async ({ page }) => {
    await open(page);
    const top = await stopTop(page, 'buckets');
    const max = await stopMaxScroll(page, 'buckets');
    const at = async () => ({
      pair: await box(pair(page)),
      file: await box(files(page, 'first').nth(1)),
    });
    const a = await at();
    await page.evaluate((y) => window.scrollTo(0, y), Math.round(top + 0.5 * (max - top)));
    await settle(page);
    const b = await at();
    const shift = b.pair.x - a.pair.x; // where flow places the stage
    await expectNear(b.file.x - a.file.x, shift, 1, 'files move only with the stage');
    await expectNear(b.file.y, a.file.y, 1);
  });

  // @spec JOURNEY-BUCKETS-MODE-001
  test('reduced motion and no script show all three files in both buckets, with nothing moving', async ({ page, browser }) => {
    await open(page, { reduced: true });
    const opacities = async (p: Page) => p.locator('section[data-stop="buckets"] [data-file]').evaluateAll((fs) =>
      fs.map((f) => parseFloat(getComputedStyle(f).opacity)));
    expect(await opacities(page)).toEqual([1, 1, 1, 1, 1, 1]);
    const before = await copies(page).evaluateAll((cs) => cs.map((c) => [(c as HTMLElement).dataset.state, getComputedStyle(c).visibility]));
    await page.waitForTimeout(1500);
    expect(await copies(page).evaluateAll((cs) => cs.map((c) => [(c as HTMLElement).dataset.state, getComputedStyle(c).visibility]))).toEqual(before);
    expect(before.every(([, v]) => v === 'hidden'), 'no copy in flight').toBe(true);
    await expect(buckets(page).locator('[data-arrival-dot]'), 'no dot').toBeHidden();

    const context = await browser.newContext({ javaScriptEnabled: false, viewport: WIDE });
    const ns = await context.newPage();
    await ns.goto('/');
    expect(await opacities(ns)).toEqual([1, 1, 1, 1, 1, 1]);
    await context.close();
  });
});

test.describe('the popup control', () => {
  // @spec JOURNEY-BUCKETS-POPUP-001
  test('either bucket opens the popup', async ({ page }) => {
    await open(page);
    for (const which of ['first', 'second'] as const) {
      const b = await box(bucket(page, which).locator('[data-bucket-outline]'));
      await page.mouse.click(cx(b), cy(b));
      await expect(buckets(page).locator('[data-popup]')).toBeVisible();
      await page.keyboard.press('Escape');
      await expect(buckets(page).locator('[data-popup]')).toBeHidden();
    }
  });

  // @spec JOURNEY-BUCKETS-POPUP-002
  test('one highlight border around the pair, pulsing in full motion and steady in reduced motion', async ({ page }) => {
    for (const reduced of [false, true]) {
      await open(page, { reduced });
      const control = buckets(page).locator('[data-popup-control]');
      await expect(control).toHaveCount(1);
      // The pair as drawn: both buckets, their handles and their files.
      const bs = await Promise.all([bucket(page, 'first'), bucket(page, 'second')].map(box));
      const c = await box(control);
      const p = { x: Math.min(bs[0].x, bs[1].x), y: Math.min(bs[0].y, bs[1].y), width: 0, height: 0 };
      p.width = Math.max(bs[0].x + bs[0].width, bs[1].x + bs[1].width) - p.x;
      p.height = Math.max(bs[0].y + bs[0].height, bs[1].y + bs[1].height) - p.y;
      expect(c.x <= p.x + 1 && c.x + c.width >= p.x + p.width - 1 && c.y <= p.y + 1 && c.y + c.height >= p.y + p.height - 1, 'around the pair').toBe(true);
      const style = await control.evaluate((el) => ({ color: getComputedStyle(el).getPropertyValue('--ring-color').trim(), anim: getComputedStyle(el, '::after').animationName }));
      expect(style.color).toBe(await tokenRgb(page, 'highlight'));
      expect(style.anim, reduced ? 'steady' : 'pulsing').toBe(reduced ? 'none' : 'ring-pulse');
    }
  });

  // @spec JOURNEY-BUCKETS-POPUP-004
  test('the border is centered on the screen', async ({ page }) => {
    for (const size of [WIDE, TALL, { width: 1440, height: 900 }, { width: 360, height: 780 }]) {
      await open(page, { size });
      await expectNear(cx(await box(buckets(page).locator('[data-popup-control]'))), (await screenSize(page)).w / 2, 2, `border centered at ${size.width}`);
    }
  });

  // @spec JOURNEY-BUCKETS-POPUP-003
  test('the border stands evenly clear of the buckets, their handles and their files', async ({ page }) => {
    for (const size of [WIDE, TALL]) {
      await open(page, { reduced: true, size });
      const g = await buckets(page).evaluate((sec) => {
        const c = sec.querySelector('[data-popup-control]')!;
        const off = parseFloat(getComputedStyle(c).outlineOffset);
        const r = c.getBoundingClientRect();
        const bs = [...sec.querySelectorAll('[data-bucket]')].map((e) => e.getBoundingClientRect());
        const bw = sec.querySelector('[data-bucket="first"] [data-bucket-outline]')!.getBoundingClientRect().width;
        return {
          bw,
          gaps: [
            Math.min(...bs.map((b) => b.left)) - (r.left - off),
            r.right + off - Math.max(...bs.map((b) => b.right)),
            Math.min(...bs.map((b) => b.top)) - (r.top - off),
            r.bottom + off - Math.max(...bs.map((b) => b.bottom)),
          ],
        };
      });
      for (const gap of g.gaps) {
        expect(gap / g.bw, `gap ${gap.toFixed(1)}px at ${size.width}`).toBeGreaterThanOrEqual(0.1);
        expect(gap / g.bw, `gap ${gap.toFixed(1)}px at ${size.width}`).toBeLessThanOrEqual(0.2);
      }
      expect((Math.max(...g.gaps) - Math.min(...g.gaps)) / g.bw, `even at ${size.width}: ${g.gaps.map((x) => x.toFixed(1))}`).toBeLessThanOrEqual(0.03);
    }
  });
});

test.describe('floating text', () => {
  // @spec JOURNEY-BUCKETS-TEXT-001
  test('a title and a smaller line from the content file, centered below the pair', async ({ page }) => {
    for (const size of [WIDE, TALL]) {
      await open(page, { size });
      const text = buckets(page).locator('[data-floating-text]');
      await expect(text.locator('h2')).toHaveText(content.stops.buckets.label);
      await expect(text.locator('p').first()).toHaveText(content.stops.buckets.line);
      const t = await box(text), p = await box(pair(page));
      await expectNear(cx(t), (await screenSize(page)).w / 2, 2, `centered at ${size.width}`);
      expect(t.y, 'below the pair').toBeGreaterThanOrEqual(p.y + p.height);
      const sizes = await text.evaluate((el) => [parseFloat(getComputedStyle(el.querySelector('h2')!).fontSize), parseFloat(getComputedStyle(el.querySelector('p')!).fontSize)]);
      expect(sizes[1]).toBeLessThan(sizes[0]);
    }
  });

  // @spec JOURNEY-BUCKETS-TEXT-002
  test('the text shows while the stage is on screen, including during the pan in', async ({ page }) => {
    await open(page);
    const chatTop = await stopTop(page, 'chat');
    await page.evaluate(async ([a, b]) => window.scrollTo(0, Math.round((a + b) / 2)), [chatTop, await stopTop(page, 'buckets')]);
    await settle(page);
    const shown = await buckets(page).locator('[data-floating-text]').evaluate((el) =>
      getComputedStyle(el).visibility !== 'hidden' && parseFloat(getComputedStyle(el).opacity) > 0.95);
    expect(shown).toBe(true);
  });
});

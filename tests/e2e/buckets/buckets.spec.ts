import { test, expect, type Page, type Locator } from '@playwright/test';
import { openJourney, completeCalendar, completeChat, passBothGates, stop, stopTop, stopMaxScroll, settle, expectNear, goToStop } from '../helpers';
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
 */

const WIDE = { width: 1280, height: 800 };
const TALL = { width: 390, height: 844 };
const buckets = (page: Page) => stop(page, 'buckets');
const pair = (page: Page) => buckets(page).locator('[data-pair]');
const bucket = (page: Page, which: 'first' | 'second') => buckets(page).locator(`[data-bucket="${which}"]`);
const front = (page: Page, which: 'first' | 'second') => bucket(page, which).locator('[data-bucket-front]');
const files = (page: Page, which: 'first' | 'second') => buckets(page).locator(`[data-file][data-in="${which}"]`);
const copies = (page: Page) => buckets(page).locator('[data-copy]');
const box = async (l: Locator) => (await l.boundingBox())!;
const cx = (b: { x: number; width: number }) => b.x + b.width / 2;
const cy = (b: { y: number; height: number }) => b.y + b.height / 2;

async function tokenRgb(page: Page, token: string) {
  return page.evaluate((t) => {
    const probe = document.createElement('span');
    probe.style.color = `var(--${t})`;
    document.body.append(probe);
    const c = getComputedStyle(probe).color;
    probe.remove();
    return c;
  }, token);
}

async function open(page: Page, opts: { reduced?: boolean; size?: { width: number; height: number } } = {}) {
  await page.setViewportSize(opts.size ?? WIDE);
  await page.emulateMedia({ reducedMotion: opts.reduced ? 'reduce' : 'no-preference' });
  // Answering the chat glides on to the buckets stop's catch point, its start.
  await passBothGates(page);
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
      await expectNear(cx(p), size.width / 2, 2, `pair centered at ${size.width}`);
      const ratio = p.width / size.width;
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
      const wire = await box(buckets(page).locator('[data-wire]'));
      await expectNear(wire.x, stage.x, 2, 'from the stage’s left edge');
      await expectNear(wire.x + wire.width, stage.x + stage.width, 2, 'to its right edge');
      await expectNear(cy(wire), stage.y + WIDE.height / 2, 2, 'on the wire’s line');
      // Between the buckets the wire shows; behind each bucket it is hidden.
      const first = await box(bucket(page, 'first').locator('[data-bucket-outline]'));
      const second = await box(bucket(page, 'second').locator('[data-bucket-outline]'));
      const midGap = (first.x + first.width + second.x) / 2;
      // (The wire takes no pointer, so look for anything of a bucket drawn over it there.)
      const hit = await page.evaluate(([x, y]) => !document.elementFromPoint(x, y)?.closest('[data-bucket]'), [midGap, cy(wire)]);
      expect(hit, `the wire shows between the buckets${reduced ? ' in reduced motion' : ''}`).toBe(true);
    }
  });

  // @spec JOURNEY-BUCKETS-WIRE-002
  test('the wire has the chat stop’s height and width', async ({ page }) => {
    await open(page);
    const mine = await box(buckets(page).locator('[data-wire]'));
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
      const c = await box(control), p = await box(pair(page));
      expect(c.x <= p.x + 1 && c.x + c.width >= p.x + p.width - 1 && c.y <= p.y + 1 && c.y + c.height >= p.y + p.height - 1, 'around the pair').toBe(true);
      const style = await control.evaluate((el) => ({ color: getComputedStyle(el).outlineColor, anim: getComputedStyle(el).animationName }));
      expect(style.color).toBe(await tokenRgb(page, 'highlight'));
      expect(style.anim, reduced ? 'steady' : 'pulsing').toBe(reduced ? 'none' : 'popup-control-pulse');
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
      await expectNear(cx(t), size.width / 2, 2, `centered at ${size.width}`);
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

import { test, expect, type Page, type Locator } from '@playwright/test';
import { settle, openJourney, passBothGates, stop, stopTop, expectNear, tokenRgb, jumpTo, panInto, recordFrames } from '../helpers';
import content from '../../../src/content/stops.json' with { type: 'json' };

/*
 * Machine stop markers:
 *   [data-machine]               the machine's drawing
 *   [data-intake], [data-outlet] its intake (left) and outlet (right)
 *   [data-lamp] (data-index)     its three lamps; data-on="accent|ink" while lit
 *   [data-window]                the window's text; [data-raw] the name, [data-masked] its masked form
 *   [data-beam]                  the scanning beam; [data-moving] while it crosses
 *   [data-arrival-dot]           the red dot riding in; [data-shown] while shown
 *   section[data-scan]           waiting | lamps | scanning | done (full motion)
 */

const WIDE = { width: 1280, height: 800 };
const TALL = { width: 390, height: 844 };
const machine = (page: Page) => stop(page, 'machine');
const box = async (l: Locator) => (await l.boundingBox())!;
const cx = (b: { x: number; width: number }) => b.x + b.width / 2;
const cy = (b: { y: number; height: number }) => b.y + b.height / 2;

async function reduced(page: Page, size = WIDE) {
  await page.setViewportSize(size);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  // Past both gates, so nothing holds the page back from this stop.
  await passBothGates(page);
  await machine(page).scrollIntoViewIfNeeded();
  await settle(page);
}

/** Full motion, past both gates, with the lineage reveal played, resting at the lineage stop. */
async function atLineage(page: Page, name?: string) {
  await passBothGates(page, name);
  await jumpTo(page, await stopTop(page, 'lineage'));
  await expect(stop(page, 'lineage')).toHaveAttribute('data-reveal', 'done', { timeout: 4000 });
}

test.describe('the machine', () => {
  // @spec JOURNEY-MACHINE-DRAW-001
  test('a casing with an intake, an outlet, a window and three lamps, no words drawn', async ({ page }) => {
    await reduced(page);
    const m = machine(page).locator('[data-machine]');
    await expect(m.locator('[data-intake]')).toHaveCount(1);
    await expect(m.locator('[data-outlet]')).toHaveCount(1);
    await expect(m.locator('[data-lamp]')).toHaveCount(3);
    await expect(m.locator('.mc-window')).toHaveCount(1);
    await expect(m.locator('text')).toHaveCount(0);
    const i = await box(m.locator('[data-intake]')), o = await box(m.locator('[data-outlet]')), w = await box(m.locator('.mc-window'));
    expect(i.x + i.width).toBeLessThan(w.x);
    expect(o.x).toBeGreaterThan(w.x + w.width);
  });

  // @spec JOURNEY-MACHINE-DRAW-002, JOURNEY-MACHINE-DRAW-003, JOURNEY-MACHINE-DRAW-004
  test('centered, the window on the wire, at its share of the screen', async ({ page }) => {
    for (const [size, lo, hi] of [[WIDE, 0.38, 0.5], [TALL, 0.66, 0.78]] as const) {
      await reduced(page, size);
      const m = await box(machine(page).locator('[data-machine]'));
      await expectNear(cx(m), size.width / 2, 2, 'centered');
      expect(m.width / size.width).toBeGreaterThanOrEqual(lo);
      expect(m.width / size.width).toBeLessThanOrEqual(hi);
      const w = await box(machine(page).locator('.mc-window'));
      await expectNear(cy(w), cy(await box(machine(page).locator('[data-wire]'))), 2, 'window on the wire');
    }
  });

  // @spec JOURNEY-MACHINE-DRAW-005
  test('the wire runs from edge to edge through the intake and the outlet', async ({ page }) => {
    await reduced(page);
    const wire = await box(machine(page).locator('[data-wire]'));
    const panel = await box(machine(page));
    await expectNear(wire.x, panel.x, 1, 'left edge');
    await expectNear(wire.x + wire.width, panel.x + panel.width, 1, 'right edge');
    const i = await box(machine(page).locator('[data-intake]')), o = await box(machine(page).locator('[data-outlet]'));
    expect(cy(wire) >= i.y && cy(wire) <= i.y + i.height, 'through the intake').toBe(true);
    expect(cy(wire) >= o.y && cy(wire) <= o.y + o.height, 'through the outlet').toBe(true);
  });
});

test.describe('the dot arrives', () => {
  // @spec JOURNEY-MACHINE-ARRIVE-001, JOURNEY-MACHINE-ARRIVE-002, JOURNEY-MACHINE-ARRIVE-004
  test('the dot eases from the gathering point to the middle of the screen, holds it, and goes into the intake as it arrives', async ({ page }) => {
    await atLineage(page);
    let last = -Infinity;
    for (const f of [0.1, 0.2, 0.3, 0.4, 0.6, 0.7]) {
      await panInto(page, 'machine', f);
      const dot = machine(page).locator('[data-arrival-dot]');
      await expect(dot, `shown at ${f}`).toHaveAttribute('data-shown', '');
      const r = await page.evaluate(() => {
        const g = document.querySelector('section[data-stop="lineage"] [data-gather]')!.getBoundingClientRect();
        const m = document.querySelector('section[data-stop="machine"]')!;
        const core = m.querySelector('[data-arrival-dot] .dot-core')!.getBoundingClientRect();
        const intake = m.querySelector('[data-intake]')!.getBoundingClientRect();
        const wire = m.querySelector('[data-wire]')!.getBoundingClientRect();
        const clip = getComputedStyle(m.querySelector('[data-arrival-dot]')!).clipPath;
        const right = Number(/inset\([^ ]+ ([-\d.]+)px/.exec(clip)?.[1] ?? 0);
        return { from: g.left + g.width / 2, to: intake.left, x: core.left + core.width / 2, y: core.top + core.height / 2, wireY: wire.top + wire.height / 2, visibleRight: core.left + core.width / 2 - right };
      });
      const pan = await machine(page).evaluate((el) => 1 - el.getBoundingClientRect().left / document.documentElement.clientWidth);
      const mid = await page.evaluate(() => document.documentElement.clientWidth / 2);
      if (pan >= 0.5) await expectNear(r.x, mid, 3, `at the middle at ${f}`);
      else {
        // Between where the gathering point stood when the pan began and the middle.
        const start = r.from + pan * 2 * mid;
        expect(r.x, `between the gathering point and the middle at ${f}`).toBeGreaterThanOrEqual(Math.min(start, mid) - 3);
        expect(r.x).toBeLessThanOrEqual(Math.max(start, mid) + 3);
        expect(r.x - r.from, 'moving on along the wire').toBeGreaterThanOrEqual(last - 1);
        last = r.x - r.from;
      }
      await expectNear(r.y, r.wireY, 2, 'on the wire');
      expect(r.visibleRight, 'never over the machine').toBeLessThanOrEqual(r.to + 0.5);
    }
  });

  // @spec JOURNEY-MACHINE-SCAN-001
  test('the scan starts as the dot goes wholly into the intake, before the stage is in place', async ({ page }) => {
    await atLineage(page);
    let prevIntake = Infinity;
    for (let f = 0.8; f <= 1.001; f += 0.02) {
      await panInto(page, 'machine', f);
      const s = await machine(page).evaluate((el) => ({
        scan: (el as HTMLElement).dataset.scan, intake: el.querySelector('[data-intake]')!.getBoundingClientRect().left,
        mid: document.documentElement.clientWidth / 2, left: el.getBoundingClientRect().left }));
      if (s.scan !== 'waiting') {
        expect(s.intake, 'the dot has gone in').toBeLessThanOrEqual(s.mid - 14 + 0.5);
        expect(prevIntake, 'not later than it could').toBeGreaterThan(s.mid - 14 - 30);
        expect(Math.abs(s.left), 'before the stage is in place').toBeGreaterThan(1);
        return;
      }
      prevIntake = s.intake;
    }
    throw new Error('the scan never started');
  });

  // @spec JOURNEY-MACHINE-ARRIVE-003
  test('scrolling back toward the lineage stop, the dot rides back out of the intake, after the scan too', async ({ page }) => {
    await atLineage(page);
    await jumpTo(page, await stopTop(page, 'machine'));
    await expect(machine(page)).not.toHaveAttribute('data-scan', 'waiting');
    const xs: number[] = [];
    for (const f of [0.7, 0.5, 0.2]) {
      await panInto(page, 'machine', f);
      const dot = machine(page).locator('[data-arrival-dot]');
      await expect(dot, `shown at ${f}`).toHaveAttribute('data-shown', '');
      // Along the wire, from the gathering point.
      xs.push(await dot.locator('.dot-core').evaluate((e) => { const b = e.getBoundingClientRect(); const g = document.querySelector('section[data-stop="lineage"] [data-gather]')!.getBoundingClientRect(); return b.left + b.width / 2 - (g.left + g.width / 2); }));
    }
    // Back toward the gathering point.
    expect(xs[2]).toBeLessThan(xs[1]);
    expect(xs[1]).toBeLessThan(xs[0] + 1);
    await jumpTo(page, await stopTop(page, 'machine'));
    await expect(machine(page)).toHaveAttribute('data-scan', 'done', { timeout: 5000 });
  });
});

test.describe('the scan', () => {
  // @spec JOURNEY-MACHINE-SCAN-002
  test('until the scan the window is empty', async ({ page }) => {
    await atLineage(page);
    await panInto(page, 'machine', 0.6);
    await expect(machine(page)).toHaveAttribute('data-scan', 'waiting');
    for (const sel of ['[data-raw]', '[data-masked]']) {
      expect(await machine(page).locator(sel).evaluate((el) => getComputedStyle(el).opacity), sel).toBe('0');
    }
  });

  // @spec JOURNEY-MACHINE-SCAN-001, JOURNEY-MACHINE-SCAN-003, JOURNEY-MACHINE-SCAN-004, JOURNEY-MACHINE-SCAN-006
  test('lamps blink left to right, then the beam masks the name behind it over about 1.6 s', async ({ page }) => {
    await atLineage(page, 'Priya');
    const top = await stopTop(page, 'machine');
    type F = { scan: string; lamps: (string | null)[]; moving: boolean; beam: string; raw: string; masked: string };
    const frames = await recordFrames<F>(page, 'machine', `
      const w = section.querySelector('[data-window]');
      return {
        scan: section.dataset.scan,
        lamps: [...section.querySelectorAll('[data-lamp]')].map((l) => l.getAttribute('data-on')),
        moving: section.querySelector('[data-beam]').hasAttribute('data-moving'),
        beam: w.style.getPropertyValue('--beam'),
        raw: getComputedStyle(section.querySelector('[data-raw]')).clipPath,
        masked: getComputedStyle(section.querySelector('[data-masked]')).clipPath,
      };
    `, 4500, () => page.evaluate((y) => window.scrollTo(0, y), top));
    const first = (pred: (f: F & { t: number }) => boolean) => frames.find(pred)?.t ?? NaN;
    const last = (pred: (f: F & { t: number }) => boolean) => [...frames].reverse().find(pred)?.t ?? NaN;
    const lampOn = [0, 1, 2].map((i) => first((f) => f.lamps[i] === 'accent'));
    expect(lampOn[0]).toBeLessThan(lampOn[1]);
    expect(lampOn[1]).toBeLessThan(lampOn[2]);
    const beamStart = first((f) => f.moving), beamEnd = last((f) => f.moving);
    expect(lampOn[2], 'lamps before the beam').toBeLessThan(beamStart);
    expect(beamEnd - beamStart).toBeGreaterThanOrEqual(1300);
    expect(beamEnd - beamStart).toBeLessThanOrEqual(1900);
    // Mid-scan: the masked name behind the beam, the name ahead of it.
    const mid = frames.find((f) => f.moving && parseFloat(f.beam) > 40 && parseFloat(f.beam) < 60)!;
    expect(mid.masked).toContain('inset(');
    expect(mid.raw).toContain('inset(');
    await expect(machine(page).locator('[data-raw] [data-visitor="name"]')).toHaveText('Priya');
    expect(await machine(page).locator('[data-raw]').evaluate((el) => getComputedStyle(el).color)).toBe(await tokenRgb(page, 'accent'));
  });

  // @spec JOURNEY-MACHINE-SCAN-005
  test('after the scan only the masked name shows, in ink, and stays', async ({ page }) => {
    await atLineage(page, 'Priya');
    await jumpTo(page, await stopTop(page, 'machine'));
    await expect(machine(page)).toHaveAttribute('data-scan', 'done', { timeout: 5000 });
    const check = async () => {
      await expect(machine(page).locator('[data-masked] [data-visitor="masked-name"]')).toHaveText('XxXxX');
      expect(await machine(page).locator('[data-masked]').evaluate((el) => getComputedStyle(el).color)).toBe(await tokenRgb(page, 'ink'));
      // The unmasked name is clipped away entirely.
      const raw = await machine(page).locator('[data-raw]').evaluate((el) => getComputedStyle(el).clipPath);
      expect(raw).toMatch(/inset\(0(px)? 0(px)? 0(px)? 100%\)/);
    };
    await check();
    await jumpTo(page, await stopTop(page, 'lineage'));
    await jumpTo(page, await stopTop(page, 'machine'));
    await expect(machine(page)).toHaveAttribute('data-scan', 'done');
    await check();
  });
});

test.describe('popup, text and modes', () => {
  // @spec JOURNEY-MACHINE-POPUP-001, JOURNEY-MACHINE-POPUP-002
  test('the machine opens its popup and carries the highlight border', async ({ page }) => {
    await reduced(page);
    const control = machine(page).locator('[data-popup-control]');
    await expect(control).toHaveCount(1);
    expect(await control.evaluate((el) => getComputedStyle(el).outlineColor)).toBe(await tokenRgb(page, 'highlight'));
    expect(await control.evaluate((el) => getComputedStyle(el).animationName)).toBe('none');
    await control.click();
    await expect(machine(page).locator('[data-popup]')).toBeVisible();
  });

  // @spec JOURNEY-MACHINE-TEXT-001
  test('a title and a smaller line, centered below the machine', async ({ page }) => {
    for (const size of [WIDE, TALL]) {
      await reduced(page, size);
      const text = machine(page).locator('[data-floating-text]');
      await expect(text.locator('h2')).toHaveText(content.stops.machine.label);
      await expect(text.locator('p')).toHaveText(content.stops.machine.line);
      const t = await box(text), c = await box(machine(page).locator('[data-popup-control]'));
      await expectNear(cx(t), size.width / 2, 2, 'centered');
      expect(t.y).toBeGreaterThanOrEqual(c.y + c.height);
    }
  });

  // @spec JOURNEY-MACHINE-MODE-001
  test('reduced motion shows the masked name in ink, no beam, no dot', async ({ page }) => {
    await reduced(page);
    await expect(machine(page).locator('[data-masked]')).toBeVisible();
    await expect(machine(page).locator('[data-masked] [data-visitor="masked-name"]')).toHaveText('XxXxX');
    expect(await machine(page).locator('[data-masked]').evaluate((el) => getComputedStyle(el).color)).toBe(await tokenRgb(page, 'ink'));
    await expect(machine(page).locator('[data-beam]')).toBeHidden();
    await expect(machine(page).locator('[data-arrival-dot]')).toBeHidden();
  });
});

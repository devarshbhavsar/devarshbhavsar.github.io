import { test, expect, type Page, type Locator } from '@playwright/test';
import { openJourney, passBothGates, stop, stopTop, stopMaxScroll, settle, expectNear, tokenRgb, jumpTo, panInto, recordFrames } from '../helpers';
import content from '../../../src/content/stops.json' with { type: 'json' };

/*
 * Lineage stop markers:
 *   [data-map]                         the map's drawing
 *   [data-node][data-index=0..3]       a node; [data-lit] on the chat and both bucket nodes
 *   [data-node-label]                  a node's label (data-index)
 *   [data-chevron]                     an edge's chevron on the wire
 *   [data-ring]                        the accent ring around a lit node
 *   [data-zoom]                        the map's zoom (its transform)
 *   [data-gather]                      the gathering point; [data-gather-dot] the red dot there
 *   section[data-reveal]               waiting | pulling | lighting | done (full motion)
 *   .lineage-stage[data-in-view]       the map is in view (full motion)
 */

const WIDE = { width: 1280, height: 800 };
const TALL = { width: 390, height: 844 };
const lineage = (page: Page) => stop(page, 'lineage');
const box = async (l: Locator) => (await l.boundingBox())!;
const cx = (b: { x: number; width: number }) => b.x + b.width / 2;
const cy = (b: { y: number; height: number }) => b.y + b.height / 2;

async function reduced(page: Page, size = WIDE) {
  await page.setViewportSize(size);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  // Past both gates, so nothing holds the page back from this stop.
  await passBothGates(page);
  await lineage(page).scrollIntoViewIfNeeded();
  await settle(page);
}

/** Full motion, past both gates, at the lineage stop's start with the reveal played. */
async function arrive(page: Page, size = WIDE) {
  await page.setViewportSize(size);
  await passBothGates(page);
  await jumpTo(page, await stopTop(page, 'lineage'));
  await expect(lineage(page)).toHaveAttribute('data-reveal', 'done', { timeout: 4000 });
}

/** Jump to the lineage stop's progress `p`. */
async function at(page: Page, p: number) {
  const top = await stopTop(page, 'lineage');
  const max = await stopMaxScroll(page, 'lineage');
  await page.evaluate((y) => window.scrollTo(0, y), Math.round(top + p * (max - top)));
  await page.waitForTimeout(150);
}

/** The stage's wire line, on screen. */
const wireY = async (page: Page) => cy(await box(lineage(page).locator('[data-wire]')));

test.describe('the map', () => {
  // @spec JOURNEY-LINEAGE-MAP-001
  test('four icon nodes in journey order, each labelled from the content file', async ({ page }) => {
    await reduced(page);
    const nodes = lineage(page).locator('[data-node]');
    await expect(nodes).toHaveCount(4);
    const labels = await lineage(page).locator('[data-node-label]').allInnerTexts();
    expect(labels.map((l) => l.trim())).toEqual(content.stops.lineage.nodes);
    const surface = await tokenRgb(page, 'surface'), ink = await tokenRgb(page, 'ink');
    for (let i = 0; i < 4; i++) {
      const circle = nodes.nth(i).locator('[data-node-circle]');
      const s = await circle.evaluate((el) => ({ fill: getComputedStyle(el).fill, stroke: getComputedStyle(el).stroke }));
      expect(s).toEqual({ fill: surface, stroke: ink });
      // An icon: more drawn inside the node than its circle and ring.
      expect(await nodes.nth(i).locator(':scope > :not([data-node-circle]):not([data-ring])').count(), `node ${i} icon`).toBeGreaterThan(0);
    }
  });

  // @spec JOURNEY-LINEAGE-MAP-002
  test('the nodes sit on the wire, evenly spaced', async ({ page }) => {
    await reduced(page);
    // Measured in one go, so the page cannot move between the wire and the nodes.
    const m = await lineage(page).evaluate((el) => {
      const w = el.querySelector('[data-wire]')!.getBoundingClientRect();
      const nodes = [...el.querySelectorAll('[data-node-circle]')].map((c) => c.getBoundingClientRect());
      return { y: w.top + w.height / 2, nodes: nodes.map((b) => ({ x: b.left + b.width / 2, y: b.top + b.height / 2 })) };
    });
    const xs: number[] = [];
    for (const [i, n] of m.nodes.entries()) {
      await expectNear(n.y, m.y, 2, `node ${i} on the wire`);
      xs.push(n.x);
    }
    const gaps = xs.slice(1).map((x, i) => x - xs[i]);
    for (const g of gaps) await expectNear(g, gaps[0], 1.5, 'even spacing');
  });

  // @spec JOURNEY-LINEAGE-MAP-003
  test('an ink chevron on the wire between each pair of neighbors', async ({ page }) => {
    await reduced(page);
    const chevrons = lineage(page).locator('[data-chevron]');
    await expect(chevrons).toHaveCount(3);
    const ink = await tokenRgb(page, 'ink');
    for (let i = 0; i < 3; i++) {
      expect(await chevrons.nth(i).evaluate((el) => getComputedStyle(el).stroke)).toBe(ink);
      const c = await box(chevrons.nth(i));
      const a = await box(lineage(page).locator(`[data-node][data-index="${i}"] [data-node-circle]`));
      const b = await box(lineage(page).locator(`[data-node][data-index="${i + 1}"] [data-node-circle]`));
      expect(c.x > a.x + a.width && c.x + c.width < b.x, `chevron ${i} between its nodes`).toBe(true);
    }
  });

  // @spec JOURNEY-LINEAGE-MAP-004
  test('accent rings and labels on the chat and both buckets only', async ({ page }) => {
    await reduced(page);
    const accent = await tokenRgb(page, 'accent');
    for (let i = 0; i < 4; i++) {
      const lit = i >= 1;
      const node = lineage(page).locator(`[data-node][data-index="${i}"]`);
      await expect(node.locator('[data-ring]')).toHaveCount(lit ? 1 : 0);
      if (lit) {
        expect(await node.locator('[data-ring]').evaluate((el) => getComputedStyle(el).stroke)).toBe(accent);
        await expect(node.locator('[data-ring]')).toBeVisible();
      }
      const color = await lineage(page).locator(`[data-node-label][data-index="${i}"]`).evaluate((el) => getComputedStyle(el).color);
      expect(color === accent, `label ${i}`).toBe(lit);
    }
  });

  // @spec JOURNEY-LINEAGE-MAP-005, JOURNEY-LINEAGE-MAP-006
  test('the row of nodes spans its share of the screen, centered', async ({ page }) => {
    for (const [size, lo, hi] of [[WIDE, 0.62, 0.74], [TALL, 0.68, 0.8]] as const) {
      await reduced(page, size);
      const a = await box(lineage(page).locator('[data-node][data-index="0"] [data-node-circle]'));
      const b = await box(lineage(page).locator('[data-node][data-index="3"] [data-node-circle]'));
      const w = b.x + b.width - a.x;
      expect(w / size.width, `row at ${size.width}`).toBeGreaterThanOrEqual(lo);
      expect(w / size.width, `row at ${size.width}`).toBeLessThanOrEqual(hi);
      await expectNear((a.x + b.x + b.width) / 2, size.width / 2, 2, 'centered');
    }
  });
});

test.describe('the reveal', () => {
  // @spec JOURNEY-LINEAGE-REVEAL-001, JOURNEY-LINEAGE-POPUP-003, JOURNEY-LINEAGE-TEXT-002
  test('before the reveal the view is zoomed into the wire: no node, no border, no text', async ({ page }) => {
    await passBothGates(page);
    await panInto(page, 'lineage', 0.7);
    await expect(lineage(page)).toHaveAttribute('data-reveal', 'waiting');
    const s = await lineage(page).evaluate((el) => {
      const zoom = el.querySelector<HTMLElement>('[data-zoom]')!;
      const control = el.querySelector('[data-popup-control]')!;
      return {
        opacity: Number(getComputedStyle(zoom).opacity),
        transform: getComputedStyle(zoom).transform,
        outline: getComputedStyle(control).outlineColor,
        text: getComputedStyle(el.querySelector('[data-floating-text]')!).visibility,
      };
    });
    expect(s.opacity, 'no node visible').toBe(0);
    expect(s.transform).not.toBe('none');
    expect(s.outline).toBe('rgba(0, 0, 0, 0)');
    expect(s.text).toBe('hidden');
  });

  // @spec JOURNEY-LINEAGE-POPUP-002, JOURNEY-LINEAGE-POPUP-003
  test('the border shows only once every ring has lit', async ({ page }) => {
    await passBothGates(page);
    await panInto(page, 'lineage', 0.6);
    type F = { reveal: string; outline: string; scale: number };
    const frames = await recordFrames<F>(page, 'lineage', `
      const ring = section.querySelectorAll('[data-ring]');
      const last = ring[ring.length - 1];
      return { reveal: section.dataset.reveal, outline: getComputedStyle(section.querySelector('[data-popup-control]')).outlineColor,
        scale: new DOMMatrix(getComputedStyle(last).transform).a };
    `, 2600, () => panInto(page, 'lineage', 1));
    const clear = 'rgba(0, 0, 0, 0)';
    for (const f of frames.filter((f) => f.reveal !== 'done')) expect(f.outline, `${f.reveal} at ${Math.round(f.t)} ms`).toBe(clear);
    const done = frames.filter((f) => f.reveal === 'done');
    expect(done.length, 'the reveal finished').toBeGreaterThan(0);
    expect(done.at(-1)!.scale, 'last ring lit').toBeGreaterThan(0.95);
    expect(done.at(-1)!.outline).not.toBe(clear);
  });

  // @spec JOURNEY-LINEAGE-REVEAL-002, JOURNEY-LINEAGE-REVEAL-003
  test('the view pulls back over about 1.2 s, then the rings light left to right', async ({ page }) => {
    await passBothGates(page);
    const top = await stopTop(page, 'lineage');
    type F = { reveal: string; scales: number[] };
    const frames = await recordFrames<F>(page, 'lineage', `
      const rings = [...section.querySelectorAll('[data-ring]')];
      return { reveal: section.dataset.reveal, scales: rings.map((r) => { const m = getComputedStyle(r).transform; return m === 'none' ? 1 : new DOMMatrix(m).a; }) };
    `, 3200, () => page.evaluate((y) => window.scrollTo(0, y), top));
    const first = (pred: (f: F & { t: number }) => boolean) => frames.find(pred)?.t ?? NaN;
    const pullStart = first((f) => f.reveal === 'pulling');
    const pullEnd = first((f) => f.reveal === 'lighting');
    expect(pullEnd - pullStart, 'pull-back').toBeGreaterThanOrEqual(1000);
    expect(pullEnd - pullStart, 'pull-back').toBeLessThanOrEqual(1500);
    const lit = [0, 1, 2].map((k) => first((f) => f.reveal !== 'pulling' && f.scales[k] > 0.5));
    for (let k = 1; k < 3; k++) {
      expect(lit[k] - lit[k - 1], `ring ${k} after ring ${k - 1}`).toBeGreaterThanOrEqual(150);
      expect(lit[k] - lit[k - 1], `ring ${k} after ring ${k - 1}`).toBeLessThanOrEqual(350);
    }
  });

  // @spec JOURNEY-LINEAGE-REVEAL-002, JOURNEY-LINEAGE-REVEAL-005
  test('the reveal starts three quarters into the pan, and the map is half shown by the pull-back’s midpoint', async ({ page }) => {
    await passBothGates(page);
    await panInto(page, 'lineage', 0.6);
    await expect(lineage(page)).toHaveAttribute('data-reveal', 'waiting');
    type F = { reveal: string; opacity: number };
    const frames = await recordFrames<F>(page, 'lineage', `
      return { reveal: section.dataset.reveal, opacity: Number(getComputedStyle(section.querySelector('[data-zoom]')).opacity) };
    `, 1800, () => panInto(page, 'lineage', 0.8));
    const start = frames.find((f) => f.reveal === 'pulling');
    expect(start, 'started at 80% of the pan').toBeTruthy();
    const mid = frames.filter((f) => f.t >= start!.t + 600 && f.reveal === 'pulling');
    for (const f of mid) expect(f.opacity, `at ${Math.round(f.t - start!.t)} ms`).toBeGreaterThanOrEqual(0.5);
  });

  // @spec JOURNEY-LINEAGE-REVEAL-004
  test('the reveal plays once a page load', async ({ page }) => {
    await arrive(page);
    await jumpTo(page, await stopTop(page, 'buckets'));
    await jumpTo(page, await stopTop(page, 'lineage'));
    await page.waitForTimeout(200);
    await expect(lineage(page)).toHaveAttribute('data-reveal', 'done');
    expect(await lineage(page).locator('[data-zoom]').evaluate((el) => getComputedStyle(el).transform)).toBe('none');
  });
});

test.describe('the hand-off', () => {
  // @spec JOURNEY-LINEAGE-HAND-005, JOURNEY-LINEAGE-POPUP-002
  test('at the stop’s start: the whole map, the rings on their nodes, the border, no dot', async ({ page }) => {
    await arrive(page);
    await expect(lineage(page).locator('.lineage-stage')).toHaveAttribute('data-in-view', '');
    await expect(lineage(page).locator('[data-gather-dot]')).toBeHidden();
    for (let k = 0; k < 3; k++) {
      const ring = await box(lineage(page).locator('[data-ring]').nth(k));
      const node = await box(lineage(page).locator(`[data-node][data-index="${1 + k}"] [data-node-circle]`));
      await expectNear(cx(ring), cx(node), 1.5, `ring ${k} on its node`);
    }
    const control = lineage(page).locator('[data-popup-control]');
    const s = await control.evaluate((el) => ({ color: getComputedStyle(el).outlineColor, anim: getComputedStyle(el).animationName }));
    expect(s.color).toBe(await tokenRgb(page, 'highlight'));
    expect(s.anim).toBe('popup-control-pulse');
  });

  // @spec JOURNEY-LINEAGE-HAND-001
  test('the rings move along the wire toward the gathering point', async ({ page }) => {
    await arrive(page);
    const before = await Promise.all([0, 1, 2].map(async (k) => cx(await box(lineage(page).locator('[data-ring]').nth(k)))));
    await at(page, 0.25);
    const gather = cx(await box(lineage(page).locator('[data-gather]')));
    for (let k = 0; k < 3; k++) {
      const ring = await box(lineage(page).locator('[data-ring]').nth(k));
      expect(cx(ring), `ring ${k} moved right`).toBeGreaterThan(before[k] + 2);
      expect(cx(ring), `ring ${k} short of the point`).toBeLessThan(gather);
      await expectNear(cy(ring), await wireY(page), 2, `ring ${k} on the wire`);
    }
  });

  // @spec JOURNEY-LINEAGE-HAND-002, JOURNEY-LINEAGE-HAND-003
  test('from 0.85 the red dot shows at the gathering point, and the view never zooms', async ({ page }) => {
    await arrive(page);
    for (const p of [0.9, 1]) {
      await at(page, p);
      const dot = lineage(page).locator('[data-gather-dot]');
      await expect(dot).toHaveAttribute('data-shown', '');
      const g = await box(lineage(page).locator('[data-gather]'));
      const d = await box(dot.locator('.dot-core'));
      await expectNear(cx(d), cx(g), 2, `dot at the gathering point at ${p}`);
      await expectNear(cy(d), await wireY(page), 2, 'on the wire');
      for (const o of await lineage(page).locator('[data-ring]').evaluateAll((els) => els.map((e) => getComputedStyle(e).opacity))) expect(o).toBe('0');
    }
    for (const p of [0.3, 0.6, 1]) {
      await at(page, p);
      const z = await lineage(page).locator('[data-zoom]').evaluate((el) => ({ t: getComputedStyle(el).transform, o: getComputedStyle(el).opacity }));
      expect(z, `whole map at ${p}`).toEqual({ t: 'none', o: '1' });
    }
  });

  // @spec JOURNEY-LINEAGE-HAND-004
  test('no lineage dot once the stage starts leaving', async ({ page }) => {
    await arrive(page);
    await panInto(page, 'machine', 0.3);
    await expect(lineage(page).locator('[data-gather-dot]')).toBeHidden();
  });
});

test.describe('popup, text and modes', () => {
  // @spec JOURNEY-LINEAGE-POPUP-001
  test('the map opens the lineage popup', async ({ page }) => {
    await arrive(page);
    await lineage(page).locator('[data-popup-control]').click();
    await expect(lineage(page).locator('[data-popup]')).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(lineage(page).locator('[data-popup]')).toBeHidden();
  });

  // @spec JOURNEY-LINEAGE-TEXT-001
  test('a title and a smaller line, centered below the map', async ({ page }) => {
    for (const size of [WIDE, TALL]) {
      await reduced(page, size);
      const text = lineage(page).locator('[data-floating-text]');
      await expect(text.locator('h2')).toHaveText(content.stops.lineage.label);
      await expect(text.locator('p')).toHaveText(content.stops.lineage.line);
      const t = await box(text), m = await box(lineage(page).locator('[data-main-object]'));
      await expectNear(cx(t), size.width / 2, 2, 'centered');
      expect(t.y).toBeGreaterThanOrEqual(m.y + m.height);
    }
  });

  // @spec JOURNEY-LINEAGE-MODE-001
  test('reduced motion shows the whole map, lit, with no zoom and no dot', async ({ page }) => {
    await reduced(page);
    await settle(page);
    expect(await lineage(page).locator('[data-zoom]').evaluate((el) => getComputedStyle(el).transform)).toBe('none');
    await expect(lineage(page).locator('[data-ring]')).toHaveCount(3);
    for (const o of await lineage(page).locator('[data-ring]').evaluateAll((els) => els.map((e) => getComputedStyle(e).opacity))) expect(o).toBe('1');
    await expect(lineage(page).locator('[data-gather-dot]')).toBeHidden();
  });
});

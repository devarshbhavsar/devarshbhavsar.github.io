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
 *   [data-zoom]                        the map's wrapper (never transformed)
 *   [data-gather]                      the gathering point; [data-gather-dot] the red dot there
 *   section[data-reveal]               waiting | splitting | done (full motion)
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

/** Full motion, past both gates, at the lineage stop's start with the split played. */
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
  test('the row of nodes spans its share of the screen, its border centered', async ({ page }) => {
    for (const [size, lo, hi] of [[WIDE, 0.4, 0.68], [TALL, 0.5, 0.7]] as const) {
      await reduced(page, size);
      const a = await box(lineage(page).locator('[data-node][data-index="0"] [data-node-circle]'));
      const b = await box(lineage(page).locator('[data-node][data-index="3"] [data-node-circle]'));
      const w = b.x + b.width - a.x;
      expect(w / size.width, `row at ${size.width}`).toBeGreaterThanOrEqual(lo);
      expect(w / size.width, `row at ${size.width}`).toBeLessThanOrEqual(hi);
      const border = await box(lineage(page).locator('[data-popup-control]'));
      await expectNear(cx(border), size.width / 2, 2, 'border centered');
    }
  });

  // @spec JOURNEY-LINEAGE-MAP-007, JOURNEY-LINEAGE-MAP-008
  test('the border and a dot at the gathering point stay clear of the pill; the point is past the last ring, inside the border', async ({ page }) => {
    test.setTimeout(120_000);
    for (const size of [WIDE, TALL, { width: 1024, height: 768 }, { width: 1440, height: 900 }, { width: 430, height: 932 }]) {
      await page.setViewportSize(size);
      await passBothGates(page);
      await panInto(page, 'lineage', 0.6);
      await panInto(page, 'lineage', 1);
      await expect(lineage(page)).toHaveAttribute('data-reveal', 'done', { timeout: 5000 });
      await at(page, 0.9);
      const m = await page.evaluate(() => {
        const s = document.querySelector('section[data-stop="lineage"]')!;
        const r = (e: Element) => e.getBoundingClientRect();
        const control = s.querySelector('[data-popup-control]')!;
        const cs = getComputedStyle(control);
        const ring = parseFloat(cs.outlineWidth) + parseFloat(cs.outlineOffset);
        const last = r(s.querySelectorAll('[data-node]')[3].querySelector('[data-node-circle]')!);
        const ringR = (r(s.querySelectorAll('[data-ring]')[2]).width || 0) / 2;
        const g = r(s.querySelector('[data-gather]')!);
        return { pill: r(document.querySelector('[data-pill-face]')!).left, border: r(control).right + ring, borderIn: r(control).right,
          dot: r(s.querySelector('[data-gather-dot] .dot-core')!).right, gx: g.left + g.width / 2, lastX: last.left + last.width / 2, lastR: last.width / 2 };
      });
      expect(m.border, `border clear of the pill at ${size.width}`).toBeLessThan(m.pill);
      expect(m.dot, `dot clear of the pill at ${size.width}`).toBeLessThan(m.pill);
      expect(m.gx - m.lastX, 'past the last ring').toBeGreaterThan(m.lastR * (34 / 26));
      expect(m.dot, 'inside the border').toBeLessThanOrEqual(m.borderIn);
    }
  });
});

test.describe('arriving', () => {
  // @spec JOURNEY-LINEAGE-ARRIVE-007, JOURNEY-LINEAGE-ARRIVE-008, JOURNEY-LINEAGE-POPUP-003, JOURNEY-LINEAGE-TEXT-002
  test('the map slides in whole with its stage, with no rings, no border and no text before the split', async ({ page }) => {
    await passBothGates(page);
    for (const pan of [0.2, 0.4, 0.6]) {
      await panInto(page, 'lineage', pan);
      await expect(lineage(page)).toHaveAttribute('data-reveal', 'waiting');
      const s = await lineage(page).evaluate((el) => {
        const zoom = el.querySelector<HTMLElement>('[data-zoom]')!;
        const stage = el.querySelector('.lineage-stage')!.getBoundingClientRect();
        const map = el.querySelector('[data-map]')!.getBoundingClientRect();
        return {
          opacity: Number(getComputedStyle(zoom).opacity), transform: getComputedStyle(zoom).transform,
          offset: map.left + map.width / 2 - (stage.left + stage.width / 2),
          rings: [...el.querySelectorAll('[data-ring]')].map((r) => r.getBoundingClientRect().width),
          outline: getComputedStyle(el.querySelector('[data-popup-control]')!).outlineColor,
          text: getComputedStyle(el.querySelector('[data-floating-text]')!).visibility,
        };
      });
      expect(s.opacity, `whole at ${pan}`).toBe(1);
      expect(s.transform, `unzoomed at ${pan}`).toBe('none');
      expect(Math.abs(s.offset), `moving with the stage at ${pan}`).toBeLessThan(40);
      for (const w of s.rings) expect(w, `no ring at ${pan}`).toBeLessThan(1);
      expect(s.outline).toBe('rgba(0, 0, 0, 0)');
      expect(s.text).toBe('hidden');
    }
  });

  // @spec JOURNEY-LINEAGE-POPUP-002, JOURNEY-LINEAGE-POPUP-003
  test('the border shows only once every ring has reached its node', async ({ page }) => {
    await passBothGates(page);
    await panInto(page, 'lineage', 0.6);
    type F = { reveal: string; outline: string; scale: number };
    const frames = await recordFrames<F>(page, 'lineage', `
      const ring = section.querySelectorAll('[data-ring]');
      const last = ring[ring.length - 1];
      return { reveal: section.dataset.reveal, outline: getComputedStyle(section.querySelector('[data-popup-control]')).outlineColor,
        scale: new DOMMatrix(getComputedStyle(last).transform).a };
    `, 2000, () => panInto(page, 'lineage', 1));
    const clear = 'rgba(0, 0, 0, 0)';
    for (const f of frames.filter((f) => f.reveal !== 'done')) expect(f.outline, `${f.reveal} at ${Math.round(f.t)} ms`).toBe(clear);
    const done = frames.filter((f) => f.reveal === 'done');
    expect(done.length, 'the split finished').toBeGreaterThan(0);
    expect(done.at(-1)!.scale, 'last ring full size').toBeGreaterThan(0.95);
    expect(done.at(-1)!.outline).not.toBe(clear);
  });

  // @spec JOURNEY-LINEAGE-REVEAL-003, JOURNEY-LINEAGE-ARRIVE-005
  test('as the calendar node passes the dot, the dot splits into the rings, which slide out to their nodes together', async ({ page }) => {
    await passBothGates(page);
    await panInto(page, 'lineage', 0.4);
    type F = { reveal: string; dot: boolean; dotX: number; cal: number; mid: number; pan: number; rings: { x: number; y: number; w: number }[]; nodes: number[]; wireY: number };
    const frames = await recordFrames<F>(page, 'lineage', `
      const r = (e) => e.getBoundingClientRect();
      const rings = [...section.querySelectorAll('[data-ring]')].map((e) => { const b = r(e); return { x: b.left + b.width / 2, y: b.top + b.height / 2, w: b.width }; });
      const nodes = [...section.querySelectorAll('[data-node][data-lit] [data-node-circle]')].map((e) => { const b = r(e); return b.left + b.width / 2; });
      const dot = section.querySelector('[data-arrival-dot]');
      const core = r(dot.querySelector('.dot-core'));
      const w = r(section.querySelector('[data-wire]'));
      return { reveal: section.dataset.reveal, dot: getComputedStyle(dot).visibility === 'visible' && Number(getComputedStyle(dot).opacity) > 0.01,
        dotX: core.left + core.width / 2, rings, nodes, wireY: w.top + w.height / 2, mid: document.documentElement.clientWidth / 2,
        cal: (() => { const c = r(section.querySelector('[data-node][data-index="0"] [data-node-circle]')); return c.left + c.width / 2; })(),
        pan: Math.min(1, Math.max(0, 1 - section.getBoundingClientRect().left / document.documentElement.clientWidth)) };
    `, 2200, async () => { await page.waitForTimeout(80); await panInto(page, 'lineage', 1); });
    const splitIdx = frames.findIndex((f) => f.reveal === 'splitting');
    expect(splitIdx, 'the split happened').toBeGreaterThan(0);
    const split = frames[splitIdx];
    const before = frames[splitIdx - 1];
    const done = frames.find((f) => f.reveal === 'done')!;
    // It starts as the pan settles, at the dot's place and size; the dot is gone in that frame.
    expect(split.cal, 'the calendar node has passed the dot').toBeLessThanOrEqual(split.mid + 0.5);
    expect(before.cal, 'not before').toBeGreaterThan(before.mid);
    expect(before.dot, 'the dot rode in until then').toBe(true);
    expect(split.dot, 'the dot gives way to the rings').toBe(false);
    const dotW = await lineage(page).locator('[data-arrival-dot] .dot-core').evaluate((e) => e.getBoundingClientRect().width);
    for (const [k, ring] of split.rings.entries()) {
      await expectNear(ring.x, split.mid, 4, `ring ${k} starts at the dot`);
      await expectNear(ring.y, split.wireY, 2, `ring ${k} on the wire`);
      expect(ring.w, `ring ${k} starts at the dot's size`).toBeLessThanOrEqual(dotW * 1.3);
    }
    expect(done.t - split.t).toBeGreaterThanOrEqual(500);
    expect(done.t - split.t).toBeLessThanOrEqual(950);
    const end = frames.at(-1)!;
    for (const [k, ring] of end.rings.entries()) await expectNear(ring.x, end.nodes[k], 2, `ring ${k} at its node`);
    expect(Math.min(...end.rings.map((r) => r.w)), 'full size').toBeGreaterThan(dotW * 1.5);
    const moving = frames.filter((f) => f.t >= split.t && f.t <= done.t);
    for (let i = 1; i < moving.length; i++) {
      for (let k = 0; k < 3; k++) {
        const d0 = Math.abs(moving[i - 1].rings[k].x - moving[i - 1].nodes[k]), d1 = Math.abs(moving[i].rings[k].x - moving[i].nodes[k]);
        expect(d1, `ring ${k} only nears its node`).toBeLessThanOrEqual(d0 + 1);
      }
    }
  });

  // @spec JOURNEY-LINEAGE-REVEAL-004
  test('the split plays once a page load', async ({ page }) => {
    await arrive(page);
    await jumpTo(page, await stopTop(page, 'buckets'));
    await jumpTo(page, await stopTop(page, 'lineage'));
    await expect(lineage(page)).toHaveAttribute('data-reveal', 'done');
    const scales = await lineage(page).locator('[data-ring]').evaluateAll((els) => els.map((e) => new DOMMatrix(getComputedStyle(e).transform).a));
    for (const sc of scales) expect(sc).toBeGreaterThan(0.95);
  });
});

test.describe('the dot arrives', () => {
  const probe = `
    const dot = section.querySelector('[data-arrival-dot]');
    const core = dot.querySelector('.dot-core').getBoundingClientRect();
    const out = document.querySelector('section[data-stop="buckets"] [data-wire="out"]').getBoundingClientRect().left;
    const wire = section.querySelector('[data-wire]').getBoundingClientRect();
    const clip = getComputedStyle(dot).clipPath;
    const inset = clip.startsWith('inset(') ? clip.slice(6, -1).split(' ').map(parseFloat) : null;
    return {
      shown: getComputedStyle(dot).visibility === 'visible', opacity: Number(getComputedStyle(dot).opacity),
      x: core.left + core.width / 2, y: core.top + core.height / 2, wireY: wire.top + wire.height / 2,
      clipLeft: inset ? core.left + core.width / 2 + inset[3] : null,
      out, mid: document.documentElement.clientWidth / 2,
      pan: Math.min(1, Math.max(0, 1 - section.getBoundingClientRect().left / document.documentElement.clientWidth)),
      reveal: section.dataset.reveal,
    };`;
  type F = { shown: boolean; opacity: number; x: number; y: number; wireY: number; clipLeft: number | null; out: number; mid: number; pan: number; reveal: string; t: number };

  // @spec JOURNEY-LINEAGE-ARRIVE-001, JOURNEY-LINEAGE-ARRIVE-006, JOURNEY-LINEAGE-ARRIVE-003
  test('as the view pans from the buckets, the dot eases out of the second bucket to the middle of the screen and holds it', async ({ page }) => {
    await passBothGates(page);
    const frames: F[] = [];
    for (const f of [0.1, 0.2, 0.3, 0.4, 0.55, 0.7]) {
      await panInto(page, 'lineage', f);
      frames.push(...(await recordFrames<F>(page, 'lineage', probe, 60)));
    }
    const riding = frames.filter((f) => f.pan > 0.03 && f.pan < 0.75 && f.reveal === 'waiting').sort((a, b) => a.pan - b.pan);
    expect(riding.length).toBeGreaterThan(0);
    let last = -Infinity;
    for (const f of riding) {
      expect(f.shown, `shown at pan ${f.pan.toFixed(2)}`).toBe(true);
      await expectNear(f.y, f.wireY, 2, 'on the wire');
      if (f.pan >= 0.5) await expectNear(f.x, f.mid, 3, `at the middle at pan ${f.pan.toFixed(2)}`);
      else {
        // Between where the bucket's side stood when the pan began and the middle.
        const start = f.out + f.pan * 2 * f.mid;
        expect(f.x, `between the bucket and the middle at ${f.pan.toFixed(2)}`).toBeGreaterThanOrEqual(Math.min(start, f.mid) - 3);
        expect(f.x).toBeLessThanOrEqual(Math.max(start, f.mid) + 3);
        expect(f.x - f.out, 'moving on along the wire').toBeGreaterThanOrEqual(last - 1);
        last = f.x - f.out;
      }
      expect(f.clipLeft, 'nothing left of the second bucket').not.toBeNull();
      expect(f.clipLeft!).toBeGreaterThanOrEqual(f.out - 1);
    }
  });

  // @spec JOURNEY-LINEAGE-ARRIVE-004
  test('once the split starts the arrival dot is gone for good', async ({ page }) => {
    await passBothGates(page);
    await panInto(page, 'lineage', 0.6);
    const frames = await recordFrames<F>(page, 'lineage', probe, 1600, async () => { await page.waitForTimeout(80); await panInto(page, 'lineage', 1); });
    expect(frames.some((f) => f.reveal === 'waiting' && f.shown), 'it rode in').toBe(true);
    for (const f of frames.filter((f) => f.reveal !== 'waiting')) expect(f.shown && f.opacity > 0.01, f.reveal).toBe(false);
    // Back toward the buckets and in again: no arrival dot.
    await panInto(page, 'lineage', 0.5);
    expect((await recordFrames<F>(page, 'lineage', probe, 100)).every((f) => !f.shown)).toBe(true);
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

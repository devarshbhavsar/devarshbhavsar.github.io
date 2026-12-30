import { test, expect, type Page, type Locator } from '@playwright/test';
import { openJourney, passBothGates, stop, stopTop, stopMaxScroll, settle, expectNear, tokenRgb, jumpTo, panInto, recordFrames, box, cx, cy, popup, control, WIDE, TALL, openJourneyAt, screenSize } from '../helpers';
import content from '../../../src/content/stops.json' with { type: 'json' };

/*
 * Lineage stop markers:
 *   [data-layout=wide|tall]            the map drawn at the wide or the tall spacing; one shows at a time
 *   [data-map]                         the map's drawing
 *   [data-node][data-index=0..3]       a node; [data-lit] on the chat and both bucket nodes
 *   [data-node-label]                  a node's label (data-index)
 *   [data-chevron]                     an edge's chevron on the wire
 *   [data-ring]                        the accent ring around a lit node
 *   [data-zoom]                        the map's wrapper (never transformed)
 *   [data-gather]                      the gathering point; [data-gather-dot] the red dot there
 *   section[data-reveal]               waiting | done (full motion): done while the map is in view
 *   .lineage-stage[data-in-view]       the map is in view (full motion)
 */

const lineage = (page: Page) => stop(page, 'lineage');
/** The map's drawing at the spacing for the screen's shape, the one showing. */
const map = (page: Page) => lineage(page).locator('[data-layout]:visible');

/** Opens the journey past both gates, at the lineage stop, in reduced motion. */
const reduced = (page: Page, size = WIDE) => openJourneyAt(page, { size, reduced: true, through: 'both', at: 'lineage' });

/** Full motion, past both gates, at the lineage stop's start, the map in view. */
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
    const nodes = map(page).locator('[data-node]');
    await expect(nodes).toHaveCount(4);
    const labels = await map(page).locator('[data-node-label]').allInnerTexts();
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
      const nodes = [...[...el.querySelectorAll<HTMLElement>('[data-layout]')].find((d) => d.offsetParent !== null)!.querySelectorAll('[data-node-circle]')].map((c) => c.getBoundingClientRect());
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
    const chevrons = map(page).locator('[data-chevron]');
    await expect(chevrons).toHaveCount(3);
    const ink = await tokenRgb(page, 'ink');
    for (let i = 0; i < 3; i++) {
      expect(await chevrons.nth(i).evaluate((el) => getComputedStyle(el).stroke)).toBe(ink);
      const c = await box(chevrons.nth(i));
      const a = await box(map(page).locator(`[data-node][data-index="${i}"] [data-node-circle]`));
      const b = await box(map(page).locator(`[data-node][data-index="${i + 1}"] [data-node-circle]`));
      expect(c.x > a.x + a.width && c.x + c.width < b.x, `chevron ${i} between its nodes`).toBe(true);
    }
  });

  // @spec JOURNEY-LINEAGE-MAP-004
  test('accent rings and labels on the chat and both buckets only', async ({ page }) => {
    await reduced(page);
    const accent = await tokenRgb(page, 'accent');
    for (let i = 0; i < 4; i++) {
      const lit = i >= 1;
      const node = map(page).locator(`[data-node][data-index="${i}"]`);
      await expect(node.locator('[data-ring]')).toHaveCount(lit ? 1 : 0);
      if (lit) {
        expect(await node.locator('[data-ring]').evaluate((el) => getComputedStyle(el).stroke)).toBe(accent);
        await expect(node.locator('[data-ring]')).toBeVisible();
      }
      const color = await map(page).locator(`[data-node-label][data-index="${i}"]`).evaluate((el) => getComputedStyle(el).color);
      expect(color === accent, `label ${i}`).toBe(lit);
    }
  });

  // @spec JOURNEY-LINEAGE-MAP-005, JOURNEY-LINEAGE-MAP-006
  test('the row of nodes spans its share of the screen, its border centered', async ({ page }) => {
    for (const [size, lo, hi] of [[WIDE, 0.4, 0.68], [TALL, 0.4, 0.7]] as const) {
      await reduced(page, size);
      const a = await box(map(page).locator('[data-node][data-index="0"] [data-node-circle]'));
      const b = await box(map(page).locator('[data-node][data-index="3"] [data-node-circle]'));
      const w = b.x + b.width - a.x;
      const sw = (await screenSize(page)).w;
      // Within half a pixel: the row's width is drawn to a fraction of a pixel.
      expect(w + 0.5, `row at ${size.width}`).toBeGreaterThanOrEqual(lo * sw);
      expect(w - 0.5, `row at ${size.width}`).toBeLessThanOrEqual(hi * sw);
      const border = await box(lineage(page).locator('[data-popup-control]'));
      await expectNear(cx(border), (await screenSize(page)).w / 2, 2, 'border centered');
    }
  });

  // @spec JOURNEY-LINEAGE-MAP-009
  test('on a tall screen each circle is at least 6.5% of the screen across', async ({ page }) => {
    for (const size of [TALL, { width: 360, height: 780 }, { width: 430, height: 932 }]) {
      await reduced(page, size);
      const sw = (await screenSize(page)).w;
      const circles = map(page).locator('[data-node-circle]');
      for (let i = 0; i < 4; i++) {
        expect((await box(circles.nth(i))).width, `circle ${i} at ${size.width}`).toBeGreaterThanOrEqual(0.065 * sw);
      }
    }
  });

  // @spec JOURNEY-LINEAGE-MAP-010
  test('on a tall screen the labels are at least 12 pixels, 3% of the screen below 380 wide, with clear space between them', async ({ page }) => {
    for (const size of [TALL, { width: 360, height: 780 }, { width: 375, height: 812 }, { width: 430, height: 932 }]) {
      await reduced(page, size);
      const labels = await map(page).locator('[data-node-label]').evaluateAll((els) =>
        els.map((el) => ({ size: parseFloat(getComputedStyle(el).fontSize), left: el.getBoundingClientRect().left, right: el.getBoundingClientRect().right })),
      );
      expect(labels.length).toBe(4);
      for (const [i, l] of labels.entries()) {
        expect(l.size, `label ${i} at ${size.width}`).toBeGreaterThanOrEqual(size.width < 380 ? 0.03 * (await screenSize(page)).w - 0.05 : 12);
        if (i > 0) expect(l.left - labels[i - 1].right, `label ${i} clear of label ${i - 1} at ${size.width}`).toBeGreaterThanOrEqual(3);
      }
    }
  });

  // @spec JOURNEY-LINEAGE-MAP-012
  test('the row of nodes is centered on the screen', async ({ page }) => {
    for (const size of [WIDE, { width: 1440, height: 900 }, { width: 1024, height: 768 }, TALL, { width: 360, height: 780 }, { width: 430, height: 932 }]) {
      await reduced(page, size);
      const a = await box(map(page).locator('[data-node][data-index="0"] [data-node-circle]'));
      const b = await box(map(page).locator('[data-node][data-index="3"] [data-node-circle]'));
      await expectNear((a.x + b.x + b.width) / 2, (await screenSize(page)).w / 2, 2, `row centered at ${size.width}`);
    }
  });

  // @spec JOURNEY-LINEAGE-MAP-014
  test('on a tall screen every chevron is big enough to see, with clear space on both sides', async ({ page }) => {
    for (const size of [TALL, { width: 360, height: 780 }, { width: 430, height: 932 }]) {
      await reduced(page, size);
      for (let i = 0; i < 3; i++) {
        const c = await box(map(page).locator('[data-chevron]').nth(i));
        /** A node's outer edge: its ring where it has one, else its circle. */
        const edge = (n: number) => map(page).locator(`[data-node][data-index="${n}"]`).evaluate((el) => {
          const shapes = [...el.querySelectorAll('[data-node-circle], [data-ring]')].map((s) => s.getBoundingClientRect());
          return { left: Math.min(...shapes.map((r) => r.left)), right: Math.max(...shapes.map((r) => r.right)) };
        });
        const a = await edge(i);
        const b = await edge(i + 1);
        expect(c.height, `chevron ${i} tall enough at ${size.width}`).toBeGreaterThanOrEqual(8);
        expect(c.x - a.right, `chevron ${i} clear on its left at ${size.width}`).toBeGreaterThanOrEqual(2.5);
        expect(b.left - (c.x + c.width), `chevron ${i} clear on its right at ${size.width}`).toBeGreaterThanOrEqual(2.5);
      }
    }
  });

  // @spec JOURNEY-LINEAGE-MAP-011
  test('turning the screen swaps the map between its wide and tall spacing without a reload', async ({ page }) => {
    /** A circle's width over the distance between neighboring circles' middles. */
    const fill = () => lineage(page).evaluate((el) => {
      const c = [...[...el.querySelectorAll<HTMLElement>('[data-layout]')].find((d) => d.offsetParent !== null)!.querySelectorAll('[data-node-circle]')].map((n) => n.getBoundingClientRect());
      return c[0].width / (c[1].left + c[1].width / 2 - (c[0].left + c[0].width / 2));
    });
    await reduced(page, TALL);
    await page.evaluate(() => ((window as any).__sameLoad = true));
    const tall = await fill();
    await page.setViewportSize({ width: TALL.height, height: TALL.width });
    await settle(page);
    const wide = await fill();
    expect(tall, 'closer together on a tall screen').toBeGreaterThan(wide * 1.5);
    await page.setViewportSize(TALL);
    await settle(page);
    await expectNear(await fill(), tall, 0.01, 'tall spacing again');
    expect(await page.evaluate(() => (window as any).__sameLoad)).toBe(true);
  });

  // @spec JOURNEY-LINEAGE-MAP-007, JOURNEY-LINEAGE-MAP-008, JOURNEY-LINEAGE-MAP-013
  test('the border and a dot at the gathering point stay clear of the pill; the point is past the last ring, inside the border, the dot clear of the last circle', async ({ page }) => {
    test.setTimeout(120_000);
    for (const size of [WIDE, TALL, { width: 1024, height: 768 }, { width: 1440, height: 900 }, { width: 430, height: 932 }, { width: 360, height: 780 }]) {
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
        // The pulse's furthest reach: it starts --ring-gap out and spreads --ring-spread further.
        const ring = parseFloat(cs.getPropertyValue('--ring-gap')) + parseFloat(cs.getPropertyValue('--ring-spread'));
        const last = r([...s.querySelectorAll<HTMLElement>('[data-layout]')].find((d) => d.offsetParent !== null)!.querySelectorAll('[data-node]')[3].querySelector('[data-node-circle]')!);
        const ringR = (r([...s.querySelectorAll<HTMLElement>('[data-layout]')].find((d) => d.offsetParent !== null)!.querySelectorAll('[data-ring]')[2]).width || 0) / 2;
        const g = r([...s.querySelectorAll<HTMLElement>('[data-layout]')].find((d) => d.offsetParent !== null)!.querySelector('[data-gather]')!);
        return { pill: r(document.querySelector('[data-pill-face]')!).left, border: r(control).right + ring, borderIn: r(control).right,
          dot: r(s.querySelector('[data-gather-dot] .dot-core')!).right, dotLeft: r(s.querySelector('[data-gather-dot] .dot-core')!).left, gx: g.left + g.width / 2, lastX: last.left + last.width / 2, lastR: last.width / 2 };
      });
      expect(m.border, `border clear of the pill at ${size.width}`).toBeLessThan(m.pill);
      expect(m.dot, `dot clear of the pill at ${size.width}`).toBeLessThan(m.pill);
      expect(m.gx - m.lastX, 'past the last ring').toBeGreaterThan(m.lastR * (34 / 26));
      expect(m.dot, 'inside the border').toBeLessThanOrEqual(m.borderIn);
      expect(m.dotLeft - (m.lastX + m.lastR), `dot clear of the last circle at ${size.width}`).toBeGreaterThanOrEqual(3);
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
        const map = [...el.querySelectorAll<HTMLElement>('[data-layout]')].find((d) => d.offsetParent !== null)!.querySelector('[data-map]')!.getBoundingClientRect();
        return {
          opacity: Number(getComputedStyle(zoom).opacity), transform: getComputedStyle(zoom).transform,
          offset: map.left + map.width / 2 - (stage.left + stage.width / 2),
          rings: [...[...el.querySelectorAll<HTMLElement>('[data-layout]')].find((d) => d.offsetParent !== null)!.querySelectorAll('[data-ring]')].map((r) => r.getBoundingClientRect().width),
          outline: getComputedStyle(el.querySelector('[data-popup-control]')!).getPropertyValue('--ring-color').trim(),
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
      const ring = [...section.querySelectorAll('[data-layout]')].find((d) => d.offsetParent !== null).querySelectorAll('[data-ring]');
      const last = ring[ring.length - 1];
      return { reveal: section.dataset.reveal, outline: getComputedStyle(section.querySelector('[data-popup-control]')).getPropertyValue('--ring-color').trim(),
        scale: new DOMMatrix(getComputedStyle(last).transform).a };
    `, 2000, () => panInto(page, 'lineage', 1));
    const clear = 'rgba(0, 0, 0, 0)';
    for (const f of frames.filter((f) => f.reveal !== 'done')) expect(f.outline, `${f.reveal} at ${Math.round(f.t)} ms`).toBe(clear);
    const done = frames.filter((f) => f.reveal === 'done');
    expect(done.length, 'the split finished').toBeGreaterThan(0);
    expect(done.at(-1)!.scale, 'last ring full size').toBeGreaterThan(0.95);
    expect(done.at(-1)!.outline).not.toBe(clear);
  });

  // @spec JOURNEY-LINEAGE-ARRIVE-005, JOURNEY-LINEAGE-ARRIVE-009
  test('the dot goes in behind the calendar circle, and then the rings and the border show at once', async ({ page }) => {
    await passBothGates(page);
    let partly = false, inView = false;
    for (let f = 0.5; f <= 0.85; f += 0.01) {
      await panInto(page, 'lineage', f);
      const s = await lineage(page).evaluate((el) => {
        const dot = el.querySelector<HTMLElement>('[data-arrival-dot]')!;
        const core = dot.querySelector('.dot-core')!.getBoundingClientRect();
        const clip = getComputedStyle(dot).clipPath;
        const right = Number(/inset\([^ ]+ ([-\d.]+)px/.exec(clip)?.[1] ?? 0);
        return {
          inView: el.querySelector('.lineage-stage')!.hasAttribute('data-in-view'),
          shown: getComputedStyle(dot).visibility === 'visible',
          x: core.left + core.width / 2, visR: core.left + core.width / 2 - right,
          cal: [...el.querySelectorAll<HTMLElement>('[data-layout]')].find((d) => d.offsetParent !== null)!.querySelector('[data-node][data-index="0"] [data-node-circle]')!.getBoundingClientRect().left,
          scales: [...[...el.querySelectorAll<HTMLElement>('[data-layout]')].find((d) => d.offsetParent !== null)!.querySelectorAll('[data-ring]')].map((r) => { const m = getComputedStyle(r).transform; return m === 'none' ? 1 : new DOMMatrix(m).a; }),
          outline: getComputedStyle(el.querySelector('[data-popup-control]')!).getPropertyValue('--ring-color').trim(),
        };
      });
      if (!s.inView) {
        expect(inView, 'in view only once, going in').toBe(false);
        expect(s.shown, `the dot at ${f.toFixed(2)}`).toBe(true);
        expect(s.visR, `nothing over the calendar circle at ${f.toFixed(2)}`).toBeLessThanOrEqual(s.cal + 0.5);
        if (s.visR < s.x + 13) partly = true;
        for (const sc of s.scales) expect(sc, 'no ring yet').toBeLessThan(0.01);
        expect(s.outline).toBe('rgba(0, 0, 0, 0)');
      } else {
        inView = true;
        expect(s.shown, 'the dot has gone in').toBe(false);
        for (const sc of s.scales) expect(sc, 'every ring at full size').toBeGreaterThan(0.99);
        expect(s.outline, 'the border with them').not.toBe('rgba(0, 0, 0, 0)');
      }
    }
    expect(partly, 'the circle passed in front of the dot').toBe(true);
    expect(inView, 'the map came into view').toBe(true);
  });

  // @spec JOURNEY-LINEAGE-ARRIVE-010
  test('scrolling back toward the buckets, the dot comes back out and rides back into the second bucket', async ({ page }) => {
    await arrive(page);
    await panInto(page, 'lineage', 0.55);
    await expect(lineage(page)).toHaveAttribute('data-reveal', 'waiting');
    const at = async () => lineage(page).evaluate((el) => {
      const dot = el.querySelector('[data-arrival-dot]')!;
      const core = dot.querySelector('.dot-core')!.getBoundingClientRect();
      return { shown: getComputedStyle(dot).visibility === 'visible', x: core.left + core.width / 2, mid: document.documentElement.clientWidth / 2,
        out: document.querySelector('section[data-stop="buckets"] [data-wire="out"]')!.getBoundingClientRect().left,
        rings: [...[...el.querySelectorAll<HTMLElement>('[data-layout]')].find((d) => d.offsetParent !== null)!.querySelectorAll('[data-ring]')].map((r) => new DOMMatrix(getComputedStyle(r).transform).a) };
    });
    const mid = await at();
    expect(mid.shown).toBe(true);
    await expectNear(mid.x, mid.mid, 3, 'holding the middle');
    for (const sc of mid.rings) expect(sc).toBeLessThan(0.01);
    await panInto(page, 'lineage', 0.1);
    const near = await at();
    expect(near.shown).toBe(true);
    // Along the wire, back toward where it leaves the bucket.
    expect(near.x - near.out, 'back toward the bucket').toBeLessThan(mid.x - mid.out);
    expect(near.x - near.out, 'close to where the wire leaves it').toBeLessThan(0.3 * near.mid);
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
  test('no arrival dot once it has gone in, nor before the pan', async ({ page }) => {
    await arrive(page);
    const shown = () => lineage(page).locator('[data-arrival-dot]').evaluate((d) => getComputedStyle(d).visibility === 'visible');
    expect(await shown()).toBe(false);
    await panInto(page, 'lineage', 0.95);
    expect(await shown()).toBe(false);
    await jumpTo(page, await stopTop(page, 'buckets'));
    expect(await shown()).toBe(false);
  });
});

test.describe('the hand-off', () => {
  // @spec JOURNEY-LINEAGE-HAND-005, JOURNEY-LINEAGE-POPUP-002
  test('at the stop’s start: the whole map, the rings on their nodes, the border, no dot', async ({ page }) => {
    await arrive(page);
    await expect(lineage(page).locator('.lineage-stage')).toHaveAttribute('data-in-view', '');
    await expect(lineage(page).locator('[data-gather-dot]')).toBeHidden();
    for (let k = 0; k < 3; k++) {
      const ring = await box(map(page).locator('[data-ring]').nth(k));
      const node = await box(map(page).locator(`[data-node][data-index="${1 + k}"] [data-node-circle]`));
      await expectNear(cx(ring), cx(node), 1.5, `ring ${k} on its node`);
    }
    const control = lineage(page).locator('[data-popup-control]');
    const s = await control.evaluate((el) => ({ color: getComputedStyle(el).getPropertyValue('--ring-color').trim(), anim: getComputedStyle(el, '::after').animationName }));
    expect(s.color).toBe(await tokenRgb(page, 'highlight'));
    expect(s.anim).toBe('ring-pulse');
  });

  // @spec JOURNEY-LINEAGE-HAND-001
  test('the rings move along the wire toward the gathering point', async ({ page }) => {
    await arrive(page);
    const before = await Promise.all([0, 1, 2].map(async (k) => cx(await box(map(page).locator('[data-ring]').nth(k)))));
    await at(page, 0.25);
    const gather = cx(await box(map(page).locator('[data-gather]')));
    for (let k = 0; k < 3; k++) {
      const ring = await box(map(page).locator('[data-ring]').nth(k));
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
      const g = await box(map(page).locator('[data-gather]'));
      const d = await box(dot.locator('.dot-core'));
      await expectNear(cx(d), cx(g), 2, `dot at the gathering point at ${p}`);
      await expectNear(cy(d), await wireY(page), 2, 'on the wire');
      for (const o of await map(page).locator('[data-ring]').evaluateAll((els) => els.map((e) => getComputedStyle(e).opacity))) expect(o).toBe('0');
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
      await expectNear(cx(t), (await screenSize(page)).w / 2, 2, 'centered');
      expect(t.y).toBeGreaterThanOrEqual(m.y + m.height);
    }
  });

  // @spec JOURNEY-LINEAGE-MODE-001
  test('reduced motion shows the whole map, lit, with no zoom and no dot', async ({ page }) => {
    await reduced(page);
    await settle(page);
    expect(await lineage(page).locator('[data-zoom]').evaluate((el) => getComputedStyle(el).transform)).toBe('none');
    await expect(map(page).locator('[data-ring]')).toHaveCount(3);
    for (const o of await map(page).locator('[data-ring]').evaluateAll((els) => els.map((e) => getComputedStyle(e).opacity))) expect(o).toBe('1');
    await expect(lineage(page).locator('[data-gather-dot]')).toBeHidden();
  });
});

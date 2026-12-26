import { test, expect, type Page, type Locator } from '@playwright/test';
import { openJourney, passBothGates, completeCalendar, completeChat, stop, stopTop, settle, expectNear, tokenRgb, jumpTo, panInto, recordFrames } from '../helpers';
import content from '../../../src/content/stops.json' with { type: 'json' };

/*
 * Contact stop markers:
 *   [data-model]                  the neural network's drawing
 *   [data-layer][data-kind]       a layer: input | hidden | unfinished, holding [data-neuron] circles
 *   [data-edge]                   a line joining two nodes; [data-dashed] on the unfinished ones
 *   [data-sign], [data-stripes]   the construction sign and its striped band
 *   [data-tokens] [data-token]    the tokens (data-index)
 *   [data-contact-links] a[data-link="linkedin|email"]
 *   section[data-tokens]          waiting | playing | done (full motion)
 */

const WIDE = { width: 1280, height: 800 };
const TALL = { width: 390, height: 844 };
const contact = (page: Page) => stop(page, 'contact');
const box = async (l: Locator) => (await l.boundingBox())!;
const cx = (b: { x: number; width: number }) => b.x + b.width / 2;
const cy = (b: { y: number; height: number }) => b.y + b.height / 2;
const layer = (page: Page, kind: string) => contact(page).locator(`[data-layer][data-kind="${kind}"]`);

async function reduced(page: Page, size = WIDE) {
  await page.setViewportSize(size);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  // Past both gates, so nothing holds the page back from this stop.
  await passBothGates(page);
  await contact(page).scrollIntoViewIfNeeded();
  await settle(page);
}

test.describe('the model', () => {
  // @spec JOURNEY-CONTACT-DRAW-001
  test('five layers of nodes left to right: input, two hidden, two dashed unfinished', async ({ page }) => {
    await reduced(page);
    const layers = await contact(page).locator('[data-layer]').evaluateAll((els) => els.map((e) => ({
      kind: e.getAttribute('data-kind'), n: e.querySelectorAll('[data-neuron]').length, x: e.getBoundingClientRect().left })));
    expect(layers.map((l) => [l.kind, l.n])).toEqual([['input', 5], ['hidden', 5], ['hidden', 5], ['unfinished', 5], ['unfinished', 3]]);
    expect(layers.map((l) => l.x)).toEqual([...layers.map((l) => l.x)].sort((a, b) => a - b));
    const style = (kind: string) => layer(page, kind).locator('[data-neuron]').evaluateAll((els) => els.map((e) => ({
      fill: getComputedStyle(e).fill, stroke: getComputedStyle(e).stroke, dash: getComputedStyle(e).strokeDasharray })));
    const ink = await tokenRgb(page, 'ink');
    for (const n of await style('input')) expect(n).toEqual({ fill: await tokenRgb(page, 'detail'), stroke: ink, dash: 'none' });
    for (const n of await style('hidden')) expect(n).toEqual({ fill: await tokenRgb(page, 'surface'), stroke: ink, dash: 'none' });
    for (const n of await style('unfinished')) {
      expect(n.fill).toBe('none');
      expect(n.dash).not.toBe('none');
    }
  });

  // @spec JOURNEY-CONTACT-DRAW-007
  test('built layers fully joined by solid lines, unfinished ones by dashed lines, nothing across the gap', async ({ page }) => {
    await reduced(page);
    const m = await contact(page).evaluate((el) => {
      const mid = (e: Element) => { const b = e.getBoundingClientRect(); return { x: b.left + b.width / 2, y: b.top + b.height / 2, r: b.width / 2 }; };
      const layers = [...el.querySelectorAll('[data-layer]')].map((l) => [...l.querySelectorAll('[data-neuron]')].map(mid));
      const edges = [...el.querySelectorAll<SVGPathElement>('[data-edge]')].map((e) => {
        const len = e.getTotalLength(), m = e.getScreenCTM()!;
        const pt = (d: number) => { const p = e.getPointAtLength(d); return { x: m.a * p.x + m.e, y: m.d * p.y + m.f }; };
        return { a: pt(0), b: pt(len), dashed: e.hasAttribute('data-dashed'), stroke: getComputedStyle(e).stroke, dash: getComputedStyle(e).strokeDasharray };
      });
      return { layers, edges };
    });
    // Which layer's node an end touches: within a node's radius plus a little of its edge.
    const at = (p: { x: number; y: number }) => {
      for (const [k, nodes] of m.layers.entries()) for (const [j, n] of nodes.entries()) if (Math.hypot(p.x - n.x, p.y - n.y) <= n.r + 2) return `${k}:${j}`;
      return 'none';
    };
    const pairs = new Map<string, { dashed: boolean; n: number }>();
    for (const e of m.edges) {
      const from = at(e.a), to = at(e.b);
      expect(from, 'starts on a node').not.toBe('none');
      expect(to, 'ends on a node').not.toBe('none');
      const key = `${from.split(':')[0]}>${to.split(':')[0]}`;
      const p = pairs.get(key) ?? { dashed: e.dashed, n: 0 };
      p.n++;
      pairs.set(key, p);
      if (e.dashed) expect(e.dash).not.toBe('none');
      else {
        expect(e.stroke).toBe(await tokenRgb(page, 'ink-muted'));
        expect(e.dash).toBe('none');
      }
    }
    expect([...pairs.entries()].sort()).toEqual([['0>1', { dashed: false, n: 25 }], ['1>2', { dashed: false, n: 25 }], ['3>4', { dashed: true, n: 15 }]]);
  });

  // @spec JOURNEY-CONTACT-DRAW-002
  test('a striped sign in front of the unfinished layers, reading Under construction', async ({ page }) => {
    await reduced(page);
    const m = await contact(page).evaluate((el) => {
      const r = (s: string) => el.querySelector(s)!.getBoundingClientRect();
      const layers = [...el.querySelectorAll('[data-layer][data-kind="unfinished"]')].map((e) => e.getBoundingClientRect());
      const legs = r('[data-sign] .ct-leg'), board = r('[data-sign] .ct-board'), wire = r('[data-wire]');
      const all = el.querySelectorAll('[data-layer]');
      // Drawn after the layers, so in front of them.
      const order = el.querySelector('[data-sign]')!.compareDocumentPosition(all[all.length - 1]);
      return { board, legsBottom: legs.bottom, wireY: wire.top + wire.height / 2, base: Math.max(...layers.map((l) => l.bottom)),
        left: Math.min(...layers.map((s) => s.left)), right: Math.max(...layers.map((s) => s.right)), after: (order & Node.DOCUMENT_POSITION_PRECEDING) !== 0 };
    });
    expect(m.after, 'drawn in front of the layers').toBe(true);
    expect(m.board.left < m.right && m.board.right > m.left, 'overlapping the unfinished layers').toBe(true);
    expect(m.board.top + m.board.height / 2, 'its board below the wire').toBeGreaterThan(m.wireY);
    expect(m.legsBottom, 'its legs below the lowest node').toBeGreaterThan(m.base);
    const text = (await contact(page).locator('[data-sign] text').allTextContents()).join(' ');
    expect(text.toLowerCase()).toBe(content.stops.contact.sign.toLowerCase());
    expect(await contact(page).locator('.ct-stripe-bg').evaluate((el) => getComputedStyle(el).fill)).toBe(await tokenRgb(page, 'signal'));
    expect(await contact(page).locator('.ct-stripe').first().evaluate((el) => getComputedStyle(el).fill)).toBe(await tokenRgb(page, 'ink'));
  });

  // @spec JOURNEY-CONTACT-DRAW-003, JOURNEY-CONTACT-DRAW-004, JOURNEY-CONTACT-DRAW-005
  test('centered, the layers on the wire, at its share of the screen', async ({ page }) => {
    for (const [size, lo, hi] of [[WIDE, 0.42, 0.54], [TALL, 0.72, 0.84]] as const) {
      await reduced(page, size);
      const m = await box(contact(page).locator('[data-model]'));
      await expectNear(cx(m), size.width / 2, 2, 'centered');
      expect(m.width / size.width).toBeGreaterThanOrEqual(lo);
      expect(m.width / size.width).toBeLessThanOrEqual(hi);
      const wireY = cy(await box(contact(page).locator('[data-wire]')));
      for (const l of await contact(page).locator('[data-layer]').all()) await expectNear(cy(await box(l)), wireY, 2, 'layer on the wire');
    }
  });

  // @spec JOURNEY-CONTACT-DRAW-006
  test('the wire runs in from the left edge through the built layers and stops before the unfinished ones', async ({ page }) => {
    await reduced(page);
    const wire = await box(contact(page).locator('[data-wire]'));
    const panel = await box(contact(page));
    await expectNear(wire.x, panel.x, 1, 'from the left edge');
    const built = await box(layer(page, 'hidden').last());
    const unfinished = await box(layer(page, 'unfinished').first());
    expect(wire.x + wire.width).toBeGreaterThan(built.x + built.width);
    expect(wire.x + wire.width).toBeLessThan(unfinished.x);
  });
});

test.describe('the tokens', () => {
  // @spec JOURNEY-CONTACT-TOKEN-002, JOURNEY-CONTACT-TOKEN-003
  test('accent chips in a column on the wire, between the built and unfinished layers', async ({ page }) => {
    for (const size of [WIDE, TALL]) {
      await reduced(page, size);
      const chips = contact(page).locator('[data-token]');
      await expect(chips).toHaveText(['XxX', 'xX']);
      const accent = await tokenRgb(page, 'accent');
      const s = await chips.first().evaluate((el) => ({ bg: getComputedStyle(el).backgroundColor, border: getComputedStyle(el).borderTopColor, color: getComputedStyle(el).color, font: getComputedStyle(el).fontFamily }));
      expect(s).toEqual({ bg: await tokenRgb(page, 'surface'), border: accent, color: accent, font: expect.stringContaining('JetBrains Mono') });
      const a = await box(chips.nth(0)), b = await box(chips.nth(1));
      expect(a.y + a.height, 'in order, top to bottom').toBeLessThanOrEqual(b.y + 1);
      const wireY = cy(await box(contact(page).locator('[data-wire]')));
      await expectNear((a.y + b.y + b.height) / 2, wireY, 2, 'centered on the wire');
      const built = await box(layer(page, 'hidden').last());
      const unfinished = await box(layer(page, 'unfinished').first());
      for (const c of [a, b]) {
        expect(c.x, 'right of the built layers').toBeGreaterThan(built.x + built.width - 1);
        expect(c.x + c.width, 'left of the unfinished layers').toBeLessThan(unfinished.x + 1);
      }
    }
  });

  // @spec JOURNEY-CONTACT-TOKEN-004
  test('a name given at the chat re-forms the column', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await openJourney(page);
    await completeCalendar(page);
    await page.evaluate(() => document.querySelector('section[data-stop="chat"]')!.scrollIntoView());
    await settle(page);
    await completeChat(page, 'Mary Ann');
    await expect(contact(page).locator('[data-token]')).toHaveText(['XxX', 'x', ' XxX'], { useInnerText: false });
  });
});

test.describe('the animation', () => {
  // @spec JOURNEY-CONTACT-PLAY-003
  test('until the stop is reached, no token shows', async ({ page }) => {
    await passBothGates(page);
    await panInto(page, 'contact', 0.3);
    await expect(contact(page)).toHaveAttribute('data-tokens', 'waiting');
    for (const v of await contact(page).locator('[data-token]').evaluateAll((els) => els.map((e) => getComputedStyle(e).visibility))) expect(v).toBe('hidden');
  });

  // @spec JOURNEY-CONTACT-PLAY-001, JOURNEY-CONTACT-PLAY-002, JOURNEY-CONTACT-PLAY-004
  test('once reached, the tokens come out of the middle input node one by one, then the hold is done', async ({ page }) => {
    await passBothGates(page);
    const top = await stopTop(page, 'contact');
    type F = { hold: string; tokens: string; xs: (number | null)[] };
    const frames = await recordFrames<F>(page, 'contact', `
      return {
        hold: section.dataset.hold,
        tokens: section.dataset.tokens,
        xs: [...section.querySelectorAll('[data-token]')].map((c) => getComputedStyle(c).visibility === 'hidden' ? null : c.getBoundingClientRect().left + c.getBoundingClientRect().width / 2),
      };
    `, 3800, () => page.evaluate((y) => window.scrollTo(0, y), top));
    const first = (pred: (f: F & { t: number }) => boolean) => frames.find(pred)?.t ?? NaN;
    const reached = first((f) => f.hold === 'playing');
    const started = first((f) => f.tokens === 'playing');
    expect(started - reached, 'starts a moment after the stop is reached').toBeGreaterThanOrEqual(200);
    expect(started - reached).toBeLessThanOrEqual(500);
    const shown = [0, 1].map((i) => frames.find((f) => f.xs[i] !== null)!);
    const node = await page.evaluate(() => { const ns = document.querySelectorAll('section[data-stop="contact"] [data-layer][data-kind="input"] [data-neuron]'); const b = ns[Math.floor(ns.length / 2)].getBoundingClientRect(); return b.left + b.width / 2; });
    await expectNear(shown[0].xs[0]!, node, 20, 'out of the middle input node');
    expect(shown[1].t - shown[0].t).toBeGreaterThanOrEqual(150);
    expect(shown[1].t - shown[0].t).toBeLessThanOrEqual(350);
    const done = first((f) => f.hold === 'done');
    const settled = first((f) => f.tokens === 'done');
    expect(done).toBeGreaterThanOrEqual(settled);
  });
});

test.describe('popup, text and modes', () => {
  // @spec JOURNEY-CONTACT-POPUP-001, JOURNEY-CONTACT-POPUP-002
  test('the transformer opens its popup and carries the highlight border', async ({ page }) => {
    await reduced(page);
    const control = contact(page).locator('[data-popup-control]');
    expect(await control.evaluate((el) => getComputedStyle(el).outlineColor)).toBe(await tokenRgb(page, 'highlight'));
    await control.click();
    await expect(contact(page).locator('[data-popup]')).toBeVisible();
  });

  // @spec JOURNEY-CONTACT-TEXT-001, JOURNEY-CONTACT-TEXT-002
  test('a title, a line and the two links, centered below the object and outside its control', async ({ page }) => {
    for (const size of [WIDE, TALL]) {
      await reduced(page, size);
      const text = contact(page).locator('[data-floating-text]');
      await expect(text.locator('h2')).toHaveText(content.stops.contact.label);
      await expect(text.locator('p').first()).toHaveText(content.stops.contact.line);
      await expect(text.locator('a[data-link="linkedin"]')).toHaveAttribute('href', content.links.linkedin.href);
      await expect(text.locator('a[data-link="email"]')).toHaveAttribute('href', content.links.email.href);
      expect(await contact(page).locator('[data-popup-control] a').count()).toBe(0);
      const t = await box(text), c = await box(contact(page).locator('[data-popup-control]'));
      await expectNear(cx(t), size.width / 2, 2, 'centered');
      expect(t.y).toBeGreaterThanOrEqual(c.y + c.height);
    }
  });

  // @spec JOURNEY-CONTACT-MODE-001
  test('reduced motion shows the tokens in their column', async ({ page }) => {
    await reduced(page);
    for (const v of await contact(page).locator('[data-token]').evaluateAll((els) => els.map((e) => getComputedStyle(e).visibility))) expect(v).toBe('visible');
  });
});

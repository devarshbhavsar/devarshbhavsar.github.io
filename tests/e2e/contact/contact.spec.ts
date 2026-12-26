import { test, expect, type Page, type Locator } from '@playwright/test';
import { passBothGates, stop, stopTop, settle, expectNear, tokenRgb, recordFrames } from '../helpers';
import content from '../../../src/content/stops.json' with { type: 'json' };

/*
 * Contact stop markers:
 *   [data-sign]                   the construction sign (the main object)
 *   [data-sign-drawing]           the barricade's drawing: [data-post="left|right"], [data-foot], [data-rail] (top, then bottom,
 *                                 each with [data-stripes] and [data-rail-outline]), [data-sign-board], [data-bolt],
 *                                 [data-cone="standing|lying"] with [data-cone-body] and [data-cone-band]
 *   [data-sign-words]             the words on the board; [data-contact-links] a[data-link="linkedin|email"]
 *   section[data-flash]           while the stripes flash (full motion)
 */

const WIDE = { width: 1280, height: 800 };
const TALL = { width: 390, height: 844 };
const contact = (page: Page) => stop(page, 'contact');
const box = async (l: Locator) => (await l.boundingBox())!;
const cx = (b: { x: number; width: number }) => b.x + b.width / 2;
const cy = (b: { y: number; height: number }) => b.y + b.height / 2;

async function reduced(page: Page, size = WIDE) {
  await page.setViewportSize(size);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  // Past both gates, so nothing holds the page back from this stop.
  await passBothGates(page);
  await contact(page).scrollIntoViewIfNeeded();
  await settle(page);
}

test.describe('the sign', () => {
  // @spec JOURNEY-CONTACT-DRAW-001
  test('one drawing: two shade posts on dark feet, two striped rails across them, a bolted signal board in front', async ({ page }) => {
    for (const size of [WIDE, TALL]) {
      await reduced(page, size);
      const art = contact(page).locator('[data-sign-drawing]');
      await expect(art).toHaveCount(1);
      const rgb = async (r: string) => tokenRgb(page, r);
      const r = await art.evaluate((svg) => {
        const st = (e: Element) => getComputedStyle(e);
        const bb = (e: Element) => { const b = e.getBoundingClientRect(); return { x: b.x, y: b.y, w: b.width, h: b.height }; };
        const order = (e: Element) => [...svg.querySelectorAll('*')].indexOf(e);
        const posts = [...svg.querySelectorAll('[data-post]')], feet = [...svg.querySelectorAll('[data-foot]')];
        const rails = [...svg.querySelectorAll('[data-rail]')], board = svg.querySelector('[data-sign-board]')!;
        return {
          posts: posts.map((p) => ({ fill: st(p).fill, stroke: st(p).stroke, box: bb(p), at: order(p) })),
          feet: feet.map((f) => ({ fill: st(f).fill, box: bb(f) })),
          rails: rails.map((rl) => ({ bg: st(rl.querySelector('[data-stripes] rect')!).fill, stripes: [...rl.querySelectorAll('[data-stripes] path')].map((p) => st(p).fill), outline: st(rl.querySelector('[data-rail-outline]')!).stroke, box: bb(rl.querySelector('[data-rail-outline]')!), at: order(rl) })),
          board: { fill: st(board).fill, stroke: st(board).stroke, rx: Number(board.getAttribute('rx')), box: bb(board), at: order(board) },
          bolts: [...svg.querySelectorAll('[data-bolt]')].map((e) => st(e).fill),
        };
      });
      expect(r.posts.length).toBe(2);
      expect(r.feet.length).toBe(2);
      for (const p of r.posts) { expect(p.fill).toBe(await rgb('shade')); expect(p.stroke).toBe(await rgb('ink')); }
      for (const [i, f] of r.feet.entries()) {
        expect(f.fill).toBe(await rgb('dark'));
        await expectNear(f.box.y, r.posts[i].box.y + r.posts[i].box.h, 8, 'a foot under each post');
      }
      const wire = cy(await box(contact(page).locator('[data-wire]')));
      expect(r.rails.length).toBe(2);
      expect(r.rails[0].box.y + r.rails[0].box.h).toBeLessThan(wire);
      expect(r.rails[1].box.y).toBeGreaterThan(wire);
      const [lp, rp] = [...r.posts].sort((a, b) => a.box.x - b.box.x).map((p) => p.box);
      for (const rl of r.rails) {
        expect(rl.bg).toBe(await rgb('signal'));
        expect(rl.stripes.length).toBeGreaterThan(0);
        for (const f of rl.stripes) expect(f).toBe(await rgb('ink'));
        expect(rl.outline).toBe(await rgb('ink'));
        expect(rl.box.x, 'past the left post').toBeLessThan(lp.x);
        expect(rl.box.x + rl.box.w, 'past the right post').toBeGreaterThan(rp.x + rp.w);
        for (const p of r.posts) expect(rl.at, 'rails in front of the posts').toBeGreaterThan(p.at);
        expect(r.board.at, 'board in front of the rails').toBeGreaterThan(rl.at);
      }
      expect(r.board.fill).toBe(await rgb('signal'));
      expect(r.board.stroke).toBe(await rgb('ink'));
      expect(r.board.rx).toBeGreaterThan(0);
      await expectNear(r.board.box.x + r.board.box.w / 2, (lp.x + rp.x + rp.w) / 2, 2, 'board centered between the posts');
      expect(r.board.box.y).toBeLessThan(r.rails[0].box.y + r.rails[0].box.h);
      expect(r.board.box.y + r.board.box.h).toBeGreaterThan(r.rails[1].box.y);
      expect(r.bolts.length).toBe(4);
      for (const f of r.bolts) expect(f).toBe(await rgb('shade'));
    }
  });

  // @spec JOURNEY-CONTACT-DRAW-011
  test('two cones in front of the lower right, one standing and one tipped over, cone orange with surface bands', async ({ page }) => {
    await reduced(page);
    const r = await contact(page).locator('[data-sign-drawing]').evaluate((svg) => {
      const bb = (e: Element) => e.getBoundingClientRect();
      const cones = [...svg.querySelectorAll('[data-cone]')];
      const rail = bb(svg.querySelectorAll('[data-rail-outline]')[1]), board = svg.querySelector('[data-sign-board]')!;
      const all = [...svg.querySelectorAll('*')];
      return {
        sign: bb(svg), rail: { bottom: rail.bottom },
        cones: cones.map((c) => ({
          kind: c.getAttribute('data-cone'),
          body: getComputedStyle(c.querySelector('[data-cone-body]')!).fill,
          outline: getComputedStyle(c.querySelector('[data-cone-outline]')!).stroke,
          bands: [...c.querySelectorAll('[data-cone-band]')].map((b) => getComputedStyle(b).fill),
          box: { x: bb(c).x, w: bb(c).width, bottom: bb(c).bottom }, front: all.indexOf(c) > all.indexOf(board),
        })),
      };
    });
    expect(r.cones.map((c) => c.kind).sort()).toEqual(['lying', 'standing']);
    for (const c of r.cones) {
      expect(c.body).toBe(await tokenRgb(page, 'cone'));
      expect(c.outline).toBe(await tokenRgb(page, 'ink'));
      expect(c.bands.length).toBe(2);
      for (const b of c.bands) expect(b).toBe(await tokenRgb(page, 'surface'));
      expect(c.box.x + c.box.w / 2, 'on the right').toBeGreaterThan(r.sign.x + r.sign.width / 2);
      expect(c.box.bottom, 'below the lower rail').toBeGreaterThan(r.rail.bottom);
      expect(c.front, 'in front').toBe(true);
    }
  });

  // @spec JOURNEY-CONTACT-DRAW-009
  test('the gap between the rails sits on the wire', async ({ page }) => {
    for (const size of [WIDE, TALL]) {
      await reduced(page, size);
      const rails = contact(page).locator('[data-rail-outline]');
      const [top, bottom] = [await box(rails.nth(0)), await box(rails.nth(1))];
      const wire = await box(contact(page).locator('[data-wire]'));
      await expectNear((top.y + top.height + bottom.y) / 2, cy(wire), 2, 'gap on the wire');
      expect(bottom.y - (top.y + top.height)).toBeGreaterThan(wire.height);
    }
  });

  // @spec JOURNEY-CONTACT-DRAW-003, JOURNEY-CONTACT-DRAW-004, JOURNEY-CONTACT-DRAW-005
  test('centered, at its share of the screen', async ({ page }) => {
    for (const [size, lo, hi] of [[WIDE, 0.28, 0.40], [TALL, 0.80, 0.92]] as const) {
      await reduced(page, size);
      const sign = await box(contact(page).locator('[data-sign-drawing]'));
      await expectNear(cx(sign), size.width / 2, 2, 'centered');
      expect(sign.width / size.width).toBeGreaterThanOrEqual(lo);
      expect(sign.width / size.width).toBeLessThanOrEqual(hi);
    }
  });

  // @spec JOURNEY-CONTACT-DRAW-010
  test('the whole sign and its border fit inside the screen, from 320 to 1920 pixels wide', async ({ page }) => {
    for (const width of [320, 390, 768, 1280, 1920]) {
      await reduced(page, { width, height: 800 });
      const c = await box(contact(page).locator('[data-popup-control]'));
      // The border pulses out to 10 pixels past the control, 1 pixel wide at its widest.
      expect(c.x - 11, `left at ${width}`).toBeGreaterThanOrEqual(0);
      expect(c.x + c.width + 11, `right at ${width}`).toBeLessThanOrEqual(width);
    }
  });

  // @spec JOURNEY-CONTACT-DRAW-006
  test('the wire runs in from the left edge and ends behind the board', async ({ page }) => {
    await reduced(page);
    const wire = await box(contact(page).locator('[data-wire]'));
    const panel = await box(contact(page));
    const b = await box(contact(page).locator('[data-sign-board]'));
    await expectNear(wire.x, panel.x, 1, 'from the left edge');
    expect(wire.x + wire.width).toBeGreaterThan(b.x);
    expect(wire.x + wire.width).toBeLessThanOrEqual(b.x + b.width);
  });

  // @spec JOURNEY-CONTACT-DRAW-008
  test('nothing on the stage but the wire and the sign, and no text outside the sign', async ({ page }) => {
    await reduced(page);
    const stray = await contact(page).locator('.stage').evaluate((stage) =>
      [...stage.children].filter((c) => !c.matches('[data-wire], [data-sign], [data-popup]')).map((c) => c.className));
    expect(stray).toEqual([]);
    expect(await contact(page).locator('[data-floating-text], [data-token], [data-neuron]').count()).toBe(0);
  });
});

test.describe('words and links', () => {
  // @spec JOURNEY-CONTACT-TEXT-001
  test('the title, the line and the two links, centered on the board', async ({ page }) => {
    for (const size of [WIDE, TALL]) {
      await reduced(page, size);
      const words = contact(page).locator('[data-sign-words]');
      await expect(words.locator('h2')).toHaveText(content.stops.contact.label);
      await expect(words.locator('p').first()).toHaveText(content.stops.contact.line);
      await expect(words.locator('a[data-link="linkedin"]')).toHaveAttribute('href', content.links.linkedin.href);
      await expect(words.locator('a[data-link="email"]')).toHaveAttribute('href', content.links.email.href);
      const b = await box(contact(page).locator('[data-sign-board]'));
      const h = await box(words.locator('h2')), p = await box(words.locator('p').first());
      const li = await box(words.locator('a[data-link="linkedin"]')), em = await box(words.locator('a[data-link="email"]'));
      expect(h.y).toBeGreaterThanOrEqual(b.y);
      expect(p.y).toBeGreaterThanOrEqual(h.y + h.height - 1);
      expect(li.y).toBeGreaterThanOrEqual(p.y + p.height - 1);
      await expectNear(li.y, em.y, 2, 'side by side');
      for (const r of [h, p, li, em]) {
        expect(r.x).toBeGreaterThanOrEqual(b.x);
        expect(r.x + r.width).toBeLessThanOrEqual(b.x + b.width);
        expect(r.y + r.height).toBeLessThanOrEqual(b.y + b.height);
      }
      await expectNear(cx(h), cx(b), 2, 'title centered');
      await expectNear((li.x + em.x + em.width) / 2, cx(b), 2, 'links centered');
      expect(await contact(page).locator('h2').evaluate((e) => parseFloat(getComputedStyle(e).fontSize))).toBeGreaterThan(
        await words.locator('p').first().evaluate((e) => parseFloat(getComputedStyle(e).fontSize)));
    }
  });

  // @spec JOURNEY-CONTACT-TEXT-002, JOURNEY-CONTACT-POPUP-001
  test('a link follows itself without opening the popup; the sign elsewhere opens it', async ({ page }) => {
    await reduced(page);
    expect(await contact(page).locator('[data-popup-control] a').count()).toBe(0);
    const link = contact(page).locator('a[data-link="linkedin"]');
    // The link is the element hit at its own middle, on top of the control.
    const hit = await link.evaluate((a) => { const r = a.getBoundingClientRect(); return document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2) === a; });
    expect(hit, 'the link is on top').toBe(true);
    await link.evaluate((a) => a.addEventListener('click', (e) => e.preventDefault()));
    await link.click();
    await expect(contact(page).locator('[data-popup]')).toBeHidden();
    // The board, away from the links, opens the popup.
    const b = await box(contact(page).locator('[data-sign-board]'));
    await page.mouse.click(b.x + 20, b.y + b.height / 2);
    await expect(contact(page).locator('[data-popup]')).toBeVisible();
  });
});

test.describe('the flash', () => {
  // @spec JOURNEY-CONTACT-PLAY-001, JOURNEY-CONTACT-PLAY-004
  test('once reached, the stripes flash once, a moment later, then the hold is done', async ({ page }) => {
    await passBothGates(page);
    const top = await stopTop(page, 'contact');
    type F = { hold: string; flash: boolean };
    const frames = await recordFrames<F>(page, 'contact', `return { hold: section.dataset.hold, flash: section.hasAttribute('data-flash') };`,
      2200, () => page.evaluate((y) => window.scrollTo(0, y), top));
    const first = (pred: (f: F & { t: number }) => boolean) => frames.find(pred)?.t ?? NaN;
    const reached = first((f) => f.hold === 'playing');
    const flashOn = first((f) => f.flash);
    const flashOff = frames.find((f) => f.t > flashOn && !f.flash)?.t ?? NaN;
    expect(flashOn - reached, 'a moment after the stop is reached').toBeGreaterThanOrEqual(200);
    expect(flashOn - reached).toBeLessThanOrEqual(500);
    expect(frames.filter((f) => f.t > flashOff).some((f) => f.flash), 'once').toBe(false);
    expect(first((f) => f.hold === 'done')).toBeGreaterThanOrEqual(flashOff - 20);
  });
});

test.describe('popup and modes', () => {
  // @spec JOURNEY-CONTACT-POPUP-002
  test('one highlight border around the whole sign, posts, rails, board and cones', async ({ page }) => {
    await reduced(page);
    const control = contact(page).locator('[data-popup-control]');
    expect(await control.evaluate((el) => getComputedStyle(el).outlineColor)).toBe(await tokenRgb(page, 'highlight'));
    const c = await box(control);
    for (const l of [contact(page).locator('[data-sign-drawing]')]) {
      const b = await box(l);
      expect(c.x).toBeLessThanOrEqual(b.x);
      expect(c.y).toBeLessThanOrEqual(b.y);
      expect(c.x + c.width).toBeGreaterThanOrEqual(b.x + b.width);
      expect(c.y + c.height).toBeGreaterThanOrEqual(b.y + b.height);
    }
  });

  // @spec JOURNEY-CONTACT-MODE-001
  test('reduced motion shows the sign with its words and links, and no flash', async ({ page }) => {
    await reduced(page);
    await expect(contact(page).locator('[data-sign-words] h2')).toBeVisible();
    await expect(contact(page).locator('a[data-link="email"]')).toBeVisible();
    await page.waitForTimeout(900);
    expect(await contact(page).evaluate((el) => el.hasAttribute('data-flash'))).toBe(false);
  });
});

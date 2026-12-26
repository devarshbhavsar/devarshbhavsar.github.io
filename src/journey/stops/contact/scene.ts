// Contact stop scene: once reached, the visitor's masked name arrives as tokens along the wire,
// passes through the built layers and stacks up in a column where the unfinished layers begin.
// Design: docs/intent/journey/contact/contact-design.md
import type { StopScene } from '../../scene';
import type { VisitorData } from '../../visitor/visitor';
import { tokenize } from './tokens';
import { BOX, COLUMN_X, columnY } from './geometry';

const DELAY = 300;
const GAP = 250;
const RIDE = 1400;
const SETTLE = 280;
const FLASH = 400;

const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);
const easeOutBack = (t: number) => 1 + 2.2 * Math.pow(t - 1, 3) + 1.2 * Math.pow(t - 1, 2);
const clamp = (t: number) => Math.min(1, Math.max(0, t));

let section: HTMLElement | null = null;
let holder: HTMLElement | null = null;
let chips: HTMLElement[] = [];
let playing = false;

const across = (x: number) => ((x - BOX.x) / BOX.w) * 100;
const down = (y: number) => ((y - BOX.y) / BOX.h) * 100;

/** Lay the tokens out in their column, replacing any there. @spec JOURNEY-CONTACT-TOKEN-004 */
function build(data: VisitorData) {
  if (!holder) return;
  const tokens = tokenize(data.maskedName);
  holder.replaceChildren(...tokens.map((t, i) => {
    const chip = document.createElement('span');
    chip.className = 'ct-token mono';
    chip.dataset.token = '';
    chip.dataset.index = String(i);
    chip.textContent = t;
    chip.style.left = `${across(COLUMN_X)}%`;
    chip.style.top = `${down(columnY(i, tokens.length))}%`;
    return chip;
  }));
  chips = [...holder.querySelectorAll<HTMLElement>('[data-token]')];
}

/**
 * The tokens come out one after another from the middle input node along the wire, then step up or
 * down into their places in the column; the sign's stripes flash once when the last has settled.
 * @spec JOURNEY-CONTACT-PLAY-001, JOURNEY-CONTACT-PLAY-002, JOURNEY-CONTACT-PLAY-004
 */
function play(): Promise<void> {
  return new Promise((resolve) => {
    if (!section || !holder) return resolve();
    playing = true;
    const t0 = performance.now() + DELAY;
    const step = (now: number) => {
      const t = now - t0;
      if (t >= 0) section!.dataset.tokens = 'playing';
      const box = holder!.getBoundingClientRect();
      const unit = box.height / BOX.h;
      chips.forEach((chip, i) => {
        const restX = box.left + (across(COLUMN_X) / 100) * box.width;
        const restY = columnY(i, chips.length) * unit;
        const u = (t - i * GAP) / RIDE;
        chip.style.visibility = u < 0 ? 'hidden' : '';
        // Out of the middle input node, where the red dot went in, to the column along the wire, then into its place.
        const fromX = box.left + (across(0) / 100) * box.width;
        const x = (fromX - restX) * (1 - easeOut(clamp(u)));
        const v = clamp((t - i * GAP - RIDE) / SETTLE);
        const y = -restY * (1 - easeOutBack(v));
        chip.style.setProperty('--tx', `${x.toFixed(1)}px`);
        chip.style.setProperty('--ty', `${y.toFixed(1)}px`);
      });
      const end = (chips.length - 1) * GAP + RIDE + SETTLE;
      if (t < end) {
        requestAnimationFrame(step);
        return;
      }
      chips.forEach((c) => {
        c.style.removeProperty('--tx');
        c.style.removeProperty('--ty');
      });
      section!.dataset.tokens = 'done';
      section!.dataset.flash = '';
      setTimeout(() => {
        delete section!.dataset.flash;
        playing = false;
        resolve();
      }, FLASH);
    };
    requestAnimationFrame(step);
  });
}

/**
 * In full motion the tokens wait unseen until the stop is reached; otherwise they rest in the
 * column, as the markup draws them.
 * @spec JOURNEY-CONTACT-PLAY-003, JOURNEY-CONTACT-MODE-001
 */
export const scene: StopScene = {
  mount(el, ctx) {
    section = el;
    holder = el.querySelector<HTMLElement>('[data-tokens]');
    build(ctx.visitor.read());
    ctx.visitor.watch((data) => {
      build(data);
      // A name changed mid-animation: the new tokens rest in the column.
      if (playing) for (const c of chips) c.style.visibility = '';
    });
    if (document.documentElement.dataset.mode === 'full') el.dataset.tokens = 'waiting';
  },
  play,
};

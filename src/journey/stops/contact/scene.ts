// Contact stop scene: once reached, the construction sign's stripes flash once, and the hold is done.
// Design: docs/intent/journey/contact/contact-design.md
import type { StopScene } from '../../scene';

const DELAY = 300;
const FLASH = 400;

let section: HTMLElement | null = null;

/**
 * About 0.3 seconds after the stop is reached, the stripes brighten and return once.
 * @spec JOURNEY-CONTACT-PLAY-001, JOURNEY-CONTACT-PLAY-004
 */
function play(): Promise<void> {
  return new Promise((resolve) => {
    if (!section || document.documentElement.dataset.mode !== 'full') return resolve();
    setTimeout(() => {
      section!.dataset.flash = '';
      setTimeout(() => {
        delete section!.dataset.flash;
        resolve();
      }, FLASH);
    }, DELAY);
  });
}

export const scene: StopScene = {
  mount(el) {
    section = el;
  },
  play,
};

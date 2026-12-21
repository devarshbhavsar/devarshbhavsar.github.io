// A stand-in scene used by every stop until that stop is designed.
// It follows the stop contract in scene.ts, so flow can be built and tested now.
import type { StopScene, SceneContext } from './scene';
import type { VisitorData } from './visitor/visitor';

const HOLD_PLAY_MS = 600;

/** Fill every visitor slot in a section from the visitor's current data. */
export function showVisitor(section: HTMLElement, data: VisitorData) {
  for (const slot of section.querySelectorAll<HTMLElement>('[data-visitor="name"]')) slot.textContent = data.name;
  for (const slot of section.querySelectorAll<HTMLElement>('[data-visitor="masked-name"]')) slot.textContent = data.maskedName;
}

// @spec JOURNEY-VISITOR-API-004
export function placeholderScene(extra?: (section: HTMLElement, ctx: SceneContext) => void): StopScene {
  let el: HTMLElement | null = null;
  return {
    mount(section, ctx) {
      el = section;
      showVisitor(section, ctx.visitor.read());
      ctx.visitor.watch((data) => showVisitor(section, data));
      extra?.(section, ctx);
    },
    render(progress) {
      el?.style.setProperty('--progress', String(progress));
    },
    play() {
      return new Promise((resolve) => setTimeout(resolve, HOLD_PLAY_MS));
    },
  };
}

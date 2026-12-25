// What every stop's scene provides to flow.
// Design: docs/intent/journey/journey-design.md § What every stop provides; flow-design.md § Stop kinds
import type { Visitor } from './visitor/visitor';

// @spec JOURNEY-VISITOR-API-001
export interface SceneContext {
  /** The visitor interface: the only way a stop reads or changes visitor data. */
  visitor: Visitor;
  /** Hold stops with a gate: signal that the visitor has completed the interaction. */
  complete(): void;
}

export interface StopScene {
  /** Called once, when flow starts. */
  mount(section: HTMLElement, ctx: SceneContext): void;
  /** Scrubbed stops: draw the scene at a progress value from 0 to 1. */
  render?(progress: number): void;
  /**
   * Scrubbed stops that steer the view (flow-design.md § The sideways camera): how far the view
   * has moved along the strip at a progress value, in screens, from the previous stop's screen
   * (0) through the stop's own (1) to the next stop's (2).
   */
  view?(progress: number): number;
  /** Hold stops: play the stop's own interaction once reached; resolves when it is done. */
  play?(): Promise<void>;
  /** Stops with a gate: the visitor tried to scroll past it before completing it. */
  blocked?(): void;
}

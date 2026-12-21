// What happens when the visitor scrolls beyond a hold point.
// Design: docs/intent/journey/flow/flow-design.md § Hold points and gates
import type { GateId, GateSetting } from '../stops';

export interface ScrollBeyond {
  /** Whether scrolling past the hold point is allowed. */
  allow: boolean;
  /** The default choice that scrolling past completes, if any. */
  complete: null | 'start-journey' | 'guest';
  /** Whether to glide the visitor to the next stop. Never, when they are already scrolling. */
  glide: false;
}

// @spec JOURNEY-FLOW-GATE-001, JOURNEY-FLOW-GATE-014, JOURNEY-FLOW-GATE-015, JOURNEY-FLOW-GATE-016, JOURNEY-FLOW-GATE-019
export function resolveScrollBeyond(gate: GateId, setting: GateSetting, completed: boolean): ScrollBeyond {
  if (completed) return { allow: true, complete: null, glide: false };
  if (setting === 'required') return { allow: false, complete: null, glide: false };
  return { allow: true, complete: gate === 'calendar' ? 'start-journey' : 'guest', glide: false };
}

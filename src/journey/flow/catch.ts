// Catch points: one scroll gesture moves the visitor one stop.
// Design: docs/intent/journey/flow/flow-design.md § Catch points and the scroll style

/** Within this distance of a catch point, the scroll position counts as on it. */
const ON_POINT_PX = 1;
/**
 * Wheel input after a gap this long starts a new gesture. Inside one trackpad swipe and
 * its coast, gaps reach about 66 ms; a finger landing again to swipe anew leaves about 100 ms.
 */
export const GESTURE_GAP_MS = 80;
/** After a Step glide has finished: a step this many times stronger than the last, and at least this large, is a fresh swipe. */
const FRESH_SWIPE_JUMP = 2;
const FRESH_SWIPE_MIN_PX = 4;

/**
 * The catch point a gesture moving in `direction` from `from` stops on: the first one
 * beyond the scroll position, or null when there is none that way.
 * @spec JOURNEY-FLOW-CATCH-001, JOURNEY-FLOW-CATCH-003, JOURNEY-FLOW-CATCH-004
 */
export function nextCatch(points: number[], from: number, direction: 1 | -1): number | null {
  const sorted = [...points].sort((a, b) => a - b);
  if (direction > 0) return sorted.find((p) => p > from + ON_POINT_PX) ?? null;
  for (let i = sorted.length - 1; i >= 0; i--) if (sorted[i] < from - ON_POINT_PX) return sorted[i];
  return null;
}

/**
 * Tells wheel gestures apart: a gesture is wheel input in one direction with no gap of 80 ms
 * or more, so one swipe with its whole momentum coast is one gesture. Momentum never changes
 * direction, so input that reverses is always a new swipe, however soon it comes. Once the
 * gesture's Step glide has finished, a coast only weakens, so a jump in strength is a fresh
 * swipe that merged into it; reading it keeps an early swipe from pushing back the next one.
 * @spec JOURNEY-FLOW-CATCH-010, JOURNEY-FLOW-CATCH-021
 */
export class WheelGestures {
  private lastTime = -Infinity;
  private lastDir = 0;
  private lastSize = 0;

  /**
   * Feed one wheel event; true when it starts a new gesture. `afterGlide`: the current
   * gesture's Step glide has finished.
   */
  feed(dy: number, time: number, afterGlide = false): boolean {
    const dir = Math.sign(dy);
    const size = Math.abs(dy);
    const reversed = dir !== 0 && this.lastDir !== 0 && dir !== this.lastDir;
    const fresh = afterGlide && dir === this.lastDir && size >= FRESH_SWIPE_MIN_PX && size >= FRESH_SWIPE_JUMP * this.lastSize;
    const isNew = reversed || fresh || time - this.lastTime >= GESTURE_GAP_MS;
    this.lastTime = time;
    if (dir !== 0) this.lastDir = dir;
    this.lastSize = size;
    return isNew;
  }
}

/** How much input decides which axis a wheel or touch gesture moves along. */
export const AXIS_PX = 12;

/**
 * Which way one gesture moves: down/right is forward, up/left is back. The axis is decided
 * once, by whichever one the gesture has moved further along by the time it has moved
 * AXIS_PX, and the rest of the gesture counts along that axis only, so a diagonal swipe
 * moves one way and never turns into a reversal partway.
 * @spec JOURNEY-FLOW-CATCH-022, JOURNEY-FLOW-CATCH-023, JOURNEY-FLOW-CATCH-024
 */
export class GestureAxis {
  private axis: 'x' | 'y' | null = null;
  private x = 0;
  private y = 0;

  reset() {
    this.axis = null;
    this.x = 0;
    this.y = 0;
  }

  /** The signed amount of this input along the gesture's axis; positive is forward. */
  amount(dx: number, dy: number): number {
    if (this.axis === null) {
      this.x += Math.abs(dx);
      this.y += Math.abs(dy);
      if (Math.max(this.x, this.y) >= AXIS_PX) this.axis = this.x > this.y ? 'x' : 'y';
    }
    const axis = this.axis ?? (Math.abs(dx) > Math.abs(dy) ? 'x' : 'y');
    return axis === 'x' ? dx : dy;
  }
}


// Catch points: one scroll gesture moves the visitor one stop.
// Design: docs/intent/journey/flow/flow-design.md § Catch points and the scroll style

/** Within this distance of a catch point, the scroll position counts as on it. */
const ON_POINT_PX = 1;
/**
 * Wheel input after a gap this long starts a new gesture. Inside one trackpad swipe and
 * its coast, gaps reach about 66 ms; a finger landing again to swipe anew leaves about 100 ms.
 */
export const GESTURE_GAP_MS = 80;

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
 * direction, so input that reverses is always a new swipe, however soon it comes.
 * @spec JOURNEY-FLOW-CATCH-010
 */
export class WheelGestures {
  private lastTime = -Infinity;
  private lastDir = 0;

  /** Feed one wheel event; true when it starts a new gesture. */
  feed(dy: number, time: number): boolean {
    const dir = Math.sign(dy);
    const reversed = dir !== 0 && this.lastDir !== 0 && dir !== this.lastDir;
    const isNew = reversed || time - this.lastTime >= GESTURE_GAP_MS;
    this.lastTime = time;
    if (dir !== 0) this.lastDir = dir;
    return isNew;
  }
}

/**
 * Motion math the stops' scenes share: clamping a progress to 0..1, and the easing curves
 * their animations follow. Each takes and returns a progress from 0 to 1.
 */

/** A progress held within 0..1. */
export const clamp01 = (t: number) => Math.min(1, Math.max(0, t));

/** Slow at both ends, cubic. */
export const easeInOutCubic = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

/** Slow at both ends, gentler than the cubic. */
export const easeInOutQuad = (t: number) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);

/** Fast at first, settling at the end. */
export const easeOutCubic = (t: number) => 1 - Math.pow(1 - t, 3);

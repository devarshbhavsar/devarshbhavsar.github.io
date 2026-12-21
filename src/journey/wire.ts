// Where the wire runs between the two devices: straight down from the middle of the
// first device's bottom edge. The laptop stop measures its resting device and publishes
// the position as a page-wide CSS custom property, --wire-x; the stops after it draw
// their piece of the wire there.
// Design: docs/intent/journey/journey-design.md § Stops (the wire)

/** Publish the wire's horizontal position, in pixels from the left of the page. */
// @spec JOURNEY-EVENT-WIRE-001
export function publishWireX(x: number) {
  document.documentElement.style.setProperty('--wire-x', `${Math.round(x * 10) / 10}px`);
}

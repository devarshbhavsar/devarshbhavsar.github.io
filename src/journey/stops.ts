// The journey's stops in order, and the two gate settings.
// Design: docs/intent/journey/journey-design.md § Stops; flow-design.md § Hold points and gates

export type StopId = 'calendar' | 'laptop' | 'event' | 'chat' | 'buckets' | 'lineage' | 'machine' | 'airport' | 'contact';
export type StopKind = 'scrubbed' | 'hold';
export type GateId = 'calendar' | 'chat';
export type GateSetting = 'required' | 'scroll-past';

export interface StopDef {
  id: StopId;
  kind: StopKind;
  /** Scrubbed stops: how much scroll the stop's stretch takes, in viewport heights. */
  scrollLength?: number;
  /**
   * Full motion only: the stop's stretch begins on the previous stop's screen rather
   * than a screen below it, so the previous stop never scrolls out of view first.
   */
  startsOnPrevious?: boolean;
  /**
   * Full motion only: over its stretch the stop steers the view along the strip itself (its
   * scene's `view`), and its stage keeps edge to edge with its neighbors' stages.
   */
  steersView?: boolean;
  /** Where a glide to this stop lands, as the stop's progress (default 0, its start). */
  landing?: number;
  /**
   * The stop's finished picture as a progress value (default 1, where its scene ends):
   * what reduced motion shows.
   */
  finished?: number;
  /**
   * Where a scroll gesture is caught in full motion, as the stop's progress (default 0, its
   * start): where its scene holds still on its finished picture. Hold stops are caught at
   * their hold point.
   */
  catchAt?: number;
}

export const stops: readonly StopDef[] = [
  { id: 'calendar', kind: 'hold' },
  // @spec JOURNEY-LAPTOP-ZOOM-005
  // @spec JOURNEY-FLOW-CATCH-001
  { id: 'laptop', kind: 'scrubbed', scrollLength: 2, startsOnPrevious: true, landing: 0.6, catchAt: 0.6 },
  // @spec JOURNEY-EVENT-TRAVEL-001, JOURNEY-EVENT-MODE-001
  // Three screens long: the dot's last leg, 0.5 to 1, is the stop's last screen, where the chat
  // stop's stretch begins. It steers the view from the laptop to the chat, so the dot stays in
  // the middle of the screen. Caught and finished in the middle of the dot's pause.
  { id: 'event', kind: 'scrubbed', scrollLength: 3, startsOnPrevious: true, steersView: true, finished: 0.375, catchAt: 0.375 },
  // @spec JOURNEY-CHAT-ARRIVE-007
  // Starts on the event stop's last screen, so the view pans on along the wire into the chat.
  { id: 'chat', kind: 'hold', startsOnPrevious: true },
  // The buckets, machine and airport scenes play on their own clocks, not the scroll, so each
  // takes a single screen: the view pans in and straight on, with no stretch standing still.
  { id: 'buckets', kind: 'scrubbed', scrollLength: 1 },
  // @spec JOURNEY-LINEAGE-HAND-005
  // Its finished picture is the revealed map at its start; past it, the map hands off and zooms away.
  { id: 'lineage', kind: 'scrubbed', scrollLength: 2, finished: 0 },
  { id: 'machine', kind: 'scrubbed', scrollLength: 1 },
  { id: 'airport', kind: 'scrubbed', scrollLength: 1 },
  { id: 'contact', kind: 'hold' },
];

/**
 * Each gate's setting. `required`: the visitor must act to continue.
 * `scroll-past`: scrolling beyond the hold point takes the default choice.
 */
// @spec JOURNEY-FLOW-GATE-012, JOURNEY-FLOW-GATE-013
export const gateSettings: Record<GateId, GateSetting> = {
  calendar: 'required',
  chat: 'required',
};

/**
 * How a scroll gesture moves the visitor one stop in full motion.
 * `step`: a deliberate gesture glides to the next stop's catch point.
 * `scrub`: scrolling moves the page directly, and a gesture is caught at the next catch point.
 */
export type ScrollStyle = 'step' | 'scrub';
// @spec JOURNEY-FLOW-CATCH-011, JOURNEY-FLOW-CATCH-012
export const scrollStyle: ScrollStyle = 'step';

export const isGate = (id: StopId): id is GateId => id === 'calendar' || id === 'chat';

// The journey's stops in order, and the two gate settings.
// Design: docs/intent/journey/journey-design.md § Stops; flow-design.md § Hold points and gates

export type StopId = 'calendar' | 'laptop' | 'event' | 'chat' | 'buckets' | 'machine' | 'airport' | 'contact';
export type StopKind = 'scrubbed' | 'hold';
export type GateId = 'calendar' | 'chat';
export type GateSetting = 'required' | 'scroll-past';

export interface StopDef {
  id: StopId;
  kind: StopKind;
  /** Scrubbed stops: how much scroll the stop's stretch takes, in viewport heights. */
  scrollLength?: number;
}

export const stops: readonly StopDef[] = [
  { id: 'calendar', kind: 'hold' },
  { id: 'laptop', kind: 'scrubbed', scrollLength: 2 },
  { id: 'event', kind: 'scrubbed', scrollLength: 2 },
  { id: 'chat', kind: 'hold' },
  { id: 'buckets', kind: 'scrubbed', scrollLength: 2 },
  { id: 'machine', kind: 'scrubbed', scrollLength: 2 },
  { id: 'airport', kind: 'scrubbed', scrollLength: 2 },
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

export const isGate = (id: StopId): id is GateId => id === 'calendar' || id === 'chat';

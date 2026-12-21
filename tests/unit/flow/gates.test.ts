import { describe, it, expect } from 'vitest';
import { gateSettings } from '../../../src/journey/stops';
import { resolveScrollBeyond } from '../../../src/journey/flow/gates';

describe('gate settings', () => {
  // @spec JOURNEY-FLOW-GATE-012
  it('has exactly one setting per gate, each Required or Scroll past', () => {
    expect(Object.keys(gateSettings).sort()).toEqual(['calendar', 'chat']);
    for (const value of Object.values(gateSettings)) {
      expect(['required', 'scroll-past']).toContain(value);
    }
  });

  // @spec JOURNEY-FLOW-GATE-013
  it('ships with both gates Required', () => {
    expect(gateSettings).toEqual({ calendar: 'required', chat: 'required' });
  });
});

describe('scrolling beyond a hold point', () => {
  // @spec JOURNEY-FLOW-GATE-001
  it('blocks scrolling past an uncompleted Required gate', () => {
    expect(resolveScrollBeyond('calendar', 'required', false)).toEqual({ allow: false, complete: null, glide: false });
    expect(resolveScrollBeyond('chat', 'required', false)).toEqual({ allow: false, complete: null, glide: false });
  });

  // @spec JOURNEY-FLOW-GATE-014
  it('under Scroll past, scrolling beyond the calendar starts the journey', () => {
    expect(resolveScrollBeyond('calendar', 'scroll-past', false)).toMatchObject({ allow: true, complete: 'start-journey' });
  });

  // @spec JOURNEY-FLOW-GATE-015
  it('under Scroll past, scrolling beyond the chat continues as Guest', () => {
    expect(resolveScrollBeyond('chat', 'scroll-past', false)).toMatchObject({ allow: true, complete: 'guest' });
  });

  // @spec JOURNEY-FLOW-GATE-019
  it('completing a gate by scrolling past never starts the glide', () => {
    expect(resolveScrollBeyond('calendar', 'scroll-past', false).glide).toBe(false);
    expect(resolveScrollBeyond('chat', 'scroll-past', false).glide).toBe(false);
  });

  // @spec JOURNEY-FLOW-GATE-016
  it('allows scrolling past a completed gate in either setting, completing nothing new', () => {
    for (const setting of ['required', 'scroll-past'] as const) {
      expect(resolveScrollBeyond('calendar', setting, true)).toEqual({ allow: true, complete: null, glide: false });
      expect(resolveScrollBeyond('chat', setting, true)).toEqual({ allow: true, complete: null, glide: false });
    }
  });
});

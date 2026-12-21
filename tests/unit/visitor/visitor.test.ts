import { describe, it, expect, vi, afterEach } from 'vitest';
import { createVisitor } from '../../../src/journey/visitor/visitor';

// A fixed clock: 20 Dec 2026, 11:59 pm local time.
const lateEvening = () => new Date(2026, 11, 20, 23, 59);

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('visitor data', () => {
  // @spec JOURNEY-VISITOR-DATA-001
  it('starts every page load with no data from an earlier visit', () => {
    const first = createVisitor({ now: lateEvening });
    first.start();
    first.submitName('Sam');

    const afterReload = createVisitor({ now: lateEvening });
    expect(afterReload.read().started).toBe(false);
    expect(afterReload.read().name).toBe('Guest');
  });

  // @spec JOURNEY-VISITOR-DATA-002
  it('never stores or sends visitor data anywhere outside page memory', () => {
    const fetchSpy = vi.fn();
    const beaconSpy = vi.fn();
    const storage = () => ({ setItem: vi.fn(), getItem: vi.fn(), removeItem: vi.fn(), clear: vi.fn() });
    const local = storage();
    const session = storage();
    const cookie = { value: '' };
    vi.stubGlobal('fetch', fetchSpy);
    vi.stubGlobal('XMLHttpRequest', vi.fn());
    vi.stubGlobal('navigator', { sendBeacon: beaconSpy });
    vi.stubGlobal('localStorage', local);
    vi.stubGlobal('sessionStorage', session);
    vi.stubGlobal('document', {
      get cookie() { return cookie.value; },
      set cookie(v: string) { cookie.value = v; },
    });

    const visitor = createVisitor({ now: lateEvening });
    visitor.watch(() => {});
    visitor.start();
    visitor.submitName('Sam');
    visitor.chooseGuest();
    visitor.read();

    expect(fetchSpy).not.toHaveBeenCalled();
    expect(XMLHttpRequest).not.toHaveBeenCalled();
    expect(beaconSpy).not.toHaveBeenCalled();
    expect(local.setItem).not.toHaveBeenCalled();
    expect(session.setItem).not.toHaveBeenCalled();
    expect(cookie.value).toBe('');
  });

  // @spec JOURNEY-VISITOR-DATA-003
  it("sets the journey date to today's local date at load and keeps it past midnight", () => {
    let clock = lateEvening();
    const visitor = createVisitor({ now: () => clock });
    expect(visitor.read().journeyDate).toBe('2026-12-20');

    clock = new Date(2026, 11, 21, 0, 1);
    visitor.start();
    expect(visitor.read().journeyDate).toBe('2026-12-20');
  });

  // @spec JOURNEY-VISITOR-DATA-005
  it('marks the journey started when the visitor starts it', () => {
    const visitor = createVisitor({ now: lateEvening });
    expect(visitor.read().started).toBe(false);
    visitor.start();
    expect(visitor.read().started).toBe(true);
  });

  // @spec JOURNEY-VISITOR-DATA-004
  it('reports the name as Guest until a name is set', () => {
    const visitor = createVisitor({ now: lateEvening });
    expect(visitor.read().name).toBe('Guest');
    expect(visitor.read().maskedName).toBe('XxXxX');
  });
});

describe('name rules', () => {
  const submit = (raw: string) => {
    const visitor = createVisitor({ now: lateEvening });
    const result = visitor.submitName(raw);
    return { result, data: visitor.read() };
  };

  // @spec JOURNEY-VISITOR-NAME-001
  it('trims leading and trailing spaces', () => {
    expect(submit('   Sam  ').data.name).toBe('Sam');
  });

  // @spec JOURNEY-VISITOR-NAME-002
  it('collapses runs of inner spaces to one', () => {
    expect(submit('Mary    Ann').data.name).toBe('Mary Ann');
  });

  // @spec JOURNEY-VISITOR-NAME-003
  it('accepts letters of any language, accents, spaces, hyphens, apostrophes and periods', () => {
    for (const name of ['José', "O'Brien", 'Anne-Marie', 'J.R.', 'Zoë', 'Łukasz', '李雷', 'José'.normalize('NFD')]) {
      expect(submit(name).result, name).toEqual({ ok: true });
    }
  });

  // @spec JOURNEY-VISITOR-NAME-003
  it('rejects digits, emoji and symbols, leaving the data unchanged', () => {
    for (const name of ['Sam2', 'Sam 🙂', 'Sam!', '<b>Sam</b>', 'Sam_Lee', 'sam@x']) {
      const { result, data } = submit(name);
      expect(result, name).toEqual({ ok: false, rule: 'characters' });
      expect(data.name, name).toBe('Guest');
    }
  });

  // @spec JOURNEY-VISITOR-NAME-004
  it('accepts 24 characters and rejects 25, counting characters as the visitor sees them', () => {
    expect(submit('a'.repeat(24)).result).toEqual({ ok: true });
    expect(submit('é'.normalize('NFD').repeat(24)).result).toEqual({ ok: true });
    expect(submit(`  ${'a'.repeat(12)}     ${'b'.repeat(11)}  `).result).toEqual({ ok: true });

    const { result, data } = submit('a'.repeat(25));
    expect(result).toEqual({ ok: false, rule: 'length' });
    expect(data.name).toBe('Guest');
  });

  // @spec JOURNEY-VISITOR-NAME-005
  it('rejects an empty name, leaving the data unchanged', () => {
    for (const name of ['', '    ']) {
      const { result, data } = submit(name);
      expect(result).toEqual({ ok: false, rule: 'empty' });
      expect(data.name).toBe('Guest');
    }
  });

  // @spec JOURNEY-VISITOR-NAME-006
  it('keeps capitalization exactly as typed', () => {
    expect(submit('sam').data.name).toBe('sam');
    expect(submit('McDonald').data.name).toBe('McDonald');
    expect(submit('de la Cruz').data.name).toBe('de la Cruz');
  });

  // @spec JOURNEY-VISITOR-NAME-007
  it('sets the name to Guest when the visitor chooses Guest', () => {
    const visitor = createVisitor({ now: lateEvening });
    visitor.submitName('Sam');
    visitor.chooseGuest();
    expect(visitor.read().name).toBe('Guest');
  });

  // @spec JOURNEY-VISITOR-NAME-008
  it('reports which rule a rejected name broke', () => {
    expect(submit('Sam2').result).toEqual({ ok: false, rule: 'characters' });
    expect(submit('a'.repeat(30)).result).toEqual({ ok: false, rule: 'length' });
    expect(submit(' ').result).toEqual({ ok: false, rule: 'empty' });
  });
});

describe('masking', () => {
  const masked = (name: string) => {
    const visitor = createVisitor({ now: lateEvening });
    visitor.submitName(name);
    return visitor.read().maskedName;
  };

  // @spec JOURNEY-VISITOR-MASK-001
  it('replaces each letter with alternating X and x, starting with X', () => {
    expect(masked('Sam')).toBe('XxX');
    expect(masked('Priya')).toBe('XxXxX');
    expect(masked('José'.normalize('NFD'))).toBe('XxXx');
  });

  // @spec JOURNEY-VISITOR-MASK-002
  it('keeps spaces, hyphens, apostrophes and periods in place, continuing the alternation across them', () => {
    expect(masked('Mary Ann')).toBe('XxXx XxX');
    expect(masked('J.R.')).toBe('X.x.');
    expect(masked("O'Brien")).toBe("X'xXxXx");
    expect(masked('Anne-Marie')).toBe('XxXx-XxXxX');
  });
});

describe('the visitor interface', () => {
  // @spec JOURNEY-VISITOR-API-002
  it('provides read, start, submit a name, choose Guest, and watch', () => {
    const visitor = createVisitor({ now: lateEvening });
    for (const op of ['read', 'start', 'submitName', 'chooseGuest', 'watch'] as const) {
      expect(typeof visitor[op], op).toBe('function');
    }
    expect(Object.keys(visitor.read()).sort()).toEqual(['journeyDate', 'maskedName', 'name', 'started']);
  });

  // @spec JOURNEY-VISITOR-API-003
  it('notifies every watcher when the data changes, and stops after unwatching', () => {
    const visitor = createVisitor({ now: lateEvening });
    const a = vi.fn();
    const b = vi.fn();
    visitor.watch(a);
    const unwatchB = visitor.watch(b);

    visitor.submitName('Sam');
    expect(a).toHaveBeenLastCalledWith(expect.objectContaining({ name: 'Sam', maskedName: 'XxX' }));
    expect(b).toHaveBeenCalledTimes(1);

    unwatchB();
    visitor.chooseGuest();
    expect(a).toHaveBeenCalledTimes(2);
    expect(b).toHaveBeenCalledTimes(1);
  });

  // @spec JOURNEY-VISITOR-API-003
  it('does not notify watchers when a rejected name leaves the data unchanged', () => {
    const visitor = createVisitor({ now: lateEvening });
    const watcher = vi.fn();
    visitor.watch(watcher);
    visitor.submitName('Sam2');
    expect(watcher).not.toHaveBeenCalled();
  });
});

import { describe, it, expect } from 'vitest';
import { route, airportFor } from '../../../src/journey/stops/airport/airports';

describe('the pass route', () => {
  // @spec JOURNEY-AIRPORT-ROUTE-001
  it('flies from the airport of the city the time zone is named after', () => {
    expect(route('America/Chicago', 'SFO', 'JFK')).toEqual({ from: 'ORD', to: 'JFK' });
    expect(route('Europe/London', 'SFO', 'JFK')).toEqual({ from: 'LHR', to: 'JFK' });
    expect(route('Asia/Kolkata', 'SFO', 'JFK')).toEqual({ from: 'DEL', to: 'JFK' });
  });

  // @spec JOURNEY-AIRPORT-ROUTE-002
  it('flies from SFO when the time zone has no airport or is unknown', () => {
    expect(route('Antarctica/Troll', 'SFO', 'JFK')).toEqual({ from: 'SFO', to: 'JFK' });
    expect(route('Etc/UTC', 'SFO', 'JFK')).toEqual({ from: 'SFO', to: 'JFK' });
    expect(route(undefined, 'SFO', 'JFK')).toEqual({ from: 'SFO', to: 'JFK' });
  });

  // @spec JOURNEY-AIRPORT-ROUTE-003
  it('never flies to the airport it leaves from: a New Yorker flies to SFO', () => {
    expect(route('America/New_York', 'SFO', 'JFK')).toEqual({ from: 'JFK', to: 'SFO' });
  });

  it('every airport in the table is a three-letter code', () => {
    for (const tz of Intl.supportedValuesOf('timeZone')) {
      const a = airportFor(tz);
      if (a) expect(a, tz).toMatch(/^[A-Z]{3}$/);
    }
  });
});

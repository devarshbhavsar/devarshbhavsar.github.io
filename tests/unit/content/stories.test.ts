import { describe, it, expect } from 'vitest';
import content from '../../../src/content/stops.json' with { type: 'json' };

type Story = { summary?: string; results?: string[]; builtWith?: string[] };
const story = (id: string) => (content.stops as Record<string, { story?: Story }>)[id].story;

describe('popup stories', () => {
  // @spec CONTENT-POPUP-001
  it.each(['laptop', 'event', 'chat', 'buckets', 'lineage', 'machine'])('the %s stop has a summary, results and Built with entries', (id) => {
    const s = story(id);
    expect(s?.summary?.trim().length).toBeGreaterThan(0);
    expect(s?.results?.length).toBeGreaterThan(0);
    for (const r of s!.results!) expect(r.trim().length).toBeGreaterThan(0);
    expect(s?.builtWith?.length).toBeGreaterThan(0);
    for (const b of s!.builtWith!) expect(b.trim().length).toBeGreaterThan(0);
  });

  // @spec CONTENT-POPUP-002
  it('the airport stop has a summary', () => {
    expect(story('airport')?.summary?.trim().length).toBeGreaterThan(0);
  });
});

import { describe, it, expect } from 'vitest';
import { readdirSync, readFileSync, statSync, existsSync } from 'node:fs';
import { join } from 'node:path';

const stopsDir = join(process.cwd(), 'src/journey/stops');
const STOPS = ['calendar', 'laptop', 'event', 'chat', 'buckets', 'lineage', 'machine', 'airport', 'contact'];

function filesUnder(dir: string): string[] {
  return readdirSync(dir).flatMap((entry) => {
    const path = join(dir, entry);
    return statSync(path).isDirectory() ? filesUnder(path) : [path];
  });
}

describe('stops and the visitor interface', () => {
  // @spec JOURNEY-VISITOR-API-001
  it('every stop reaches visitor data only through visitor.ts, with no storage of its own', () => {
    expect(existsSync(stopsDir), 'src/journey/stops exists').toBe(true);
    expect(readdirSync(stopsDir).filter((e) => statSync(join(stopsDir, e)).isDirectory()).sort()).toEqual([...STOPS].sort());

    for (const file of filesUnder(stopsDir)) {
      const source = readFileSync(file, 'utf8');
      expect(source, file).not.toMatch(/visitor\/(name-rules|mask)/);
      expect(source, file).not.toMatch(/\b(localStorage|sessionStorage|document\.cookie|indexedDB)\b/);
    }
  });
});

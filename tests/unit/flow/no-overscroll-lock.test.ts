import { describe, it, expect } from 'vitest';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';

/** Every stylesheet and component under src. */
function files(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const p = join(dir, name);
    return statSync(p).isDirectory() ? files(p) : /\.(css|astro)$/.test(name) ? [p] : [];
  });
}

describe('page scrolling', () => {
  // Safari stops trackpad scrolling of the whole page when vertical overscroll is turned off,
  // which would leave the visitor unable to scroll in either direction. Browser automation cannot
  // reproduce real trackpad scrolling, so this guards the cause directly.
  // @spec JOURNEY-FLOW-GATE-016
  it('never turns off vertical overscroll', () => {
    for (const f of files('src')) {
      const css = readFileSync(f, 'utf8');
      expect(css, f).not.toMatch(/overscroll-behavior(-y)?\s*:\s*(none|contain)/);
    }
  });
});

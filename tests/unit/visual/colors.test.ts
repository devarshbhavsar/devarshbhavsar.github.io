import { describe, it, expect } from 'vitest';
import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { join, relative } from 'node:path';

const root = process.cwd();
const TOKENS = join(root, 'src/styles/tokens.css');

const ROLES: Record<string, string> = {
  background: '#FBFAF7',
  ink: '#2B2B2B',
  'ink-muted': '#5E5E5E',
  body: '#E7E4DE',
  detail: '#BFC3C6',
  shade: '#A3A8AC',
  dark: '#4A4A4A',
  screen: '#D7ECF6',
  accent: '#E5322D',
  highlight: '#1F6FEB',
  signal: '#F5C518',
  cone: '#EE7D22',
  chrome: '#EEEBE4',
  surface: '#FFFFFF',
  rule: '#E2DED6',
  teal: '#2E7D6B',
  'teal-tint': '#E4F1EC',
  violet: '#6D5BD0',
};

function filesUnder(dir: string): string[] {
  return readdirSync(dir).flatMap((e) => {
    const p = join(dir, e);
    return statSync(p).isDirectory() ? filesUnder(p) : [p];
  });
}
const sources = () => filesUnder(join(root, 'src')).filter((f) => /\.(astro|ts|css)$/.test(f));

/** Color values in styles, SVG fill/stroke attributes, and string literals. */
const COLOR_VALUE = /#[0-9a-fA-F]{3,8}\b|\b(rgba?|hsla?|oklch|lab|lch)\(/;

describe('color roles', () => {
  // @spec VISUAL-COLOR-001
  it('defines every role once, in the tokens file, with its light value', () => {
    expect(existsSync(TOKENS)).toBe(true);
    const css = readFileSync(TOKENS, 'utf8');
    for (const [role, value] of Object.entries(ROLES)) {
      const defs = css.match(new RegExp(`--${role}\\s*:\\s*([^;]+);`, 'g')) ?? [];
      expect(defs.length, `--${role} defined once`).toBe(1);
      expect(defs[0].toUpperCase(), `--${role}`).toContain(value.toUpperCase());
    }
    expect(css.match(/--backdrop\s*:/g)?.length, '--backdrop defined once').toBe(1);
  });

  // @spec VISUAL-COLOR-002
  it('writes no color value anywhere outside the tokens file', () => {
    for (const file of sources()) {
      if (file === TOKENS) continue;
      const text = readFileSync(file, 'utf8')
        // ids like aria-labelledby="#..." are not colors; only look at style-like contexts
        .split('\n')
        .filter((line) => /(fill|stroke|color|background|border|outline|shadow|style|--)/i.test(line));
      for (const line of text) {
        expect(line, relative(root, file)).not.toMatch(COLOR_VALUE);
        expect(line, relative(root, file)).not.toMatch(/:\s*(white|black)\b|=\s*"(white|black)"/i);
      }
    }
  });

  const usersOf = (role: string) =>
    sources().filter((f) => f !== TOKENS && readFileSync(f, 'utf8').includes(`var(--${role})`)).map((f) => relative(root, f));

  // @spec VISUAL-COLOR-003
  it('uses the accent red only in the calendar, event, chat and data-carrying stops', () => {
    for (const file of usersOf('accent')) {
      expect(file).toMatch(/^src\/journey\/stops\/(calendar|event|chat|buckets|lineage|machine|contact)\//);
    }
  });

  // @spec VISUAL-COLOR-004
  it('uses the highlight blue only for popup controls, the calendar’s “learn more” outline and the focus ring', () => {
    for (const file of usersOf('highlight')) {
      expect(file).toMatch(/^src\/styles\/(popup-control|focus)\.css$|^src\/journey\/stops\/calendar\//);
    }
  });

  // @spec VISUAL-COLOR-006
  it('uses violet only in the calendar app, and teal only in the calendar and chat apps', () => {
    for (const file of usersOf('violet')) expect(file, 'violet').toMatch(/^src\/journey\/stops\/calendar\//);
    for (const role of ['teal', 'teal-tint']) {
      for (const file of usersOf(role)) expect(file, role).toMatch(/^src\/journey\/stops\/(calendar|chat)\//);
    }
  });

  // @spec VISUAL-COLOR-007
  it('uses the cone orange only at the contact stop', () => {
    for (const file of usersOf('cone')) expect(file).toMatch(/^src\/journey\/stops\/contact\//);
  });

  // @spec VISUAL-COLOR-005
  it('uses the signal yellow only on the construction sign', () => {
    for (const file of usersOf('signal')) {
      expect(file).toMatch(/^src\/journey\/stops\/contact\//);
    }
  });
});

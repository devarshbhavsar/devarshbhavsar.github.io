import { readFileSync, existsSync } from 'node:fs';
import { describe, it, expect, vi, afterEach } from 'vitest';
import { parse } from 'yaml';

const WORKFLOW = '.github/workflows/deploy.yml';

type Step = { name?: string; if?: string; uses?: string; run?: string; with?: Record<string, unknown>; env?: Record<string, unknown> };
type Job = { needs?: string | string[]; steps?: Step[]; environment?: unknown };

const workflow = () => {
  expect(existsSync(WORKFLOW), `${WORKFLOW} exists`).toBe(true);
  return parse(readFileSync(WORKFLOW, 'utf8'));
};
const jobs = () => workflow().jobs as Record<string, Job>;
const allSteps = () => Object.values(jobs()).flatMap((j) => j.steps ?? []);
const indexOf = (steps: Step[], match: (s: Step) => boolean) => steps.findIndex(match);
const runs = (cmd: RegExp) => (s: Step) => typeof s.run === 'string' && cmd.test(s.run);
const uses = (action: string) => (s: Step) => typeof s.uses === 'string' && s.uses.startsWith(`${action}@`);

// The job that uploads the Pages artifact, and the job that publishes it.
const buildJob = () => Object.values(jobs()).find((j) => (j.steps ?? []).some(uses('actions/upload-pages-artifact')))!;
const deployEntry = () => Object.entries(jobs()).find(([, j]) => (j.steps ?? []).some(uses('actions/deploy-pages')))!;

describe('deploy workflow', () => {
  // @spec DEPLOY-PUB-001
  it('builds and publishes on a push to main', () => {
    const on = workflow().on;
    expect(on.push.branches).toEqual(['main']);
    expect(buildJob(), 'a job uploads a Pages artifact').toBeDefined();
    expect(deployEntry(), 'a job deploys to Pages').toBeDefined();
    const [, deploy] = deployEntry();
    const buildName = Object.entries(jobs()).find(([, j]) => (j.steps ?? []).some(uses('actions/upload-pages-artifact')))![0];
    expect([deploy.needs].flat()).toContain(buildName);
  });

  // @spec DEPLOY-PUB-002
  it('can be started by hand', () => {
    expect(Object.keys(workflow().on)).toContain('workflow_dispatch');
  });

  // @spec DEPLOY-PUB-003
  it('publishes the dist build the browser tests ran against', () => {
    const steps = buildJob().steps!;
    const build = indexOf(steps, runs(/npm run build|astro build/));
    const e2e = indexOf(steps, runs(/playwright test/));
    const upload = indexOf(steps, uses('actions/upload-pages-artifact'));
    expect(build).toBeGreaterThanOrEqual(0);
    expect(build).toBeLessThan(e2e);
    expect(e2e).toBeLessThan(upload);
    expect(steps[upload].with?.path).toBe('dist');
    expect(steps.filter(runs(/npm run build|astro build/))).toHaveLength(1);
  });

  // @spec DEPLOY-PUB-004
  it('never cancels a publish in progress', () => {
    const c = workflow().concurrency;
    expect(c.group).toBeTruthy();
    expect(c['cancel-in-progress']).toBe(false);
  });

  // @spec DEPLOY-PUB-005
  it('asks only to read the repository and write to Pages', () => {
    expect(workflow().permissions).toEqual({ contents: 'read', pages: 'write', 'id-token': 'write' });
    for (const job of Object.values(jobs())) expect(job).not.toHaveProperty('permissions');
  });

  // @spec DEPLOY-GATE-001
  it('runs the unit tests before anything is uploaded', () => {
    const steps = buildJob().steps!;
    const unit = indexOf(steps, runs(/^npm (run )?test\b|vitest run/));
    expect(unit).toBeGreaterThanOrEqual(0);
    expect(unit).toBeLessThan(indexOf(steps, uses('actions/upload-pages-artifact')));
    expect(allSteps().every((s) => !('continue-on-error' in s))).toBe(true);
  });

  // @spec DEPLOY-GATE-002
  it('runs both browser test projects before anything is uploaded', () => {
    const steps = buildJob().steps!;
    const install = steps.find(runs(/playwright install/));
    expect(install?.run).toMatch(/chromium/);
    expect(install?.run).toMatch(/webkit/);
    const e2e = steps.find(runs(/playwright test/))!;
    expect(e2e.run).not.toMatch(/--project/);
    expect(indexOf(steps, runs(/playwright test/))).toBeLessThan(indexOf(steps, uses('actions/upload-pages-artifact')));
  });
});

describe('browser test settings', () => {
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.resetModules();
  });
  const config = async (ci: boolean) => {
    vi.stubEnv('CI', ci ? 'true' : '');
    vi.resetModules();
    return (await import('../../../playwright.config')).default;
  };

  // @spec DEPLOY-GATE-003, DEPLOY-PUB-003
  it('retries twice and serves the existing build in the workflow', async () => {
    const c = await config(true);
    expect(c.retries).toBe(2);
    const server = [c.webServer].flat()[0]!;
    expect(server.command).not.toMatch(/astro build/);
    expect(server.command).toMatch(/astro preview/);
  });

  // @spec DEPLOY-GATE-005
  it('keeps the HTML report for a week when the browser tests fail', async () => {
    const c = await config(true);
    expect([c.reporter].flat(2)).toContain('html');
    const steps = buildJob().steps!;
    const keep = steps.find(uses('actions/upload-artifact'))!;
    expect(keep.if).toBe('failure()');
    expect(keep.with?.path).toBe('playwright-report');
    expect(keep.with?.['retention-days']).toBe(7);
    expect(indexOf(steps, uses('actions/upload-artifact'))).toBeGreaterThan(indexOf(steps, runs(/playwright test/)));
  });

  // @spec DEPLOY-GATE-004
  it('does not retry outside the workflow', async () => {
    const c = await config(false);
    expect(c.retries ?? 0).toBe(0);
    expect([c.webServer].flat()[0]!.command).toMatch(/astro build/);
  });
});

describe('scrollbars in the browser tests', () => {
  // @spec DEPLOY-GATE-006
  it('the desktop project shows Chromium’s page scrollbar', async () => {
    vi.resetModules();
    const c = (await import('../../../playwright.config')).default;
    const desktop = c.projects!.find((p) => p.name === 'desktop')!;
    expect(desktop.use?.launchOptions?.ignoreDefaultArgs).toContain('--hide-scrollbars');
  });
});

describe('running the tests on Linux locally', () => {
  const SCRIPT = 'scripts/test-linux.sh';
  const script = () => {
    expect(existsSync(SCRIPT), `${SCRIPT} exists`).toBe(true);
    return readFileSync(SCRIPT, 'utf8');
  };

  // @spec DEPLOY-LOCAL-001
  it('npm run test:linux runs the unit tests, the build and the browser tests in the matching Playwright image', () => {
    const pkg = JSON.parse(readFileSync('package.json', 'utf8'));
    expect(pkg.scripts['test:linux']).toBe(SCRIPT);
    const s = script();
    expect(s).toMatch(/@playwright\/test\/package\.json/);
    expect(s).toMatch(/mcr\.microsoft\.com\/playwright:v\$\{version\}-noble/);
    expect(s).toMatch(/docker run/);
    const inside = s.slice(s.indexOf('docker run'));
    const order = ['npm ci', 'npm test', 'npm run build', 'npx playwright test'].map((c) => inside.indexOf(c));
    expect(order.every((i) => i >= 0), 'every step runs').toBe(true);
    expect([...order].sort((a, b) => a - b)).toEqual(order);
    expect(inside).toMatch(/-e CI=1/);
  });

  // @spec DEPLOY-LOCAL-002
  it('passes its arguments to playwright test', () => {
    const s = script();
    expect(s).toMatch(/npx playwright test "\$@"/);
    expect(s).toMatch(/' bash "\$@"\s*$/);
  });
});

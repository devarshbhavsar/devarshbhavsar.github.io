import { defineConfig, devices } from '@playwright/test';

// Browser tests run against the production build, served by `astro preview`.
// In the deploy workflow (CI set), the workflow has already built `dist/`, which is what gets
// published, so the server only serves it; failing tests are retried there and not here.
// @spec DEPLOY-GATE-003, DEPLOY-GATE-004, DEPLOY-GATE-005
const CI = !!process.env.CI;

export default defineConfig({
  testDir: 'tests/e2e',
  timeout: 30_000,
  retries: CI ? 2 : 0,
  reporter: CI ? [['list'], ['html', { open: 'never' }]] : 'list',
  use: {
    baseURL: 'http://localhost:4322',
  },
  projects: [
    // Chromium shows its page scrollbar, as visitors' browsers do: headless Chromium hides it
    // by default, yet on Linux still keeps its room empty beside the page.
    // @spec DEPLOY-GATE-006
    { name: 'desktop', use: { ...devices['Desktop Chrome'], launchOptions: { ignoreDefaultArgs: ['--hide-scrollbars'] } } },
    // Safari's engine, for the laptop stop's scroll-driven zoom, where Safari rounds scroll positions to whole pixels.
    { name: 'safari', use: { ...devices['Desktop Safari'] }, testMatch: /laptop\/.*\.spec\.ts/, timeout: 90_000,
      // After the Chromium tests rather than alongside them: under the combined load its
      // scroll-timing tests are unreliable.
      dependencies: ['desktop'] },
  ],
  webServer: {
    command: CI ? 'npx astro preview --port 4322 --ignore-lock' : 'npx astro build && npx astro preview --port 4322 --ignore-lock',
    url: 'http://localhost:4322',
    reuseExistingServer: !CI,
    timeout: 120_000,
  },
});

import { defineConfig, devices } from '@playwright/test';

// Browser tests run against the production build, served by `astro preview`.
export default defineConfig({
  testDir: 'tests/e2e',
  timeout: 30_000,
  use: {
    baseURL: 'http://localhost:4322',
  },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'] } },
    // Safari's engine, for the laptop stop's scroll-driven zoom, where Safari rounds scroll positions to whole pixels.
    { name: 'safari', use: { ...devices['Desktop Safari'] }, testMatch: /laptop\/.*\.spec\.ts/, timeout: 90_000,
      // After the Chromium tests rather than alongside them: under the combined load its
      // scroll-timing tests are unreliable.
      dependencies: ['desktop'] },
  ],
  webServer: {
    command: 'npx astro build && npx astro preview --port 4322 --ignore-lock',
    url: 'http://localhost:4322',
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
  },
});

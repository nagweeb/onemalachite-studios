import { defineConfig, devices } from '@playwright/test';

/**
 * Tests run against the production build (npm run build first), served under the same base path as GitHub Pages.
 * On a computer they use the installed Chrome. In GitHub Actions they run in Chromium, Firefox and WebKit.
 */
const ci = !!process.env.CI;
const port = 4340;

export default defineConfig({
  testDir: 'tests',
  outputDir: 'test-results',
  fullyParallel: true,
  forbidOnly: ci,
  retries: 0,
  workers: ci ? 4 : 4,
  timeout: 45_000,
  reporter: ci ? [['list'], ['html', { open: 'never' }]] : 'list',
  use: {
    baseURL: `http://localhost:${port}/onemalachite-studios/`,
    screenshot: 'only-on-failure',
    trace: 'retain-on-failure',
  },
  webServer: {
    command: `node tests/server.mjs ${process.env.TEST_DIST ?? 'dist'} ${port}`,
    url: `http://localhost:${port}/onemalachite-studios/`,
    reuseExistingServer: !ci,
  },
  projects: ci
    ? [
        { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
        { name: 'firefox', use: { ...devices['Desktop Firefox'] } },
        { name: 'webkit', use: { ...devices['Desktop Safari'] } },
      ]
    : [{ name: 'chrome', use: { ...devices['Desktop Chrome'], channel: 'chrome', launchOptions: { args: ['--disable-gpu'] } } }],
});

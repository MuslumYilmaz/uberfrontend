import { defineConfig, devices } from '@playwright/test';

const isCI = !!process.env.CI;
const useWebServer = process.env.PLAYWRIGHT_WEB_SERVER === '1';
const ssrMode = process.env.PLAYWRIGHT_SSR === '1';
// Keep critical E2E deterministic across local and CI by defaulting to Chromium.
// Additional browser engines remain opt-in when a cross-engine contract is being verified.
const includeFirefox = process.env.PLAYWRIGHT_ENABLE_FIREFOX === '1';
const includeWebkit = process.env.PLAYWRIGHT_ENABLE_WEBKIT === '1';
const webHost = process.env.PLAYWRIGHT_HOST || '127.0.0.1';
const webPort = Number.parseInt(process.env.PLAYWRIGHT_PORT || '4200', 10);
const baseURL = process.env.PLAYWRIGHT_BASE_URL || `http://${webHost}:${webPort}`;
const reuseExistingServer = (() => {
  if (process.env.PLAYWRIGHT_REUSE_SERVER === '1') return true;
  if (process.env.PLAYWRIGHT_REUSE_SERVER === '0') return false;
  if (ssrMode) return false;
  return !isCI;
})();

export default defineConfig({
  testDir: './e2e',
  fullyParallel: true,
  forbidOnly: isCI,
  retries: isCI ? 1 : 0,
  workers: isCI ? 4 : 1,
  timeout: 60_000,
  expect: { timeout: 15_000 },
  // Local runs stay in the background: no browser window, and no report server left waiting on failure.
  // Watch a run with --headed, --debug or --ui; open the last report with `npx playwright show-report`.
  reporter: isCI
    ? [['github'], ['html', { open: 'never' }]]
    : [['list'], ['html', { open: 'never' }]],

  use: {
    baseURL,
    headless: true,
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
  },

  webServer: useWebServer
    ? {
      command: `npm run start:e2e -- --host ${webHost} --port ${webPort}`,
      url: baseURL,
      reuseExistingServer,
      timeout: 180_000,
    }
    : undefined,

  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
    ...(includeFirefox
      ? [
        {
          name: 'firefox',
          use: { ...devices['Desktop Firefox'] },
        },
      ]
      : []),
    ...(includeWebkit
      ? [
        {
          name: 'webkit',
          use: { ...devices['Desktop Safari'] },
        },
      ]
      : []),
  ],
});

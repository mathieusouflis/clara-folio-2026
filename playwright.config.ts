import { defineConfig, devices } from '@playwright/test'

/**
 * Read environment variables from file.
 * https://github.com/motdotla/dotenv
 */
import 'dotenv/config'

const useProductionServer = process.env.PLAYWRIGHT_USE_PRODUCTION === 'true'

/**
 * See https://playwright.dev/docs/test-configuration.
 */
export default defineConfig({
  testDir: './tests/e2e',
  /* Fail the build on CI if you accidentally left test.only in the source code. */
  forbidOnly: !!process.env.CI,
  /* Retry on CI only */
  retries: process.env.CI ? 2 : 0,
  /* Opt out of parallel tests on CI. */
  workers: process.env.CI ? 1 : undefined,
  /* Reporter to use. See https://playwright.dev/docs/test-reporters */
  reporter: process.env.CI ? [['list'], ['html', { open: 'never' }]] : 'html',
  /* Payload compiles routes on first hit, so a cold run needs more headroom. */
  timeout: process.env.CI ? 60_000 : 30_000,
  /* Shared settings for all the projects below. See https://playwright.dev/docs/api/class-testoptions. */
  use: {
    /* Base URL to use in actions like `await page.goto('/')`. */
    // baseURL: 'http://localhost:3000',

    /* Collect trace when retrying the failed test. See https://playwright.dev/docs/trace-viewer */
    trace: 'on-first-retry',
  },
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'], channel: 'chromium' },
    },
  ],
  webServer: {
    command: useProductionServer ? 'node tests/helpers/start-standalone.mjs' : 'pnpm dev',
    ...(useProductionServer && { env: { NODE_OPTIONS: '--no-deprecation' } }),
    reuseExistingServer: !process.env.CI && !useProductionServer,
    url: 'http://localhost:3000',
    /* A cold Payload dev boot in CI regularly exceeds the 60s default. */
    timeout: 180_000,
  },
})

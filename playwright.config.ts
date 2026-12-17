import fs from 'node:fs';
import { defineConfig } from '@playwright/test';

/**
 * LLM Cosmos e2e config. The tests run against a Vite preview build on
 * http://127.0.0.1:4173 (started automatically if it is not running yet).
 *
 * Playwright's bundled Chromium revision may be missing on a dev machine; if
 * so we fall back to a locally installed Chrome/Edge/Chromium. Set
 * PW_CHROMIUM_PATH to force a specific browser binary.
 */
const candidates = [
  process.env.PW_CHROMIUM_PATH,
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge',
  '/Applications/Chromium.app/Contents/MacOS/Chromium',
  `${process.env.HOME ?? ''}/Library/Caches/ms-playwright/chromium-1243/chrome-mac-arm64/Google Chrome for Testing.app/Contents/MacOS/Google Chrome for Testing`,
  `/usr/bin/google-chrome`,
  `/usr/bin/chromium`,
  `/usr/bin/chromium-browser`,
].filter((p): p is string => Boolean(p));

const executablePath = candidates.find((p) => {
  try {
    return fs.existsSync(p);
  } catch {
    return false;
  }
});

export default defineConfig({
  testDir: './tests',
  timeout: 45_000,
  expect: { timeout: 8_000 },
  fullyParallel: false,
  workers: 1,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 1 : 0,
  reporter: [['list']],
  use: {
    baseURL: 'http://127.0.0.1:4173',
    browserName: 'chromium',
    headless: true,
    viewport: { width: 1440, height: 900 },
    deviceScaleFactor: 1,
    launchOptions: executablePath ? { executablePath } : {},
    screenshot: 'only-on-failure',
    trace: 'retain-on-failure',
  },
  webServer: {
    command: 'bun run preview',
    url: 'http://127.0.0.1:4173',
    reuseExistingServer: true,
    timeout: 60_000,
  },
});

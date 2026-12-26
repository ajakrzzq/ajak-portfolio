import { defineConfig } from '@playwright/test';
import { existsSync } from 'node:fs';

const port = 4182;
const baseURL = 'http://127.0.0.1:' + port;
const systemChrome =
  process.env.CHROMIUM_PATH || (existsSync('/usr/bin/chromium') ? '/usr/bin/chromium' : undefined);
export default defineConfig({
  testDir: './tests',
  reporter: 'list',
  timeout: 60000,
  expect: { timeout: 7000 },
  fullyParallel: true,
  workers: 2,
  webServer: {
    command: 'python3 ../preview.py',
    env: { PORT: String(port), PREVIEW_HOST: '127.0.0.1' },
    url: baseURL,
    timeout: 25000,
  },
  use: {
    baseURL,
    browserName: 'chromium',
    launchOptions: { executablePath: systemChrome },
    viewport: { width: 1440, height: 900 },
    reducedMotion: 'reduce',
    screenshot: 'only-on-failure',
    trace: 'retain-on-failure',
  },
});

import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './frontend/src/tests/e2e',  
  timeout: 30 * 1000,                 
  expect: {
    timeout: 5000,                   
  },
  fullyParallel: true,
  retries: process.env.CI ? 2 : 0,
  reporter: [['list'], ['html', { open: 'never' }]], 
  use: {
    headless: true,                   
    viewport: { width: 1280, height: 720 },
    actionTimeout: 5000,
    ignoreHTTPSErrors: true,
    screenshot: 'only-on-failure',
    baseURL: 'http://localhost:5173', 
  },
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
    { name: 'firefox', use: { ...devices['Desktop Firefox'] } },
    { name: 'webkit', use: { ...devices['Desktop Safari'] } },
  ],
});

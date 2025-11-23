import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './tests',
  timeout: 60000,
  use: {
    baseURL: 'http://localhost:5173',
    trace: 'on-first-retry',
    // Enable Chrome DevTools Protocol for memory metrics if needed,
    // but window.performance.memory is simpler for now (requires flag in Chrome)
    launchOptions: {
      args: ['--enable-precise-memory-info']
    },
    // Screenshot comparison settings
    screenshot: 'only-on-failure',
  },
  // Configure screenshot comparison
  expect: {
    toHaveScreenshot: {
      maxDiffPixels: 5000, // Very high tolerance for animated 3D scenes with rotating planets
      threshold: 0.3, // Higher threshold for animated scenes
      animations: 'disabled', // Try to disable animations
    },
  },
  webServer: {
    command: 'npm run dev',
    url: 'http://localhost:5173',
    reuseExistingServer: !process.env.CI,
    timeout: 120000,
  },
});


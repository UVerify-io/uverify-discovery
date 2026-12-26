import { defineConfig, devices } from '@playwright/test';

const PORT = 4173;

export default defineConfig({
  testDir: 'tests',
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [['github'], ['html', { open: 'never' }]] : 'list',
  use: {
    baseURL: `http://localhost:${PORT}`,
    trace: 'retain-on-failure',
  },
  projects: [
    {
      name: 'desktop',
      use: {
        ...devices['Desktop Chrome'],
        viewport: { width: 1440, height: 900 },
      },
    },
    { name: 'mobile', use: { ...devices['Pixel 7'] } },
  ],
  // GitHub Pages serves plain files, so the tests use a plain file server too.
  // A preview server with a fallback page would hide missing routes.
  webServer: {
    command: `python3 -m http.server ${PORT} --directory dist/client`,
    port: PORT,
    reuseExistingServer: false,
    // http.server logs every request there
    stderr: 'ignore',
  },
});

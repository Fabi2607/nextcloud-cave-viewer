import { defineConfig } from '@playwright/test'

// Runs against the Nextcloud that start.sh starts.
export default defineConfig({
  testDir: 'e2e', workers: 1, timeout: 45_000, expect: { timeout: 15_000 },
  projects: [{ name: 'chromium', use: { browserName: 'chromium' } }, { name: 'firefox', use: { browserName: 'firefox' } }],
  use: { baseURL: 'http://localhost:8089', viewport: { width: 1440, height: 900 }, trace: 'retain-on-failure' },
})

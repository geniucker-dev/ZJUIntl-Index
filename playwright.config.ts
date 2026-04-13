import { defineConfig, devices } from '@playwright/test'

export default defineConfig({
  testDir: './tests',
  testMatch: '**/*.e2e.spec.ts',
  use: {
    baseURL: 'http://127.0.0.1:4317',
    trace: 'on-first-retry'
  },
  webServer: {
    command: 'bun run build && bun run preview -- --host 0.0.0.0 --port 4317 --strictPort',
    url: 'http://127.0.0.1:4317',
    reuseExistingServer: true,
    timeout: 120000
  },
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] }
    }
  ]
})

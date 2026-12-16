import { defineConfig } from '@playwright/test'
export default defineConfig({ testDir: './tests/e2e', use: { baseURL: process.env.TEST_BASE_URL || 'http://127.0.0.1:3000', launchOptions: process.env.PLAYWRIGHT_CHROMIUM_PATH ? { executablePath: process.env.PLAYWRIGHT_CHROMIUM_PATH } : {} }, retries: 0 })

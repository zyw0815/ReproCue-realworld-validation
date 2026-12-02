import { defineConfig } from '@playwright/test';

const origin = 'http://127.0.0.1:4219';
export default defineConfig({
  testDir: './reprocue-tests',
  timeout: 45_000,
  use: { baseURL: origin },
  webServer: {
    command: 'npm run start -- --host 127.0.0.1 --port 4219',
    url: origin,
    timeout: 60_000,
    env: { NG_CLI_ANALYTICS: 'false' },
  },
});

import { defineConfig } from '@playwright/test';

// Getestet wird die gebaute Datei, die auch auf GitHub Pages und im Release landet (mit CSP).
export default defineConfig({
  testDir: 'e2e',
  retries: process.env.CI ? 1 : 0,
  use: { baseURL: 'http://127.0.0.1:4173/' },
  webServer: { command: 'python -m http.server 4173 --bind 127.0.0.1', url: 'http://127.0.0.1:4173/Formelsammlung.html', reuseExistingServer: !process.env.CI },
});

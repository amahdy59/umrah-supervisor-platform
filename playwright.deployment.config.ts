import { defineConfig } from '@playwright/test';
import local from './playwright.config.js';

// These scenarios change only the isolated browser's storage. They never
// submit payments, sync workspaces or write to the production database.
export default defineConfig({
  ...local,
  webServer: undefined,
  workers: 1,
  testMatch: ['offline.spec.ts', 'header-home.spec.ts'],
  grep: /migrates legacy photos|reports unavailable photo storage|utility menu and welcome/,
  use: {
    ...local.use,
    baseURL: process.env.UMRAH_DEPLOYMENT_URL || 'https://umrah-supervisor.pages.dev',
  },
});

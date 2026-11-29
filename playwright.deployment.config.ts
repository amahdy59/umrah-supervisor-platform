import { defineConfig } from '@playwright/test';
import local from './playwright.config.js';

// These scenarios change only the isolated browser's storage. They never
// submit payments, sync workspaces or write to the production database.
export default defineConfig({
  ...local,
  webServer: undefined,
  workers: 1,
  testMatch: ['offline.spec.ts', 'header-home.spec.ts', 'motion-tables.spec.ts', 'category-navigation.spec.ts', 'landing.spec.ts'],
  grep: /migrates legacy photos|reports unavailable photo storage|utility menu and welcome|all tables and responsive|motion preferences and stable controls|print layouts|large text keeps table|guide navigation, search|legacy guide aliases|hotel route follows|Miqat route guide belongs|Abshirou.*default/,
  use: {
    ...local.use,
    baseURL: process.env.UMRAH_DEPLOYMENT_URL || 'https://umrah-supervisor.pages.dev',
  },
});

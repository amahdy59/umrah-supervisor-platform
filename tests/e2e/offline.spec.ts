import { openUtility } from './utility-menu-helper.js';
import { expect, test } from '@playwright/test';
import ExcelJS from 'exceljs';
import { readFileSync } from 'node:fs';

test('migrates legacy photos, verifies the pack and reloads both portals with offline Excel export', async ({ page, context }) => {
  test.setTimeout(60_000);
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  // Seed the previous release's storage before the new worker installs.
  await page.goto('/manifest.json');
  await page.evaluate(async () => {
    const old = await caches.open('umrah-companion-v18-previous-release');
    await old.put('/images/makkah/kaaba-door.webp', await fetch('/images/makkah/kaaba-door.webp'));
    await old.put('/', new Response('previous app shell'));
    await caches.open('unrelated-app');
  });
  await page.goto('/?tab=rituals');
  await page.evaluate(async () => { await navigator.serviceWorker.ready; });
  await expect.poll(() => page.evaluate(() => Boolean(navigator.serviceWorker.controller))).toBe(true);
  const migrated = await page.evaluate(async () => ({
    keys: await caches.keys(),
    photo: Boolean(await (await caches.open('umrah-photos-v1')).match('/images/makkah/kaaba-door.webp')),
  }));
  expect(migrated.photo).toBe(true);
  expect(migrated.keys).not.toContain('umrah-companion-v18-previous-release');
  expect(migrated.keys).toContain('unrelated-app');

  await openUtility(page, 'settings');
  await page.click('#settings-modal [data-lang-toggle]');
  await page.click('#btn-cache-offline-photos');
  await expect(page.locator('#settings-photo-status')).toContainText('Photo pack saved (23/23)', { timeout: 25_000 });
  await page.click('#settings-modal [data-close-dialog="settings-modal"]');
  expect(await page.evaluate(async () => (await (await caches.open('umrah-photos-v1')).keys()).length)).toBe(23);

  await context.setOffline(true);
  await page.reload();
  await expect(page.locator('#ritual-tab-tawaf')).toBeVisible();
  await page.click('#ritual-tab-sai');
  await expect(page.locator('#ritual-panel-sai')).toBeVisible();
  expect(await page.evaluate(async () => (await fetch('/images/madinah/quba-mosque.webp')).headers.get('content-type'))).toContain('image/');
  await page.goto('/supervisor');
  await expect(page.locator('#btn-utility-menu')).toBeVisible();
  await page.click('.top-primary-nav [data-tab-target="gameya"]');
  const downloaded = page.waitForEvent('download');
  await page.click('#btn-export-gameya-csv');
  const download = await downloaded;
  expect(download.suggestedFilename()).toMatch(/\.xlsx$/);
  const workbook = new ExcelJS.Workbook();
  await workbook.xlsx.readFile((await download.path())!);
  expect(workbook.worksheets).toHaveLength(2);
  expect(errors).toEqual([]);
});

test('reports unavailable photo storage without claiming the pack was saved', async ({ page }) => {
  await page.goto('/?tab=rituals');
  await openUtility(page, 'settings');
  await page.click('#settings-modal [data-lang-toggle]');
  await page.evaluate(() => {
    Object.defineProperty(window, 'caches', { configurable: true, value: { open: async () => { throw new Error('Storage denied'); } } });
  });
  await page.click('#btn-cache-offline-photos');
  await expect(page.locator('#settings-photo-status')).toContainText('Verified 0/23 photos');
  await expect(page.locator('#settings-photo-status')).not.toContainText('Photo pack saved');
  await expect(page.locator('#btn-cache-offline-photos')).toBeEnabled();
  await page.click('#btn-check-offline-status');
  await expect(page.locator('#settings-photo-status')).toContainText('Verified 0/23 photos');
});

test('exports a large ledger offline using compression workers under the production CSP', async ({ page, context }) => {
  test.setTimeout(60_000);
  const policy = readFileSync('public/_headers', 'utf8').match(/Content-Security-Policy: (.+)/)![1].trim();
  await context.route('**/*', async (route) => {
    if (route.request().resourceType() !== 'document') return route.continue();
    const response = await route.fetch();
    await route.fulfill({ response, headers: { ...response.headers(), 'Content-Security-Policy': policy } });
  });
  // Obtain the existing sample shape without writing to any cloud endpoint.
  await page.goto('/supervisor');
  await page.click('.top-primary-nav [data-tab-target="gameya"]');
  await page.locator('#gameya-tbody [data-open-pay]').first().click();
  await page.fill('#pay-amount', '1');
  await page.click('#btn-pay-submit');
  const root = await page.evaluate(() => JSON.parse(localStorage.getItem('umrah_supervisor_multi_v3')!));
  const group = root.groups.find((item: { id: string }) => item.id === root.activeGroupId);
  const template = group.gameya[0];
  group.gameya = Array.from({ length: 1200 }, (_, index) => ({ ...template, id: `large-${index}`, name: `Test subscriber ${index}`, payments: template.payments.map((payment: object, paymentIndex: number) => ({ ...payment, id: `large-${index}-${paymentIndex}` })) }));
  // Use a fresh context so IndexedDB cannot replace the seeded local workspace.
  const browser = context.browser()!;
  const largeContext = await browser.newContext();
  try {
    await largeContext.addInitScript((state) => localStorage.setItem('umrah_supervisor_multi_v3', JSON.stringify(state)), root);
    await largeContext.route('**/*', async (route) => {
      if (route.request().resourceType() !== 'document') return route.continue();
      const response = await route.fetch();
      await route.fulfill({ response, headers: { ...response.headers(), 'Content-Security-Policy': policy } });
    });
    const largePage = await largeContext.newPage();
    const errors: string[] = [];
    largePage.on('pageerror', (error) => errors.push(error.message));
    await largePage.goto('http://127.0.0.1:4199/supervisor');
    await largePage.evaluate(async () => { await navigator.serviceWorker.ready; });
    await expect.poll(() => largePage.evaluate(() => Boolean(navigator.serviceWorker.controller))).toBe(true);
    // The cached document now comes through the worker; no network route is needed offline.
    await largeContext.unrouteAll({ behavior: 'wait' });
    await largeContext.setOffline(true);
    await largePage.click('.top-primary-nav [data-tab-target="gameya"]');
    let workers = 0;
    largePage.on('worker', () => workers++);
    const downloaded = largePage.waitForEvent('download');
    await largePage.click('#btn-export-gameya-csv');
    const workbook = new ExcelJS.Workbook();
    await workbook.xlsx.readFile((await (await downloaded).path())!);
    expect(workbook.worksheets[0].getCell('B1204').value).toBe('Test subscriber 1199');
    expect(workbook.worksheets[0].rowCount).toBe(1205);
    expect(workers).toBeGreaterThan(0);
    expect(errors).toEqual([]);
  } finally {
    await largeContext.close();
  }
});

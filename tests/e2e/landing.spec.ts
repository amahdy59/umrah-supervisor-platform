import { expect, test } from '@playwright/test';

for (const lang of ['ar', 'en']) test(`Abshirou is the default landing page ${lang}`, async ({ page }) => {
  await page.addInitScript(lang => localStorage.setItem('umrah_ui_lang', lang), lang);
  await page.goto('/');
  await expect(page.locator('#tab-abshirou')).toBeVisible();
  await expect(page.locator('#tab-rituals')).toBeHidden();
  await expect(page.locator('.top-primary-nav [data-tab-target]').first()).toHaveAttribute('data-tab-target', 'abshirou');
  await expect(page.locator('.mobile-bottom-nav [data-tab-target]').first()).toHaveAttribute('aria-current', 'page');
  await expect(page).toHaveTitle(lang === 'ar' ? /أبشروا/ : /Abshirou/);
  await page.locator('.top-primary-nav [data-tab-target="rituals"]').click();
  await expect(page.locator('#ritual-tab-tawaf')).toBeVisible();
  await page.goBack();
  await expect(page.locator('#tab-abshirou')).toBeVisible();
  await page.reload();
  await expect(page.locator('#tab-abshirou')).toBeVisible();
  await page.goto('/?tab=fiqh&section=sources');
  await expect(page.locator('#fiqh-panel-sources')).toBeVisible();
  await page.goto('/?tab=unknown');
  await expect(page.locator('#tab-abshirou')).toBeVisible();
});

test('Abshirou default remains available offline', async ({ page, context }) => {
  await page.goto('/');
  await page.evaluate(async () => { await navigator.serviceWorker.ready; });
  await expect.poll(() => page.evaluate(() => Boolean(navigator.serviceWorker.controller))).toBe(true);
  await context.setOffline(true);
  await page.reload();
  await expect(page.locator('#tab-abshirou')).toBeVisible();
  await page.locator('.top-primary-nav [data-tab-target="rituals"]').click();
  await expect(page.locator('#ritual-tab-tawaf')).toBeVisible();
});

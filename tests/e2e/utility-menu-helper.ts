import { expect, type Page } from '@playwright/test';

export async function openUtility(page: Page, item: 'settings' | 'accessibility'): Promise<void> {
  const menu = page.locator('#utility-menu');
  if (!await menu.isVisible()) await page.click('#btn-utility-menu');
  await expect(menu).toBeVisible();
  await page.click(`#btn-open-${item}`);
}

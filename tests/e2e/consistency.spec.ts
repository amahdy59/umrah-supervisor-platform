import { openUtility } from './utility-menu-helper.js';
import { expectAlignedControlIcons } from './icon-alignment-helper.js';
import { expect, test } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

for (const lang of ['ar', 'en'] as const) for (const theme of ['light', 'dark'] as const) for (const mobile of [true, false]) {
  const variant = `${lang}-${theme}-${mobile ? 'mobile' : 'desktop'}`;
  test(`component consistency ${variant}`, async ({ page }) => {
    test.setTimeout(60_000);
    await page.setViewportSize(mobile ? { width: 390, height: 844 } : { width: 1280, height: 900 });
    await page.addInitScript(({ lang, theme }) => {
      localStorage.setItem('umrah_ui_lang', lang);
      localStorage.setItem('umrah_color_scheme', theme);
    }, { lang, theme });
    await page.goto('/?tab=rituals');
    await page.evaluate(() => document.fonts.ready);
    await expect(page.locator('#btn-open-settings .ui-icon')).toHaveCount(1);
    await expect(page.locator('#btn-open-accessibility .ui-icon')).toHaveCount(1);
    await expectAlignedControlIcons(page);
    await expect(page.locator('#ritual-workspace')).toHaveScreenshot(`ritual-${variant}.png`, { animations: 'disabled', maxDiffPixelRatio: 0.02 });
    await page.goto('/?tab=fiqh');
    await expect(page.locator('#doubt-calculator')).not.toHaveAttribute('open', '');
    expect(await page.locator('#fiqh-search-input').evaluate(el => el.getBoundingClientRect().top)).toBeLessThan(mobile ? 650 : 600);
    await expect(page.locator('#mataf-warning-banner')).toBeHidden();
    await page.goto('/?tab=rituals');
    await page.click('#btn-tawaf-doubt-jump');
    await expect(page.locator('#doubt-calculator')).toHaveAttribute('open', '');
    await expect(page.locator('#lap-doubt-1')).toBeFocused();

    await page.goto('/supervisor');
    await page.evaluate(() => document.fonts.ready);
    await expect(page.locator('.supervisor-overview')).toHaveScreenshot(`summary-${variant}.png`, { animations: 'disabled', maxDiffPixelRatio: 0.02 });
    expect(await page.locator('#sup-manifest-heading').evaluate(el => el.getBoundingClientRect().top))
      .toBeLessThan(await page.locator('#sup-board-heading').evaluate(el => el.getBoundingClientRect().top));
    if (mobile) expect(await page.locator('.supervisor-overview').evaluate(el => el.getBoundingClientRect().height)).toBeLessThan(300);
    await page.locator('#manifest-tbody .row-more-actions summary').first().click();
    await expect(page.locator('#manifest-tbody [data-edit-pilgrim]').first()).toBeVisible();
    await page.goto('/supervisor?tab=gameya');
    await expect(page.locator('#gameya-last-receipt-banner')).toBeHidden();
    await openUtility(page, 'accessibility');
    await page.locator('#accessibility-modal [data-senior-toggle]').click();
    await page.keyboard.press('Escape');
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 2)).toBe(true);
    if (mobile) {
      await page.setViewportSize({ width: 320, height: 844 });
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 2)).toBe(true);
    }
    const axe = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa']).analyze();
    expect(axe.violations).toEqual([]);
  });
}

import { expectAlignedControlIcons } from './icon-alignment-helper.js';
import { expect, test } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { openUtility } from './utility-menu-helper.js';

for (const lang of ['ar', 'en']) for (const theme of ['light', 'dark']) for (const path of ['/', '/supervisor']) {
  test(`utility menu and welcome ${lang} ${theme} ${path}`, async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.addInitScript(({ lang, theme }) => {
      localStorage.setItem('umrah_ui_lang', lang);
      localStorage.setItem('umrah_color_scheme', theme);
    }, { lang, theme });
    await page.goto(path);
    const trigger = page.locator('#btn-utility-menu');
    const menu = page.locator('#utility-menu');
    await expect(menu).toBeHidden();
    await expect(menu.locator('[role=menuitem]')).toHaveCount(3);
    await expect(trigger).toHaveAttribute('aria-expanded', 'false');
    await expect(page.locator(path === '/' ? '#btn-header-sos' : '#btn-sup-header-sos')).toBeVisible();
    await expect(page.locator('header h1')).toContainText(lang === 'ar' ? 'أبشروا مع مصطفى فليفل' : 'Abshirou with Mostafa Flefel');
    await trigger.focus();
    await page.keyboard.press('ArrowDown');
    await expect(page.locator('#btn-open-settings')).toBeFocused();
    await page.keyboard.press('ArrowDown');
    await expect(page.locator('#btn-open-accessibility')).toBeFocused();
    await page.keyboard.press('End');
    await expect(menu.locator('a')).toBeFocused();
    await page.keyboard.press('Home');
    await expect(page.locator('#btn-open-settings')).toBeFocused();
    const axe = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa']).analyze();
    expect(axe.violations).toEqual([]);
    await expectAlignedControlIcons(page);
    await page.keyboard.press('Escape');
    await expect(menu).toBeHidden();
    await expect(trigger).toBeFocused();
    await openUtility(page, 'settings');
    await expect(menu).toBeHidden();
    await expect(page.locator('#settings-modal')).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(trigger).toBeFocused();
    await openUtility(page, 'accessibility');
    await expect(page.locator('#accessibility-modal')).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(trigger).toBeFocused();
    await trigger.click();
    await page.locator('main').click({ position: { x: 8, y: 8 } });
    await expect(menu).toBeHidden();
    await trigger.click();
    await menu.locator('a').click();
    await expect(page.locator('#site-welcome')).toBeVisible();
    await expect(page.locator('#site-welcome')).toBeFocused();
    await expect(page.locator('#site-welcome')).toContainText(lang === 'ar' ? 'أنا مصطفى فليفل' : 'I’m Mostafa Flefel');
    await page.locator('#site-welcome summary').click();
    await expect(page.locator('#site-welcome')).toContainText(lang === 'ar' ? 'بدون إنترنت' : 'offline');
    await openUtility(page, 'accessibility');
    await page.locator('#accessibility-modal [data-senior-toggle]').click();
    await page.keyboard.press('Escape');
    expect(await page.locator('[data-i18n="home.intro"]').evaluate(el => parseFloat(getComputedStyle(el).fontSize))).toBeGreaterThanOrEqual(18);
    for (const width of [320, 390, 768, 1280]) {
      await page.setViewportSize({ width, height: 844 });
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 2)).toBe(true);
      await expectAlignedControlIcons(page);
    }
  });
}

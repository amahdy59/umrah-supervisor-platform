import { expect, test } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { openUtility } from './utility-menu-helper.js';
import { expectAlignedControlIcons } from './icon-alignment-helper.js';

for (const lang of ['ar', 'en']) for (const theme of ['light', 'dark']) {
  test(`guide navigation, search and shared rulings ${lang} ${theme}`, async ({ page, context }) => {
    test.setTimeout(60_000);
    const errors: string[] = [];
    page.on('pageerror', error => errors.push(error.message));
    await context.grantPermissions(['clipboard-read', 'clipboard-write']);
    await page.setViewportSize({ width: 390, height: 844 });
    await page.addInitScript(({ lang, theme }) => {
      localStorage.setItem('umrah_ui_lang', lang);
      localStorage.setItem('umrah_color_scheme', theme);
    }, { lang, theme });
    await page.goto('/?tab=haram-atlas');
    await expect(page.locator('#atlas-panel-hotel')).toBeHidden();
    await expect(page.locator('#atlas-panel-explore .category-controls')).toHaveScreenshot(`atlas-controls-${lang}-${theme}.png`, { animations: 'disabled', maxDiffPixelRatio: 0.02 });
    expect(await page.locator('#atlas-search-input').evaluate(el => el.getBoundingClientRect().top)).toBeLessThan(500);
    await page.locator('[data-atlas-filter="MAKKAH_GATE"]').click();
    await page.fill('#atlas-search-input', '٧٩');
    await expect(page.locator('#haram-atlas-cards article')).toHaveCount(1);
    await expect(page.locator('#haram-atlas-cards')).toContainText('79');
    await expect(page).toHaveURL(/filter=MAKKAH_GATE/);
    await page.locator('[data-guide-section="hotel"]').click();
    await expect(page.locator('#hotel-gate-selector')).toBeVisible();
    await expect(page.locator('#atlas-search-input')).toBeHidden();
    await expect(page.locator('#gates-wayfinder-heading')).toBeFocused();
    await page.goBack();
    await expect(page.locator('#atlas-search-input')).toHaveValue('٧٩');
    await expect(page.locator('[data-atlas-filter="MAKKAH_GATE"]')).toHaveAttribute('aria-pressed', 'true');
    await page.reload();
    await expect(page.locator('#haram-atlas-cards article')).toHaveCount(1);
    await page.locator('[data-atlas-filter="KAABA_CORE"]').click();
    await expect(page.locator('#atlas-empty-state')).toBeVisible();
    await page.locator('#atlas-empty-state [data-category-reset]').click();
    await expect(page.locator('#haram-atlas-cards article')).toHaveCount(1);
    await page.locator('#atlas-panel-explore .category-clear').click();
    await expect(page.locator('#atlas-search-input')).toHaveValue('');
    await expectAlignedControlIcons(page);
    expect((await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa']).analyze()).violations).toEqual([]);

    await page.goto('/?tab=fiqh');
    await expect(page.locator('#fiqh-panel-rulings .category-controls')).toHaveScreenshot(`fiqh-controls-${lang}-${theme}.png`, { animations: 'disabled', maxDiffPixelRatio: 0.02 });
    await page.locator('[data-guide-section="counter"]').click();
    await expect(page.locator('#lap-doubt-1')).toBeVisible();
    await expect(page.locator('#fiqh-search-input')).toBeHidden();
    await page.reload();
    await expect(page.locator('#lap-doubt-1')).toBeVisible();
    await page.locator('[data-guide-section="practice"]').click();
    await expect(page.locator('#umrah-readiness-quiz-container')).toBeVisible();
    await page.locator('[data-guide-section="sources"]').click();
    await expect(page.locator('#fiqh-panel-sources a').first()).toBeVisible();
    await page.locator('[data-guide-section="rulings"]').click();
    await page.locator('[data-fiqh-filter="TAWAF_SAI"]').click();
    await page.fill('#fiqh-search-input', 'وُضُوء');
    const topic = page.locator('#fiqh-rulings-list details.fiqh-topic').first();
    await expect(topic).toBeVisible();
    await topic.locator('summary').first().click();
    const id = await topic.getAttribute('id');
    await topic.locator('[data-copy-fiqh]').click();
    const link = await page.evaluate(() => navigator.clipboard.readText());
    expect(new URL(link).searchParams.get('item')).toBeTruthy();
    await page.goto(link);
    await expect(page.locator(`#${id}`)).toHaveAttribute('open', '');
    await expect(page.locator(`#${id} > summary`)).toBeFocused();
    await page.locator(`#${id} [data-close-fiqh]`).click();
    await expect(page.locator(`#${id}`)).not.toHaveAttribute('open', '');
    await expect(page.locator(`#${id} > summary`)).toBeFocused();
    await page.fill('#fiqh-search-input', 'zz-no-result-zz');
    await page.locator('#fiqh-rulings-list [data-category-clear]').click();
    await expect(page.locator('#fiqh-search-input')).toHaveValue('');
    for (const width of [320, 390, 768, 1280]) {
      await page.setViewportSize({ width, height: 844 });
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 2)).toBe(true);
      await expectAlignedControlIcons(page);
    }
    expect((await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa']).analyze()).violations).toEqual([]);
    await openUtility(page, 'accessibility');
    await page.locator('#accessibility-modal [data-senior-toggle]').click();
    await page.keyboard.press('Escape');
    await page.setViewportSize({ width: 320, height: 844 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 2)).toBe(true);
    await expect(page.locator('#fiqh-section-nav [aria-current]')).toContainText(lang === 'ar' ? 'المسائل' : 'Rulings');
    expect(errors).toEqual([]);
  });
}

test('legacy guide aliases and ritual calculator shortcuts open the correct section', async ({ page }) => {
  await page.goto('/?tab=women-fiqh');
  await expect(page.locator('[data-fiqh-filter="WOMEN"]')).toHaveAttribute('aria-pressed', 'true');
  await page.goto('/?tab=ziyarat');
  await expect(page.locator('#atlas-ziyarat-wrap')).toBeVisible();
  await expect(page.locator('#haram-atlas-cards')).toBeHidden();
  await page.goto('/?tab=rituals');
  await page.locator('#btn-tawaf-doubt-jump').click();
  await expect(page.locator('#lap-doubt-1')).toBeFocused();
  await expect(page.locator('[data-guide-section="counter"]')).toHaveAttribute('aria-current', 'page');
  await page.goBack();
  await expect(page.locator('#ritual-tab-tawaf')).toBeVisible();
});

test('hotel route follows the selected hotel and gives GPS loading and retry feedback', async ({ page }) => {
  await page.goto('/?tab=haram-atlas&section=hotel');
  await page.selectOption('#hotel-gate-selector', 'clock');
  await expect(page.locator('#gate-result-box')).toContainText('بوابة 1');
  await page.evaluate(() => {
    Object.defineProperty(navigator, 'geolocation', { configurable: true, value: {
      getCurrentPosition: (success: PositionCallback) => {
        (window as Window & { finishLocation?: () => void }).finishLocation = () => success({ coords: { latitude: 21.4225, longitude: 39.8262 } } as GeolocationPosition);
      },
    } });
  });
  await page.locator('#btn-find-nearest-gate').click();
  await expect(page.locator('#btn-find-nearest-gate')).toBeDisabled();
  await expect(page.locator('#btn-find-nearest-gate')).toHaveAttribute('aria-busy', 'true');
  await page.evaluate(() => (window as Window & { finishLocation?: () => void }).finishLocation!());
  await expect(page.locator('#btn-find-nearest-gate')).toBeEnabled();
  await expect(page.locator('#nearest-gate-compass-box')).toContainText('بوابة 1');
  await expect(page.locator('#nearest-gate-compass-box')).toContainText('أبراج البيت');
  await page.selectOption('#hotel-gate-selector', 'kiswah');
  await expect(page.locator('#nearest-gate-compass-box')).toBeHidden();
  await page.evaluate(() => Object.defineProperty(navigator, 'geolocation', { configurable: true, value: {
    getCurrentPosition: (_success: PositionCallback, fail: PositionErrorCallback) => fail({ code: 1 } as GeolocationPositionError),
  } }));
  await page.locator('#btn-find-nearest-gate').click();
  await expect(page.locator('#btn-find-nearest-gate')).toBeEnabled();
  await expect(page.locator('#nearest-gate-compass-box')).toContainText('تعذر');
});

test('Miqat route guide belongs to Ihram guidance with working journey shortcuts', async ({ page }) => {
  await page.goto('/?tab=haram-atlas&filter=ZIYARAT');
  await expect(page.locator('#tab-haram-atlas #miqat-routes-grid')).toHaveCount(0);
  await page.goto('/?tab=fiqh&filter=IHRAM_MIQAT');
  await expect(page.locator('#fiqh-miqat-guide')).toBeVisible();
  expect(await page.locator('#miqat-routes-grid > div').count()).toBeGreaterThan(0);
  await page.locator('[data-fiqh-filter="TAWAF_SAI"]').click();
  await expect(page.locator('#fiqh-miqat-guide')).toBeHidden();
  await page.goto('/?tab=miqat');
  await expect(page.locator('#fiqh-miqat-guide')).toBeVisible();
  await page.goto('/?tab=rituals');
  await page.locator('#learning-path-disclosure > summary').click();
  await page.locator('#learning-prepare > summary').click();
  await page.locator('[data-learning-go="miqat"]').click();
  await expect(page.locator('#fiqh-miqat-guide')).toBeVisible();
  await expect(page.locator('#miqat-guide-heading')).toBeFocused();
});

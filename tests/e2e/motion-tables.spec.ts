import { expect, test, type Locator, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { openUtility } from './utility-menu-helper.js';
import { expectAlignedControlIcons } from './icon-alignment-helper.js';

async function checkTable(page: Page, table: Locator): Promise<void> {
  await expect(table).toBeVisible();
  expect(await table.getByRole('columnheader').count()).toBeGreaterThan(0);
  // Overflow instructions are updated by ResizeObserver after layout settles.
  await expect.poll(() => table.evaluate(el => {
    const region = el.closest('.table-wrapper')!;
    const cards = getComputedStyle(el.querySelector('tbody tr')!).display === 'grid';
    const issues: string[] = [];
    if (cards) for (const row of el.querySelectorAll('tbody tr')) {
      if (row.scrollWidth > row.clientWidth + 2) issues.push('card overflow');
      for (const cell of row.querySelectorAll('td:not([colspan]):not(.table-actions-cell)')) {
        if (!cell.getAttribute('data-label')) issues.push('missing mobile label');
      }
    }
    if (region.scrollWidth > region.clientWidth + 2 && !region.getAttribute('aria-describedby')) issues.push('missing overflow instructions');
    return issues;
  })).toEqual([]);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 2)).toBe(true);
}

for (const lang of ['ar', 'en']) for (const theme of ['light', 'dark']) {
  test(`all tables and responsive schedules ${lang} ${theme}`, async ({ page }) => {
    test.setTimeout(90_000);
    const errors: string[] = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.addInitScript(({ lang, theme }) => {
      localStorage.setItem('umrah_ui_lang', lang);
      localStorage.setItem('umrah_color_scheme', theme);
    }, { lang, theme });
    for (const [tab, kind] of [['manifest', 'manifest'], ['people', 'people'], ['gameya', 'gameya'], ['logistics-health', 'luggage']]) {
      await page.goto(`/supervisor?tab=${tab}`);
      const table = page.locator(`.${kind}-table`);
      for (const width of [320, 390, 768, 1280]) {
        await page.setViewportSize({ width, height: 900 });
        await checkTable(page, table);
        if (kind === 'people' && width === 390) {
          await expect(table.locator('tbody tr').first()).toHaveScreenshot(`people-${lang}-${theme}-mobile.png`, { animations: 'disabled', maxDiffPixelRatio: 0.02 });
        }
        if (kind === 'gameya' && width === 1280) {
          const region = page.locator('.table-wrapper:has(.gameya-table)');
          await expect(region).toHaveScreenshot(`payments-${lang}-${theme}-desktop.png`, { animations: 'disabled', maxDiffPixelRatio: 0.02 });
          expect(await table.locator('thead .table-numeric').first().evaluate(el => getComputedStyle(el).textAlign)).toBe('end');
          const offsets = await table.locator('[data-view-schedule]').evaluateAll(buttons => buttons.map(button =>
            button.getBoundingClientRect().left - button.closest('td')!.getBoundingClientRect().left));
          expect(Math.max(...offsets) - Math.min(...offsets)).toBeLessThanOrEqual(1);
        }
      }
    }
    await page.goto('/supervisor?tab=gameya');
    await page.locator('[data-view-schedule]').first().click();
    for (const width of [320, 390, 600, 768, 1280]) {
      await page.setViewportSize({ width, height: 900 });
      await checkTable(page, page.locator('#schedule-modal .schedule-table'));
      expect(await page.locator('#schedule-modal').evaluate(el => el.scrollWidth <= el.clientWidth + 2)).toBe(true);
    }
    expect((await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa']).analyze()).violations).toEqual([]);
    await page.keyboard.press('Escape');
    await page.goto('/?tab=rituals');
    await page.locator('#btn-my-installments').click();
    for (const width of [320, 390, 600, 768, 1280]) {
      await page.setViewportSize({ width, height: 900 });
      await checkTable(page, page.locator('#my-installments-modal .schedule-table'));
      expect(await page.locator('#my-installments-modal').evaluate(el => el.scrollWidth <= el.clientWidth + 2)).toBe(true);
    }
    await expectAlignedControlIcons(page);
    expect((await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa']).analyze()).violations).toEqual([]);
    expect(errors).toEqual([]);
  });
}

for (const path of ['/', '/supervisor']) test(`motion preferences and stable controls ${path}`, async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto(path);
  const trigger = page.locator('#btn-utility-menu');
  const before = await trigger.boundingBox();
  await trigger.hover();
  await page.mouse.down();
  const pressed = await trigger.boundingBox();
  expect(pressed).toEqual(before);
  await page.mouse.up();
  await expect(page.locator('#utility-menu')).toBeVisible();
  await page.keyboard.press('Escape');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await trigger.click();
  const motion = async (selector: string) => page.locator(selector).evaluate(el => {
    const style = getComputedStyle(el);
    return { animation: style.animationName, duration: style.transitionDuration };
  });
  expect(await motion('#utility-menu')).toEqual({ animation: 'none', duration: '0s' });
  await page.keyboard.press('Escape');
  await openUtility(page, 'accessibility');
  expect(await motion('#accessibility-modal')).toEqual({ animation: 'none', duration: '0s' });
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.locator('#accessibility-modal [data-motion-toggle]').click();
  await expect(page.locator('body')).toHaveClass(/reduce-motion/);
  expect(await motion('#accessibility-modal')).toEqual({ animation: 'none', duration: '0s' });
  await page.keyboard.press('Escape');
  await trigger.click();
  expect(await motion('#utility-menu')).toEqual({ animation: 'none', duration: '0s' });
  await page.setViewportSize({ width: 568, height: 240 });
  const box = await page.locator('#utility-menu').boundingBox();
  expect(box!.y + box!.height).toBeLessThanOrEqual(240);
});

test('table row updates and dialog saves preserve keyboard focus', async ({ page }) => {
  await page.goto('/supervisor?tab=manifest');
  const boarding = page.locator('[data-toggle-board]').first();
  const id = await boarding.getAttribute('data-toggle-board');
  await boarding.focus();
  await page.keyboard.press('Enter');
  await expect(page.locator(`[data-toggle-board="${id}"]`)).toBeFocused();
  const row = page.locator('#manifest-tbody tr').first();
  await row.locator('summary').click();
  const edit = row.locator('[data-edit-pilgrim]');
  const editId = await edit.getAttribute('data-edit-pilgrim');
  await edit.click();
  await page.locator('#btn-save-pilgrim-submit').click();
  await expect(page.locator(`[data-edit-pilgrim="${editId}"]`)).toBeFocused();
  await page.goto('/supervisor?tab=logistics-health');
  const cycle = page.locator('[data-cycle-bag]').first();
  const bagId = await cycle.getAttribute('data-cycle-bag');
  await cycle.focus();
  await page.keyboard.press('Enter');
  await expect(page.locator(`[data-cycle-bag="${bagId}"]`)).toBeFocused();
});

test('failed copy reports failure and keeps the action focused', async ({ page }) => {
  await page.goto('/?tab=rituals');
  await page.locator('#btn-my-installments').click();
  await page.evaluate(() => {
    Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText: async () => { throw new Error('Denied'); } } });
    document.execCommand = () => false;
  });
  await page.locator('#btn-copy-my-payments').click();
  await expect(page.locator('#toast-msg')).toContainText('تعذر النسخ');
  await expect(page.locator('#btn-copy-my-payments')).toBeFocused();
});

test('print layouts keep complete tables and isolate the selected preview', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/supervisor?tab=gameya');
  await page.emulateMedia({ media: 'print' });
  await expect(page.locator('header')).toBeHidden();
  await expect(page.locator('.gameya-table')).toBeVisible();
  expect(await page.locator('.gameya-table thead').evaluate(el => getComputedStyle(el).display)).toBe('table-header-group');
  expect(await page.locator('.gameya-table tbody tr').first().evaluate(el => getComputedStyle(el).display)).toBe('table-row');
  await page.emulateMedia({ media: 'screen' });
  await page.goto('/supervisor?tab=logistics-health');
  await page.locator('#btn-open-wristband').click();
  await page.emulateMedia({ media: 'print' });
  await expect(page.locator('main')).toBeHidden();
  await expect(page.locator('#wristband-print-content')).toBeVisible();
  await expect(page.locator('#wristband-modal .btn-print-active')).toBeHidden();
});

test('large text keeps table actions readable on a narrow phone', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 844 });
  await page.goto('/supervisor');
  await openUtility(page, 'accessibility');
  await page.locator('#accessibility-modal [data-senior-toggle]').click();
  await page.keyboard.press('Escape');
  for (const [tab, kind] of [['manifest', 'manifest'], ['people', 'people'], ['gameya', 'gameya'], ['logistics-health', 'luggage']]) {
    await page.goto(`/supervisor?tab=${tab}`);
    const table = page.locator(`.${kind}-table`);
    await checkTable(page, table);
    const clipped = await table.locator('button').evaluateAll(buttons => buttons.filter(button =>
      button.getClientRects().length && button.scrollWidth > button.clientWidth + 2).map(button => button.textContent));
    expect(clipped).toEqual([]);
  }
});

import { expect, test } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { expectAlignedControlIcons } from './icon-alignment-helper.js';

for (const lang of ['ar', 'en']) {
  test(`installment payment, reversal and shared schedule ${lang}`, async ({ page, context }) => {
    const errors: string[] = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.setViewportSize({ width: 390, height: 844 });
    await context.grantPermissions(['clipboard-read', 'clipboard-write']);
    await page.addInitScript(lang => {
      localStorage.setItem('umrah_ui_lang', lang);
      if (!localStorage.getItem('umrah_supervisor_multi_v3')) localStorage.setItem('umrah_supervisor_multi_v3', JSON.stringify({
        activeGroupId: 'test-group', people: [], groups: [{
          id: 'test-group', settings: { tripTitle: 'Test trip', startDate: '2030-01-20', endDate: '2030-01-30' },
          pilgrims: [], rooms: [], luggage: [], medical: [], sosAlerts: [],
          gameya: [
            { id: 'a', name: 'Alpha', phone: '+201234567890', planType: 'DEPOSIT_PLUS_FINAL', turnMonth: 3, totalTarget: 1000, totalPaid: 200, downPayment: 200, installmentCount: 2, startDateIso: '2029-11-01', payments: [] },
            { id: 'b', name: 'Beta', phone: '+201234567891', planType: 'FULL_CASH', turnMonth: 1, totalTarget: 2000, totalPaid: 0, downPayment: 0, installmentCount: 1, startDateIso: '2029-12-01', payments: [] },
          ],
        }],
      }));
    }, lang);
    await page.goto('/supervisor?tab=gameya');
    await expect(page.locator('#gameya-tbody tr').first()).toContainText('Beta');
    await page.selectOption('#gameya-sort', 'name');
    await expect(page.locator('#gameya-tbody tr').first()).toContainText('Alpha');
    await page.fill('#gameya-search', '٢٠١٢٣٤٥٦٧٨٩٠');
    await expect(page.locator('#gameya-tbody tr')).toHaveCount(1);
    await page.fill('#gameya-search', 'missing');
    await page.locator('#btn-clear-gameya-filters').click();
    await expect(page.locator('#gameya-tbody tr')).toHaveCount(2);
    await page.locator('[data-view-schedule="a"]').click();
    await page.locator('[data-pay-installment]').click();
    await expect(page.locator('#schedule-modal')).toBeHidden();
    await expect(page.locator('#pay-amount')).toHaveValue('800');
    await page.fill('#pay-amount', '800.01');
    await page.locator('#btn-pay-submit').click();
    await expect(page.locator('#payment-modal')).toBeVisible();
    await expect(page.locator('#pay-amount')).toHaveAttribute('aria-invalid', 'true');
    await page.fill('#pay-amount', '0.15');
    await page.locator('#btn-pay-submit').click();
    await expect(page.locator('#payment-modal')).toBeHidden();
    const paid = () => page.evaluate(() => {
      const root = JSON.parse(localStorage.getItem('umrah_supervisor_multi_v3')!);
      return root.groups.find((g: { id: string }) => g.id === 'test-group').gameya.find((m: { id: string }) => m.id === 'a').totalPaid;
    });
    expect(await paid()).toBe(200.15);
    await page.reload();
    await page.locator('[data-view-schedule="a"]').click();
    await expect(page.locator('[data-pay-installment]')).toHaveAttribute('data-pay-installment', '799.85');
    await page.locator('[data-void-payment]').click();
    await page.locator('[data-void-payment]').click();
    expect(await paid()).toBe(200);
    await page.keyboard.press('Escape');
    const row = page.locator('#gameya-tbody tr').filter({ hasText: 'Alpha' });
    await row.locator('summary').click();
    await page.locator('[data-copy-installment-link="a"]').click();
    const link = await page.evaluate(() => navigator.clipboard.readText());
    const params = new URLSearchParams(new URL(link).hash.slice(1));
    expect(params.get('payDeparture')).toBe('2030-01-20');
    expect(params.get('payTurn')).toBe('3');
    await page.goto(link);
    await page.locator('#btn-my-installments').click();
    await expect(page.locator('#my-installments-body')).toContainText('Alpha');
    await expect(page.locator('#my-installments-body')).toContainText(lang === 'ar' ? 'لا يتحدث تلقائياً' : 'not a live balance');
    const finalDate = new Date('2030-01-06').toLocaleDateString(lang === 'ar' ? 'ar-EG' : 'en-US');
    await expect(page.locator('#my-installments-body tbody tr').last()).toContainText(finalDate);
    await page.locator('[data-my-filter="unpaid"]').click();
    await expect(page.locator('#my-installments-body tbody tr:visible')).toHaveCount(1);
    await page.locator('#btn-copy-my-payments').click();
    expect(await page.evaluate(() => navigator.clipboard.readText())).toContain('800');
    await expectAlignedControlIcons(page);
    expect(await page.locator('#my-installments-modal').evaluate(el => el.scrollWidth <= el.clientWidth + 2)).toBe(true);
    expect((await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa']).analyze()).violations).toEqual([]);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 2)).toBe(true);
    expect(errors).toEqual([]);
  });
}

test('intro preference persists and About opens it again', async ({ page }) => {
  await page.goto('/?tab=rituals');
  await page.locator('#btn-toggle-welcome').click();
  await expect(page.locator('#welcome-body')).toBeHidden();
  await page.reload();
  await expect(page.locator('#welcome-body')).toBeHidden();
  await page.locator('#btn-utility-menu').click();
  await page.locator('#utility-menu a').click();
  await expect(page.locator('#welcome-body')).toBeVisible();
  await expect(page.locator('#header-trip-subtitle')).toHaveCount(0);
});

test('invalid saved installments show a labelled example without payment instructions', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('umrah_pilgrim_installment_v1', JSON.stringify({
    memberName: 'Invalid plan', totalTarget: -1, startDateIso: '2026-02-30',
  })));
  await page.goto('/?tab=rituals');
  await page.locator('#btn-my-installments').click();
  await expect(page.locator('#my-installments-body')).toContainText('خطة توضيحية');
  await expect(page.locator('#my-installments-body a[href*="wa.me"]')).toHaveCount(0);
  await expect(page.locator('#my-installments-body')).not.toContainText('قنوات السداد الرسمية');
});

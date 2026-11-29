import { expect, type Page } from '@playwright/test';

/** Measure rendered boxes; a visually shifted icon must fail even if Axe passes. */
export async function expectAlignedControlIcons(page: Page): Promise<void> {
  const errors = await page.locator('.badge .ui-icon, .btn .ui-icon, .mode-btn .ui-icon, .header-chip-btn .ui-icon, #utility-menu .ui-icon').evaluateAll(icons => icons.flatMap(icon => {
    const box = icon.getBoundingClientRect();
    if (!box.width || !box.height) return [];
    const control = icon.closest('.badge') || icon.closest('button, a');
    if (!control) return [];
    const button = control.getBoundingClientRect();
    const verticalOffset = Math.abs((box.top + box.bottom - button.top - button.bottom) / 2);
    const horizontalOffset = !control.textContent?.trim()
      ? Math.abs((box.left + box.right - button.left - button.right) / 2) : 0;
    return verticalOffset > 1 || horizontalOffset > 1 || box.left < button.left || box.right > button.right || box.top < button.top || box.bottom > button.bottom
      ? [{ control: control.id || control.textContent, verticalOffset, horizontalOffset }] : [];
  }));
  expect(errors).toEqual([]);
}

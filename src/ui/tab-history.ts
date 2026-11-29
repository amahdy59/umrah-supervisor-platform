import { getCurrentLanguage } from './i18n.js';

const portalTitle = document.title;

export function updateTabHistory(tab: string, push: boolean): void {
  const url = new URL(window.location.href);
  if (url.searchParams.get('tab') !== tab) {
    url.searchParams.set('tab', tab);
    for (const key of ['section', 'filter', 'q', 'item']) url.searchParams.delete(key);
    if (push) history.pushState(null, '', url);
    else history.replaceState(null, '', url);
  }
  const label = document.querySelector<HTMLElement>(`[data-tab-target="${tab}"]`)?.textContent?.trim();
  document.title = label ? `${label} | ${getCurrentLanguage() === 'en' ? 'Abshirou with Mostafa Flefel' : 'أبشروا مع مصطفى فليفل'}` : portalTitle;
}

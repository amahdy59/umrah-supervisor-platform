export const CATEGORY_SECTIONS = {
  'haram-atlas': ['explore', 'hotel'],
  fiqh: ['rulings', 'counter', 'etiquette', 'practice', 'sources'],
} as const;
export const CATEGORY_FILTERS = {
  'haram-atlas': ['ALL', 'KAABA_CORE', 'MAKKAH_GATE', 'MADINAH_ALL', 'ZIYARAT', 'SERVICES'],
  fiqh: ['ALL', 'IHRAM_MIQAT', 'TAWAF_SAI', 'WOMEN'],
} as const;
export type GuideCategory = keyof typeof CATEGORY_SECTIONS;
export interface CategoryState { section: string; filter: string; query: string; item?: string; }

export function readCategoryState(url: URL, category: GuideCategory, defaultFilter = 'ALL'): CategoryState {
  const sections: readonly string[] = CATEGORY_SECTIONS[category];
  const filters: readonly string[] = CATEGORY_FILTERS[category];
  const section = url.searchParams.get('section') || '';
  const filter = url.searchParams.get('filter') || '';
  return {
    section: sections.includes(section) ? section : sections[0],
    filter: filters.includes(filter) ? filter : filters.includes(defaultFilter) ? defaultFilter : 'ALL',
    query: (url.searchParams.get('q') || '').slice(0, 200),
    ...(category === 'fiqh' && /^[a-zA-Z0-9_-]{1,120}$/.test(url.searchParams.get('item') || '')
      ? { item: url.searchParams.get('item')! } : {}),
  };
}

export function categoryUrl(url: URL, category: GuideCategory, state: CategoryState): URL {
  const next = new URL(url);
  next.searchParams.set('tab', category);
  for (const key of ['section', 'filter', 'q', 'item']) next.searchParams.delete(key);
  if (state.section !== CATEGORY_SECTIONS[category][0]) next.searchParams.set('section', state.section);
  if (state.filter !== 'ALL') next.searchParams.set('filter', state.filter);
  if (state.query.trim()) next.searchParams.set('q', state.query.trim().slice(0, 200));
  if (state.item && category === 'fiqh') next.searchParams.set('item', state.item);
  return next;
}

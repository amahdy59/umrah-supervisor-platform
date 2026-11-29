import { describe, expect, it } from 'vitest';
import { categoryUrl, readCategoryState } from '../../src/ui/pilgrim/category-state.js';

describe('Category navigation state', () => {
  it('round-trips a shared question without carrying unrelated filters', () => {
    const source = new URL('https://example.test/?tab=haram-atlas&section=hotel&q=79&filter=MAKKAH_GATE');
    const state = { section: 'rulings', filter: 'ALL', query: '', item: 'women-menstruation-ihram' };
    const url = categoryUrl(source, 'fiqh', state);
    expect(readCategoryState(url, 'fiqh')).toEqual(state);
    expect(url.searchParams.has('q')).toBe(false);
    expect(url.searchParams.has('filter')).toBe(false);
    expect(url.searchParams.has('section')).toBe(false);
  });
  it('validates unknown sections, filters, and question identifiers', () => {
    const url = new URL('https://example.test/?section=unknown&filter=wrong&item=%22%3E');
    expect(readCategoryState(url, 'fiqh')).toEqual({ section: 'rulings', filter: 'ALL', query: '' });
    expect(readCategoryState(url, 'haram-atlas', 'MADINAH_ALL').filter).toBe('MADINAH_ALL');
  });
  it('keeps search text bounded and preserves unrelated URL state', () => {
    const url = categoryUrl(new URL('https://example.test/?tab=rituals&custom=keep'), 'haram-atlas', {
      section: 'hotel', filter: 'MAKKAH_GATE', query: 'ا'.repeat(250),
    });
    expect(readCategoryState(url, 'haram-atlas').query).toHaveLength(200);
    expect(url.searchParams.get('custom')).toBe('keep');
  });
});

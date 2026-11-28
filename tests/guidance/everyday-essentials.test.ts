import { describe, expect, it } from 'vitest';
import { BUDGET_EXAMPLES, ESSENTIALS_CARDS, ESSENTIALS_SOURCES, findEssentialsCards, findEssentialsExtras, quoteIsCurrent, VISITOR_PLANS } from '../../src/guidance/everyday-essentials.js';
import { REF_CATALOG } from '../../src/guidance/references.js';
import { renderReferencePillsHtml } from '../../src/ui/references-ui.js';

describe('Practical guide discovery and dated evidence', () => {
  it('keeps topic browsing focused but searches across topics in either UI language', () => {
    expect(findEssentialsCards('connect', '').every((card) => card.topic === 'connect')).toBe(true);
    expect(findEssentialsCards('connect', 'محوّل').map((card) => card.id)).toContain('charging');
    expect(findEssentialsCards('help', 'key card').map((card) => card.id)).toContain('room-power');
    expect(findEssentialsCards('hotel', 'nonexistent-visitor-question')).toEqual([]);
  });

  it('finds comparisons, prices, multilingual phrases and phone numbers outside their topic', () => {
    expect(findEssentialsExtras('hotel', 'Mobily').plans).toBe(true);
    expect(findEssentialsExtras('connect', 'حليب').shopping).toBe(true);
    expect(findEssentialsExtras('help', 'شاي بدون سكر').phrases).toBe(true);
    expect(findEssentialsExtras('phrases', '997').help).toBe(true);
    expect(Object.values(findEssentialsExtras('connect', 'zz-no-match')).some(Boolean)).toBe(false);
  });

  it('removes expired quotes at midnight in Saudi Arabia rather than midnight UTC', () => {
    expect(quoteIsCurrent('2026-12-27', new Date('2026-12-27T20:59:59Z'))).toBe(true);
    expect(quoteIsCurrent('2026-12-27', new Date('2026-12-27T21:00:00Z'))).toBe(false);
    expect(quoteIsCurrent('2026-12-27', new Date('2027-01-01T00:00:00Z'))).toBe(false);
  });

  it('keeps numerical operator quotes tied to primary evidence and estimates distinct from retail prices', () => {
    for (const plan of VISITOR_PLANS.filter((plan) => plan.priceSar !== undefined)) {
      expect(ESSENTIALS_SOURCES[plan.source].kind).toBe('official');
      expect(plan.generalGb).toBeGreaterThan(0);
      expect(plan.validUntil).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    }
    for (const item of BUDGET_EXAMPLES) {
      expect(ESSENTIALS_SOURCES[item.source].kind).toBe(item.type === 'retail' ? 'retailer' : 'visitor');
    }
    expect(new Set(ESSENTIALS_CARDS.map((card) => card.id)).size).toBe(ESSENTIALS_CARDS.length);
    for (const card of ESSENTIALS_CARDS) expect(card.sources.length).toBeGreaterThan(0);
  });

  it('links opposing wudu views to their actual rulings and labels related reading separately', () => {
    const html = renderReferencePillsHtml([REF_CATALOG.DARIFTA_WUDU_TAWAF, REF_CATALOG.IBNBAZ_WUDU_TAWAF], true);
    expect(html).toContain('/20567/');
    expect(html).toContain('/audios/3337/');
    const compilation = renderReferencePillsHtml([REF_CATALOG.UTAYR_DALIL_MUTAMIR], true);
    expect(compilation).toContain('not the cited compilation');
    expect(compilation).not.toContain('Verify source');
    for (const source of Object.values(ESSENTIALS_SOURCES)) expect(new URL(source.url).protocol).toBe('https:');
  });
});

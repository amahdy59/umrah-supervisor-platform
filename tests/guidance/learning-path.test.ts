import { describe, expect, it } from 'vitest';
import { LEARNING_DESTINATIONS, LEARNING_STAGES } from '../../src/guidance/learning-path.js';
import { WomenFiqhCatalog } from '../../src/guidance/women-fiqh.js';
import { FiqhAssistant } from '../../src/guidance/whatsapp-and-fiqh.js';
import { readFileSync } from 'node:fs';

describe('Learning path destinations and source coverage', () => {
  it('routes every learning action to an existing section or practical topic', () => {
    const html = readFileSync('index.html', 'utf8');
    expect(LEARNING_STAGES.map((stage) => stage.id)).toEqual(['prepare', 'arrive', 'perform', 'daily']);
    for (const stage of LEARNING_STAGES) {
      expect(stage.check.ar).toBeTruthy();
      expect(stage.check.en).toBeTruthy();
      for (const action of stage.actions) {
        const route = LEARNING_DESTINATIONS[action.destination];
        expect(html).toContain(`id="tab-${route.tab}"`);
        if ('selector' in route) expect(html).toContain(`id="${route.selector.slice(1)}"`);
        else expect(['connect', 'hotel', 'shopping', 'phrases', 'help']).toContain(route.topic);
      }
    }
  });

  it('gives every women’s guidance entry and situational ruling direct further reading', () => {
    const items = [...new WomenFiqhCatalog().getAllItems(), ...new FiqhAssistant().getAllRulings()];
    for (const item of items) {
      expect(item.references.some((reference) => reference.url && new URL(reference.url).pathname !== '/')).toBe(true);
      expect(item.references.every((reference) => reference.id !== 'dalil-mutamir')).toBe(true);
    }
  });

  it('assigns review responsibility and records human sign-off separately from automated checks', () => {
    const register = JSON.parse(readFileSync('content/review-register.json', 'utf8'));
    expect(register.policy.beforeEveryDeparture).toBe(true);
    expect(register.reviews.every((review: { owner: string; dueOn: string }) => review.owner && review.dueOn)).toBe(true);
    expect(register.humanReview.scholarlyApproval).toContain('Pending');
    expect(register.humanReview.pilgrimUsabilityTesting).toContain('Pending');
  });
});

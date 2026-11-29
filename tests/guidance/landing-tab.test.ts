import { expect, it } from 'vitest';
import { initialPilgrimTab } from '../../src/ui/pilgrim/landing-tab.js';

it('lands on Abshirou while preserving explicit destinations and personal links', () => {
  expect(initialPilgrimTab(new URLSearchParams())).toBe('abshirou');
  expect(initialPilgrimTab(new URLSearchParams('tab=haram-atlas'))).toBe('haram-atlas');
  for (const query of ['passport=A123456', 'token=example', 'payPlan=FULL_CASH']) {
    expect(initialPilgrimTab(new URLSearchParams(query))).toBe('rituals');
  }
  expect(initialPilgrimTab(new URLSearchParams(), '#site-welcome')).toBe('rituals');
});

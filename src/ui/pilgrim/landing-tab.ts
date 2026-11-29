export const DEFAULT_PILGRIM_TAB = 'abshirou';

/** Explicit destinations and personal-card links keep their original purpose. */
export function initialPilgrimTab(params: URLSearchParams, hash = ''): string {
  return params.get('tab') || (
    ['passport', 'token', 'payPlan'].some(key => params.has(key)) || hash === '#site-welcome'
      ? 'rituals' : DEFAULT_PILGRIM_TAB
  );
}

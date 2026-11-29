import { MIQAT_ROUTE_GUIDES } from '../../guidance/official-resources.js';
import { matchesAtlasSearch } from '../../guidance/atlas-search.js';
import { escapeHtml } from '../shared.js';
import { getCurrentLanguage } from '../i18n.js';
import { renderReferencePillsHtml } from '../references-ui.js';
import { MIQAT_ROUTES_EN } from '../guidance-en.js';

export function renderMiqatRoutes(searchQuery = ''): number {
  const isEn = getCurrentLanguage() === 'en';
  const miqatContainer = document.getElementById('miqat-routes-grid');
  if (miqatContainer) {
    miqatContainer.innerHTML = MIQAT_ROUTE_GUIDES
      .filter((route) => matchesAtlasSearch(searchQuery, route, MIQAT_ROUTES_EN[route.id])).map((m) => {
      const en = MIQAT_ROUTES_EN[m.id];
      return `
      <div class="info-box-neutral">
        <div style="font-weight:800;color:var(--primary-ink);margin-bottom:0.25rem;">${escapeHtml(isEn && en ? en.routeEn : m.routeAr)}</div>
        <div style="font-size:0.86rem;font-weight:700;color:var(--gold-dark);margin-bottom:0.3rem;">${isEn ? 'Miqat:' : 'الميقات:'} ${escapeHtml(isEn && en ? en.miqatEn : m.miqatNameAr)}</div>
        <p style="font-size:0.86rem;line-height:1.65;">${escapeHtml(isEn && en ? en.timingEn : m.timingGuidanceAr)}</p>
        ${renderReferencePillsHtml(m.references, isEn)}
      </div>
    `;
    }).join('');
  }

  return miqatContainer?.children.length || 0;
}

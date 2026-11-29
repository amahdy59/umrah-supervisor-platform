import { ICON_PATHS } from './icon-paths.js';
import { ACCESS_ICON } from './access-icon.js';

const symbols: Record<string, string> = {
  '⚙': 'settings-01', '♿': 'access', '🆘': 'alert-triangle', '⚠': 'alert-triangle',
  '💬': 'message-circle-01', '📲': 'message-circle-01', '👥': 'users-01', '🧕': 'users-01',
  '💰': 'wallet-02', '💳': 'credit-card-01', '📖': 'book-open-01', '📚': 'book-open-01',
  '🧳': 'luggage-01', '🚌': 'bus', '🗺': 'map-01', '🧭': 'compass', '⛩': 'map-01',
  '🚪': 'log-out-01', '🏨': 'building-02', '📍': 'marker-pin-01', '✅': 'check-circle',
  '➕': 'plus', '✏': 'edit-01', '🗑': 'trash-01', '📥': 'download-01', '📊': 'download-01',
  '🖨': 'printer', '🔍': 'search-lg', '🔒': 'lock-01', '🌐': 'globe-01', '🌙': 'moon-01',
  '☀': 'sun', '📞': 'phone', '⚖': 'help-circle', '🔄': 'refresh-cw-01', '📋': 'copy-01',
  '📜': 'file-06', '📅': 'calendar', '⏳': 'clock', '🔗': 'qr-code-01', '🤲': 'activity-heart',
  '✈': 'route', '🕌': 'building-02', '🌴': 'map-01', '🎁': 'file-06', '📱': 'phone', '🔊': 'activity-heart', '📦': 'luggage-01', '🚕': 'route', '✨': 'grid-01', '🗂': 'users-01', '🛟': 'help-circle', '↩': 'refresh-cw-01',
};
const pattern = new RegExp(`(${Object.keys(symbols).join('|')})[\uFE0F\uFE0E]?`, 'gu');
const targets = 'button, .utility-menu a, a.btn, a.header-chip-btn, h1, h2, h3, summary, .badge, .logo-icon, .prayer-city-btn';

/** Icons are decorative; visible text and existing accessible names remain intact. */
export function enhanceIcons(root: ParentNode = document): void {
  const nodes = Array.from(root.querySelectorAll<HTMLElement>(targets));
  if (root instanceof HTMLElement && root.matches(targets)) nodes.unshift(root);
  for (const element of nodes) {
    const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);
    const texts: Text[] = [];
    while (walker.nextNode()) {
      const node = walker.currentNode as Text;
      if (!node.parentElement?.closest('svg, textarea, input, option') && pattern.test(node.data)) texts.push(node);
      pattern.lastIndex = 0;
    }
    const seen = new Set<string>(Array.from(element.querySelectorAll<SVGElement>('.ui-icon')).map(icon => icon.dataset.icon!));
    for (const node of texts) {
      const fragment = document.createDocumentFragment();
      let offset = 0;
      for (const match of node.data.matchAll(pattern)) {
        fragment.append(node.data.slice(offset, match.index));
        const name = symbols[match[1]];
        if (!seen.has(name)) {
          const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
          svg.setAttribute('viewBox', '0 0 24 24');
          svg.setAttribute('fill', 'none');
          svg.setAttribute('stroke', 'currentColor');
          svg.setAttribute('stroke-width', '2');
          svg.setAttribute('stroke-linecap', 'round');
          svg.setAttribute('stroke-linejoin', 'round');
          svg.setAttribute('aria-hidden', 'true');
          svg.setAttribute('focusable', 'false');
          svg.classList.add('ui-icon');
          svg.dataset.icon = name;
          svg.innerHTML = name === 'access' ? ACCESS_ICON : ICON_PATHS[name];
          fragment.append(svg);
          seen.add(name);
        }
        offset = match.index! + match[0].length;
      }
      fragment.append(node.data.slice(offset));
      node.replaceWith(fragment);
    }
  }
}

let installed = false;
export function initIcons(): void {
  if (installed) return;
  installed = true;
  enhanceIcons();
  const observer = new MutationObserver(records => {
    observer.disconnect();
    for (const record of records) {
      if (record.type === 'characterData') {
        const target = record.target.parentElement?.closest<HTMLElement>(targets);
        if (target) enhanceIcons(target);
      } else for (const node of record.addedNodes) {
        if (node instanceof HTMLElement && !node.closest('svg')) enhanceIcons(node);
        else if (node instanceof Text) {
          const target = node.parentElement?.closest<HTMLElement>(targets);
          if (target) enhanceIcons(target);
        }
      }
    }
    observe();
  });
  const observe = () => observer.observe(document.body, { childList: true, subtree: true, characterData: true });
  observe();
}

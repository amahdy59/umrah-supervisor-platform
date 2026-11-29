import { getCurrentLanguage } from './i18n.js';

let installed = false;

/** Keep overflow instructions accurate for hidden tabs, resized tables and dialogs. */
export function initTableRegions(): void {
  if (installed) return;
  installed = true;
  const registered = new WeakSet<HTMLElement>();
  const refreshers = new Map<HTMLElement, () => void>();
  let sequence = 0;
  const register = (region: HTMLElement) => {
    if (registered.has(region)) return;
    const table = region.querySelector('table');
    if (!table) return;
    registered.add(region);
    const note = document.createElement('p');
    note.className = 'table-scroll-hint';
    note.id = `table-scroll-hint-${++sequence}`;
    note.hidden = true;
    region.before(note);
    const description = region.getAttribute('aria-describedby');
    const update = () => {
      if (!region.isConnected) {
        observer.disconnect(); note.remove(); refreshers.delete(region);
        return;
      }
      const overflow = region.clientWidth > 0 && region.scrollWidth > region.clientWidth + 2;
      if (note.hidden === overflow) note.hidden = !overflow;
      const instruction = getCurrentLanguage() === 'en'
        ? 'Scroll horizontally for more columns. Use arrow keys when the table is focused.'
        : 'اسحب أفقياً لعرض باقي الأعمدة، أو استخدم الأسهم بعد التركيز على الجدول.';
      if (note.textContent !== instruction) note.textContent = instruction;
      const nextDescription = overflow ? [description, note.id].filter(Boolean).join(' ') : description;
      if (region.getAttribute('aria-describedby') !== nextDescription) {
        if (nextDescription) region.setAttribute('aria-describedby', nextDescription);
        else region.removeAttribute('aria-describedby');
      }
    };
    const observer = new ResizeObserver(update);
    observer.observe(region);
    observer.observe(table);
    refreshers.set(region, update);
    update();
  };
  const scan = (root: ParentNode) => {
    if (root instanceof HTMLElement && root.matches('.table-wrapper')) register(root);
    root.querySelectorAll<HTMLElement>('.table-wrapper').forEach(register);
  };
  scan(document);
  new MutationObserver(records => {
    for (const record of records) for (const node of record.addedNodes) {
      if (node instanceof HTMLElement) {
        scan(node);
        const region = node.closest<HTMLElement>('.table-wrapper');
        if (region) register(region);
      }
    }
    // Size observers handle table layout changes. Unrelated countdowns, icons
    // and toast updates must not trigger synchronous table layout reads.
    for (const [region, update] of refreshers) if (!region.isConnected) update();
  }).observe(document.body, { childList: true, subtree: true });
  new MutationObserver(() => refreshers.forEach(update => update()))
    .observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
}

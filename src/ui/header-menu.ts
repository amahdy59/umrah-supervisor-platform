/** One utility menu; emergency actions remain directly available in the header. */
export function initHeaderMenu(): void {
  const trigger = document.getElementById('btn-utility-menu') as HTMLButtonElement | null;
  const menu = document.getElementById('utility-menu');
  if (!trigger || !menu) return;
  const items = () => Array.from(menu.querySelectorAll<HTMLElement>('[role="menuitem"]'));
  const place = () => {
    const rect = trigger.getBoundingClientRect();
    const width = Math.min(288, window.innerWidth - 24);
    const left = document.documentElement.dir === 'rtl' ? rect.left : rect.right - width;
    menu.style.width = `${width}px`;
    menu.style.left = `${Math.max(12, Math.min(left, window.innerWidth - width - 12))}px`;
    const below = window.innerHeight - rect.bottom - 20;
    menu.style.top = `${below >= 96 ? rect.bottom + 8 : 12}px`;
    menu.style.maxHeight = `${Math.max(44, below >= 96 ? below : window.innerHeight - 24)}px`;
  };
  trigger.addEventListener('click', place);
  trigger.addEventListener('keydown', event => {
    if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return;
    event.preventDefault();
    place();
    if (!menu.matches(':popover-open')) menu.showPopover();
    items()[event.key === 'ArrowUp' ? items().length - 1 : 0]?.focus();
  });
  menu.addEventListener('toggle', () => {
    const open = menu.matches(':popover-open');
    trigger.setAttribute('aria-expanded', String(open));
    if (open && document.activeElement === trigger) items()[0]?.focus();
  });
  menu.addEventListener('keydown', event => {
    const entries = items();
    const index = entries.indexOf(document.activeElement as HTMLElement);
    let next = index;
    if (event.key === 'ArrowDown') next = (index + 1) % entries.length;
    else if (event.key === 'ArrowUp') next = (index - 1 + entries.length) % entries.length;
    else if (event.key === 'Home') next = 0;
    else if (event.key === 'End') next = entries.length - 1;
    else if (event.key === 'Escape') {
      event.preventDefault();
      menu.hidePopover();
      trigger.focus();
      return;
    } else if (event.key === 'Tab') {
      menu.hidePopover();
      trigger.focus();
      return;
    } else return;
    event.preventDefault();
    entries[next]?.focus();
  });
  // Focus the always-visible trigger before existing dialog handlers run, so
  // closing a dialog returns to a visible control rather than a hidden item.
  menu.addEventListener('click', event => {
    if (!(event.target as Element).closest('[role="menuitem"]')) return;
    menu.hidePopover();
    trigger.focus({ preventScroll: true });
  }, true);
  window.addEventListener('resize', () => {
    if (menu.matches(':popover-open')) place();
  });
}

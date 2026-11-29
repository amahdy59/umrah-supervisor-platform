export type RitualMode = 'tawaf' | 'sai';

/** A single counter is visible; changing views never changes ritual progress. */
export function selectRitualWorkspace(mode: RitualMode, focusTab = false): void {
  document.querySelectorAll<HTMLButtonElement>('[data-ritual-mode]').forEach((button) => {
    const selected = button.dataset.ritualMode === mode;
    button.setAttribute('aria-selected', String(selected));
    button.tabIndex = selected ? 0 : -1;
    if (selected && focusTab) button.focus();
  });
  document.querySelectorAll<HTMLElement>('[data-ritual-panel]').forEach((panel) => {
    panel.hidden = panel.dataset.ritualPanel !== mode;
  });
}

export function initRitualWorkspace(): void {
  const tabs = Array.from(document.querySelectorAll<HTMLButtonElement>('[data-ritual-mode]'));
  for (const tab of tabs) {
    tab.addEventListener('click', () => selectRitualWorkspace(tab.dataset.ritualMode as RitualMode));
    tab.addEventListener('keydown', (event) => {
      const rtl = document.documentElement.dir === 'rtl';
      const index = tabs.indexOf(tab);
      let next: number;
      if (event.key === 'Home') next = 0;
      else if (event.key === 'End') next = tabs.length - 1;
      else if (event.key === 'ArrowRight') next = (index + (rtl ? -1 : 1) + tabs.length) % tabs.length;
      else if (event.key === 'ArrowLeft') next = (index + (rtl ? 1 : -1) + tabs.length) % tabs.length;
      else return;
      event.preventDefault();
      selectRitualWorkspace(tabs[next].dataset.ritualMode as RitualMode, true);
    });
  }
  selectRitualWorkspace('tawaf');
}

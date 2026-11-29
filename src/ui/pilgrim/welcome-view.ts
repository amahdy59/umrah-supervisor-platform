import { getCurrentLanguage } from '../i18n.js';

export function initWelcome(): void {
  const button = document.getElementById('btn-toggle-welcome');
  const copy = document.getElementById('welcome-body');
  if (!button || !copy) return;
  const key = 'umrah_welcome_collapsed';
  let collapsed = false;
  try { collapsed = localStorage.getItem(key) === 'true'; } catch { /* Keep the intro visible. */ }
  const render = () => {
    copy.hidden = collapsed;
    button.setAttribute('aria-expanded', String(!collapsed));
    button.textContent = getCurrentLanguage() === 'en'
      ? collapsed ? 'About Abshirou' : 'Hide introduction'
      : collapsed ? 'عن أبشروا' : 'إخفاء المقدمة';
  };
  const reveal = () => { collapsed = false; render(); };
  button.addEventListener('click', () => {
    collapsed = !collapsed;
    render();
    try { localStorage.setItem(key, String(collapsed)); } catch { /* Session-only preference. */ }
  });
  document.querySelectorAll<HTMLAnchorElement>('a[href*="#site-welcome"]').forEach(a => a.addEventListener('click', reveal));
  window.addEventListener('hashchange', () => { if (location.hash === '#site-welcome') reveal(); });
  new MutationObserver(render).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
  if (location.hash === '#site-welcome') reveal();
  else render();
}

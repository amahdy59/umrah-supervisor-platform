import qrcode from 'qrcode-generator';
import { TripStatus } from '../operations/trip-logistics.js';
import { getCurrentLanguage, t } from './i18n.js';
import { TRIP_STAGE_LABELS_EN } from './guidance-en.js';
import { TRIP_STAGE_LABELS_AR } from '../domain/shared-domain.js';
import { updateOfflineSettings, cacheOfflinePhotoPack } from './offline-status.js';
import { initIcons } from './icons.js';
import { initHeaderMenu } from './header-menu.js';
import { initTableRegions } from './table-regions.js';

export const TRIP_STAGE_LABELS: Record<TripStatus, string> = TRIP_STAGE_LABELS_AR;

export function getTripStageLabel(stage: TripStatus): string {
  return getCurrentLanguage() === 'en' ? TRIP_STAGE_LABELS_EN[stage] : TRIP_STAGE_LABELS[stage];
}

export function escapeHtml(str: string): string {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function cleanPhoneDigits(phone: string): string {
  return phone.replace(/[^\d]/g, '');
}

export function buildWhatsAppUrl(text: string, phone?: string): string {
  const encoded = encodeURIComponent(text);
  if (phone) {
    const digits = cleanPhoneDigits(phone);
    if (digits) {
      return `https://wa.me/${digits}?text=${encoded}`;
    }
  }
  return `https://wa.me/?text=${encoded}`;
}

export function renderQrSvg(data: string, altLabel: string = 'QR Code'): string {
  const qr = qrcode(0, 'M');
  qr.addData(data || 'https://umrah-supervisor.pages.dev');
  qr.make();
  const svg = qr.createSvgTag({ cellSize: 4, margin: 2, scalable: true });
  return svg.replace(
    '<svg ',
    `<svg role="img" aria-label="${escapeHtml(altLabel)}" style="max-width:140px;width:100%;height:auto;display:inline-block;" `
  );
}

let cachedHijriDateKey = '';
let cachedHijriDateStr = '';

export function getMakkahHijriDate(date: Date = new Date()): string {
  const dayKey = date.toISOString().slice(0, 10);
  if (dayKey === cachedHijriDateKey && cachedHijriDateStr) {
    return cachedHijriDateStr;
  }
  const opts: Intl.DateTimeFormatOptions = {
    timeZone: 'Asia/Riyadh',
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  };
  let formatted = '';
  try {
    formatted = new Intl.DateTimeFormat('ar-SA-u-ca-islamic-umalqura', opts).format(date);
  } catch {
    try {
      formatted = new Intl.DateTimeFormat('ar-SA-u-ca-islamic', opts).format(date);
    } catch {
      formatted = date.toLocaleDateString('ar-SA', { timeZone: 'Asia/Riyadh' });
    }
  }
  cachedHijriDateKey = dayKey;
  cachedHijriDateStr = formatted;
  return formatted;
}

/**
 * Announces status or errors to screen readers—routing inside the open <dialog>
 * when a modal is active so Top-Layer inertness does not silence announcements.
 */
export function announceToScreenReader(text: string, urgent: boolean = false): void {
  const openModal = Array.from(document.querySelectorAll<HTMLDialogElement>('dialog[open]')).at(-1);
  if (openModal) {
    let modalLive = openModal.querySelector<HTMLElement>('[data-dialog-live-region]');
    if (!modalLive) {
      modalLive = document.createElement('div');
      modalLive.className = 'sr-only';
      modalLive.setAttribute('data-dialog-live-region', '1');
      modalLive.setAttribute('aria-live', urgent ? 'assertive' : 'polite');
      modalLive.setAttribute('aria-atomic', 'true');
      openModal.appendChild(modalLive);
    } else {
      modalLive.setAttribute('aria-live', urgent ? 'assertive' : 'polite');
    }
    modalLive.textContent = '';
    window.setTimeout(() => {
      if (modalLive) modalLive.textContent = text;
    }, 40);
    return;
  }

  const region = document.getElementById(urgent ? 'a11y-assertive-region' : 'a11y-polite-region');
  if (!region) return;
  region.textContent = '';
  window.setTimeout(() => {
    region.textContent = text;
  }, 40);
}

let toastTimer: number | null = null;

/**
 * Displays a feedback toast promoted into the browser Top Layer (`popover="manual"`)
 * so notifications remain visible even when a native `<dialog>` is open.
 */
export function showToast(text: string, urgent: boolean = false): void {
  const toast = document.getElementById('toast-msg') as (HTMLElement & {
    showPopover?: () => void;
    hidePopover?: () => void;
  }) | null;
  if (toast) {
    if (!toast.hasAttribute('popover')) {
      toast.setAttribute('popover', 'manual');
    }
    toast.textContent = text;
    try {
      if (toast.showPopover) {
        if (toast.matches(':popover-open')) toast.hidePopover?.();
        toast.showPopover();
      }
    } catch {
      // Fallback class-only display
    }
    toast.classList.add('show');
    if (toastTimer !== null) {
      window.clearTimeout(toastTimer);
    }
    toastTimer = window.setTimeout(() => {
      toast.classList.remove('show');
      try {
        if (toast.hidePopover && toast.matches(':popover-open')) {
          toast.hidePopover();
        }
      } catch {
        // ignore
      }
      toastTimer = null;
    }, 3200);
  }
  announceToScreenReader(text, urgent);
}

let actionToastTimer: number | null = null;
let actionToastPriorFocus: HTMLElement | null = null;

/**
 * Displays a persistent interactive Undo toast using popover="manual" with
 * pause-on-focus/hover, keyboard close support, and screen reader announcement.
 */
export function showUndoToast(
  message: string,
  undoLabel: string,
  onUndo: () => void,
  durationMs: number = 7000
): void {
  let region = document.getElementById('action-toast-region');
  if (!region) {
    region = document.createElement('div');
    region.id = 'action-toast-region';
    region.setAttribute('role', 'region');
    region.setAttribute('aria-label', 'الإشعارات والإجراءات السريعة');
    document.body.appendChild(region);
  }

  let card = document.getElementById('action-toast-card') as (HTMLElement & {
    showPopover?: () => void;
    hidePopover?: () => void;
  }) | null;
  if (!card) {
    card = document.createElement('div');
    card.id = 'action-toast-card';
    card.className = 'action-toast';
    card.setAttribute('popover', 'manual');
    region.appendChild(card);
  }

  if (actionToastTimer !== null) {
    window.clearTimeout(actionToastTimer);
    actionToastTimer = null;
  }

  const prevActive = document.activeElement as HTMLElement | null;
  actionToastPriorFocus = prevActive && !card.contains(prevActive) ? prevActive : null;

  card.innerHTML = `
    <span style="font-size:0.86rem;font-weight:700;line-height:1.45;">${escapeHtml(message)}</span>
    <span class="action-toast-actions">
      <button type="button" id="action-toast-undo-btn" class="btn btn-gold btn-compact">${escapeHtml(undoLabel)}</button>
      <button type="button" id="action-toast-close-btn" class="btn btn-secondary btn-compact" aria-label="إغلاق الإشعار">&times;</button>
    </span>
  `;

  const dismiss = (restoreFocus: boolean = false) => {
    if (actionToastTimer !== null) {
      window.clearTimeout(actionToastTimer);
      actionToastTimer = null;
    }
    try {
      if (card?.matches(':popover-open') && card.hidePopover) {
        card.hidePopover();
      } else {
        card?.classList.remove(':popover-open');
      }
    } catch {
      card?.classList.remove(':popover-open');
    }
    if (restoreFocus && actionToastPriorFocus && actionToastPriorFocus.isConnected) {
      window.requestAnimationFrame(() => actionToastPriorFocus?.focus({ preventScroll: true }));
    }
  };

  const actionToastDuration = durationMs;
  const armTimer = () => {
    if (actionToastTimer !== null) window.clearTimeout(actionToastTimer);
    actionToastTimer = window.setTimeout(() => {
      if (card && card.contains(document.activeElement)) return;
      dismiss(false);
    }, actionToastDuration);
  };

  if (card.dataset.wired !== '1') {
    card.dataset.wired = '1';
    card.addEventListener('mouseenter', () => {
      if (actionToastTimer !== null) window.clearTimeout(actionToastTimer);
    });
    card.addEventListener('mouseleave', () => armTimer());
    card.addEventListener('focusin', () => {
      if (actionToastTimer !== null) window.clearTimeout(actionToastTimer);
    });
    card.addEventListener('focusout', () => {
      window.setTimeout(() => {
        if (card && !card.contains(document.activeElement)) armTimer();
      }, 50);
    });
  }

  card.querySelector('#action-toast-undo-btn')?.addEventListener('click', () => {
    dismiss(true);
    onUndo();
  });
  card.querySelector('#action-toast-close-btn')?.addEventListener('click', () => dismiss(true));

  try {
    if (card.showPopover) {
      if (card.matches(':popover-open') && card.hidePopover) {
        card.hidePopover();
      }
      card.showPopover();
    } else {
      card.classList.add(':popover-open');
    }
  } catch {
    card.classList.add(':popover-open');
  }

  announceToScreenReader(`${message} (${undoLabel})`, false);
  armTimer();
}

const armedDeleteTimers = new WeakMap<HTMLElement, number>();

/**
 * Requires two deliberate taps on destructive buttons before executing,
 * resetting automatically after 4 seconds if unconfirmed.
 */
export function handleTwoStepDelete(
  btn: HTMLElement,
  armedLabel: string,
  onConfirm: () => void
): void {
  if (btn.dataset.confirmArmed === '1') {
    const prevTimer = armedDeleteTimers.get(btn);
    if (prevTimer) window.clearTimeout(prevTimer);
    armedDeleteTimers.delete(btn);
    delete btn.dataset.confirmArmed;
    const origSaved = btn.dataset.origLabel;
    if (origSaved) {
      btn.textContent = origSaved;
      delete btn.dataset.origLabel;
    }
    btn.classList.remove('btn-confirm-armed');
    onConfirm();
    restoreControlFocus(btn);
    return;
  }

  const origText = btn.textContent || '🗑️';
  btn.dataset.origLabel = origText;
  btn.dataset.confirmArmed = '1';
  btn.textContent = armedLabel;
  btn.classList.add('btn-confirm-armed');
  const timer = window.setTimeout(() => {
    if (btn.isConnected && btn.dataset.confirmArmed === '1') {
      delete btn.dataset.confirmArmed;
      delete btn.dataset.origLabel;
      btn.textContent = origText;
      btn.classList.remove('btn-confirm-armed');
    }
  }, 4000);
  armedDeleteTimers.set(btn, timer);
}

let validationInitialized = false;
const globalDirtyState = new WeakMap<Element, { hasInteracted: boolean; hasBlurred: boolean }>();
const globalFlagged = new WeakSet<Element>();
const globalAnnounced = new WeakSet<Element>();

/**
 * Clears any stale validation errors, aria-invalid attributes, and error summaries on a form.
 */
export function resetFormValidation(form: HTMLFormElement | null): void {
  if (!form) return;
  Array.from(form.elements).forEach((el) => {
    if (!(el instanceof HTMLElement)) return;
    globalDirtyState.delete(el);
    globalFlagged.delete(el);
    globalAnnounced.delete(el);
    el.classList.remove('user-invalid-fallback', 'user-valid-fallback');
    if (el.matches('input, select, textarea')) {
      el.setAttribute('aria-invalid', 'false');
      const errorId = el.dataset.error;
      if (errorId) {
        const ids = (el.getAttribute('aria-describedby') || '')
          .split(/\s+/)
          .filter((id) => id && id !== errorId);
        if (ids.length) el.setAttribute('aria-describedby', ids.join(' '));
        else el.removeAttribute('aria-describedby');
      }
    }
  });
  const summary = form.querySelector<HTMLElement>('.form-error-summary');
  if (summary) {
    summary.hidden = true;
    summary.textContent = '';
  }
}

/**
 * Synchronizes aria-invalid, aria-describedby, fallback classes, and polite error
 * announcements after user interaction (:user-invalid).
 */
export function initAccessibleFormValidation(): void {
  if (validationInitialized) return;
  validationInitialized = true;

  const supportsUserInvalid =
    typeof CSS !== 'undefined' && typeof CSS.supports === 'function' && CSS.supports('selector(:user-invalid)');
  let announceTimer: number | null = null;
  let announcedField: Element | null = null;

  const linkError = (el: HTMLElement, shown: boolean) => {
    const errorId = el.dataset.error;
    if (!errorId) return;
    const ids = (el.getAttribute('aria-describedby') || '').split(/\s+/).filter((id) => id && id !== errorId);
    if (shown) ids.push(errorId);
    if (ids.length) el.setAttribute('aria-describedby', ids.join(' '));
    else el.removeAttribute('aria-describedby');
  };

  const spokenText = (node: Element): string => {
    const copy = node.cloneNode(true) as Element;
    copy.querySelectorAll('[aria-hidden="true"]').forEach((n) => n.remove());
    copy.querySelectorAll('[role="img"][aria-label]').forEach((n) => {
      n.replaceWith(`${n.getAttribute('aria-label') || ''}: `);
    });
    return (copy.textContent || '').replace(/\s+/g, ' ').trim();
  };

  const announceError = (el: HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement) => {
    const errorId = el.dataset.error;
    if (!errorId) return;
    const error = document.getElementById(errorId);
    if (!error) return;
    const label = el.labels?.[0] ? `${spokenText(el.labels[0])}: ` : '';
    if (announceTimer !== null) window.clearTimeout(announceTimer);
    announcedField = el;
    announceTimer = window.setTimeout(() => {
      announceToScreenReader(label + spokenText(error), false);
    }, 500);
  };

  const syncAria = (target: EventTarget | null, allowAnnounce: boolean = false) => {
    const el = target as HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement | null;
    if (!el || !el.matches?.('input, select, textarea')) return;

    const state = globalDirtyState.get(el);
    const interactedInvalid = Boolean(state?.hasInteracted && state?.hasBlurred && !el.validity.valid);
    let isInvalid = false;
    if (supportsUserInvalid) {
      isInvalid = (Boolean(state?.hasInteracted || state?.hasBlurred) && el.matches(':user-invalid')) || interactedInvalid;
    } else {
      isInvalid = interactedInvalid;
      el.classList.toggle('user-invalid-fallback', isInvalid);
      el.classList.toggle('user-valid-fallback', Boolean(state?.hasInteracted && state?.hasBlurred && el.validity.valid));
    }

    if (isInvalid) {
      if (allowAnnounce && !globalAnnounced.has(el)) {
        announceError(el);
        globalAnnounced.add(el);
      }
      el.setAttribute('aria-invalid', 'true');
      linkError(el, true);
      globalFlagged.add(el);
    } else if (globalFlagged.has(el) || el.getAttribute('aria-invalid') !== 'true') {
      el.setAttribute('aria-invalid', 'false');
      linkError(el, false);
      globalFlagged.delete(el);
      globalAnnounced.delete(el);
      if (announcedField === el && announceTimer !== null) {
        window.clearTimeout(announceTimer);
        announceTimer = null;
      }
    }
  };

  document.querySelectorAll<HTMLElement>('input, select, textarea').forEach((el) => syncAria(el));

  document.addEventListener(
    'blur',
    (e) => {
      const el = e.target as HTMLInputElement | null;
      if (el?.matches?.('input, select, textarea')) {
        const st = globalDirtyState.get(el) || { hasInteracted: false, hasBlurred: false };
        st.hasBlurred = true;
        globalDirtyState.set(el, st);
        syncAria(el, true);
      }
    },
    true
  );

  document.addEventListener('input', (e) => {
    const el = e.target as HTMLInputElement | null;
    if (!el?.matches?.('input, select, textarea')) return;
    const st = globalDirtyState.get(el) || { hasInteracted: false, hasBlurred: false };
    st.hasInteracted = true;
    globalDirtyState.set(el, st);
    if (el.hasAttribute('aria-invalid')) syncAria(el, false);
  });

  document.addEventListener(
    'change',
    (e) => {
      const el = e.target as HTMLInputElement | null;
      if (!el?.matches?.('input, select, textarea')) return;
      const st = globalDirtyState.get(el) || { hasInteracted: false, hasBlurred: false };
      st.hasInteracted = true;
      st.hasBlurred = true;
      globalDirtyState.set(el, st);
      syncAria(el, true);
    },
    true
  );

  document.addEventListener(
    'invalid',
    (e) => {
      const el = e.target as HTMLInputElement | null;
      if (!el?.matches?.('input, select, textarea')) return;
      globalDirtyState.set(el, { hasInteracted: true, hasBlurred: true });
      globalAnnounced.add(el);
      syncAria(el, false);
    },
    true
  );

  document.addEventListener(
    'reset',
    (e) => {
      const form = e.target as HTMLFormElement | null;
      if (!form?.elements) return;
      window.setTimeout(() => resetFormValidation(form));
    },
    true
  );

  document.addEventListener(
    'submit',
    (e) => {
      const form = e.target as HTMLFormElement | null;
      if (!form || form.tagName !== 'FORM' || !form.noValidate) return;
      if (form.checkValidity()) {
        const summary = form.querySelector<HTMLElement>('.form-error-summary');
        if (summary) {
          summary.hidden = true;
          summary.textContent = '';
        }
        return;
      }

      e.preventDefault();
      e.stopImmediatePropagation();

      let firstInvalid: (HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement) | null = null;
      let invalidCount = 0;
      Array.from(form.elements).forEach((node) => {
        const ctrl = node as HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement;
        if (!ctrl.matches?.('input, select, textarea') || ctrl.disabled) return;
        globalDirtyState.set(ctrl, { hasInteracted: true, hasBlurred: true });
        syncAria(ctrl, false);
        if (!ctrl.validity.valid) {
          invalidCount++;
          if (!firstInvalid) firstInvalid = ctrl;
        }
      });

      const isEn = getCurrentLanguage() === 'en';
      const summary = form.querySelector<HTMLElement>('.form-error-summary');
      if (summary) {
        summary.hidden = false;
        summary.textContent = isEn
          ? `⚠️ Please review ${invalidCount} highlighted field(s) before submitting.`
          : `⚠️ يرجى مراجعة (${invalidCount}) حقل/حقول محددة باللون الأحمر قبل الحفظ.`;
      }
      if (firstInvalid) {
        const targetEl = firstInvalid as HTMLInputElement;
        const firstLabel = targetEl.labels?.[0] ? spokenText(targetEl.labels[0]) : targetEl.name || '';
        announceToScreenReader(
          isEn ? `Form error in ${firstLabel}` : `يرجى مراجعة الحقل: ${firstLabel}`,
          true
        );
        targetEl.focus({ preventScroll: false });
      }
    },
    true
  );

  document.addEventListener('click', (e) => {
    const toggleBtn = (e.target as HTMLElement | null)?.closest<HTMLButtonElement>('[data-toggle-visibility]');
    if (!toggleBtn) return;
    const targetId = toggleBtn.dataset.toggleVisibility;
    if (!targetId) return;
    const input = document.getElementById(targetId) as HTMLInputElement | null;
    if (!input) return;
    const willShow = input.type === 'password';
    input.type = willShow ? 'text' : 'password';
    toggleBtn.setAttribute('aria-pressed', String(willShow));
    const isEn = getCurrentLanguage() === 'en';
    toggleBtn.setAttribute(
      'aria-label',
      willShow ? (isEn ? 'Hide secret value' : 'إخفاء القيمة') : isEn ? 'Show secret value' : 'إظهار القيمة'
    );
    toggleBtn.textContent = willShow ? '🙈' : '👁️';
  });
}

export function getRadioGroupValue(root: ParentNode, name: string, fallback: string = ''): string {
  const checked = root.querySelector<HTMLInputElement>(`input[type="radio"][name="${name}"]:checked`);
  return checked?.value ?? fallback;
}

export function setRadioGroupValue(root: ParentNode, name: string, value: string): void {
  const radios = root.querySelectorAll<HTMLInputElement>(`input[type="radio"][name="${name}"]`);
  radios.forEach((r) => {
    r.checked = r.value === value;
  });
}

export async function copyToClipboard(text: string, successMessage: string): Promise<void> {
  try {
    await navigator.clipboard.writeText(text);
    showToast(successMessage);
  } catch {
    const priorFocus = document.activeElement as HTMLElement | null;
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    (document.querySelector('dialog[open]') || document.body).appendChild(ta);
    let copied = false;
    try {
      ta.select();
      copied = document.execCommand('copy');
    } catch { /* Report a failed fallback as a failure, never as a successful copy. */ }
    finally {
      ta.remove();
      priorFocus?.focus({ preventScroll: true });
    }
    showToast(copied ? successMessage : getCurrentLanguage() === 'en'
      ? 'Clipboard unavailable. Please try again.' : 'تعذر النسخ. حاول مجدداً.', !copied);
  }
}

/** Recover keyboard focus when a row action is replaced by a local UI update. */
export function restoreControlFocus(original: HTMLElement): void {
  const active = document.activeElement;
  if (active !== document.body && active !== document.documentElement && active !== original
    && !(active instanceof HTMLElement && active.closest('dialog:not([open])'))) return;
  const region = original.closest<HTMLElement>('.table-wrapper');
  let replacement: HTMLElement | null = original.isConnected ? original : null;
  if (!replacement && original.id) replacement = document.getElementById(original.id);
  if (!replacement) {
    const key = Array.from(original.attributes).find(attr => attr.name.startsWith('data-')
      && !['data-confirm-armed', 'data-confirm-step', 'data-orig-label'].includes(attr.name));
    if (key) replacement = document.querySelector<HTMLElement>(`[${key.name}="${CSS.escape(key.value)}"]`);
  }
  if (replacement) {
    const disclosure = replacement.closest('details');
    if (disclosure && original.closest('details')?.open) disclosure.open = true;
  }
  const regionLabel = region?.getAttribute('aria-labelledby');
  const currentRegion = region?.isConnected ? region : regionLabel
    ? document.querySelector<HTMLElement>(`.table-wrapper[aria-labelledby="${CSS.escape(regionLabel)}"]`) : null;
  const target = replacement || currentRegion;
  if (target && !target.closest('dialog:not([open])')) target.focus({ preventScroll: true });
}

/**
 * Sets up native <dialog> elements with returnValue cleanup, focus restoration,
 * form validation reset, and closedby="any" light-dismiss fallback.
 */
const dialogOpeners = new WeakMap<HTMLDialogElement, HTMLElement>();
const registeredDialogs = new WeakSet<HTMLDialogElement>();

export function registerManagedDialog(dialog: HTMLDialogElement): void {
  if (registeredDialogs.has(dialog)) return;
  registeredDialogs.add(dialog);

  dialog.addEventListener('close', () => {
    dialog.returnValue = '';
    dialog.querySelectorAll('form').forEach((form) => resetFormValidation(form));
    const opener = dialogOpeners.get(dialog);
    dialogOpeners.delete(dialog);
    if (opener) {
      window.requestAnimationFrame(() => {
        if (!document.querySelector('dialog[open]')) restoreControlFocus(opener);
      });
    }
  });

  if (!('closedBy' in HTMLDialogElement.prototype) && dialog.getAttribute('closedby') === 'any') {
    const isOutside = (e: PointerEvent, dlg: HTMLDialogElement): boolean => {
      const r = dlg.getBoundingClientRect();
      return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
    };
    let pressedOutside = false;
    dialog.addEventListener('pointerdown', (e) => {
      if (dialog.open) {
        pressedOutside = isOutside(e, dialog);
      }
    });
    dialog.addEventListener('pointerup', (e) => {
      if (dialog.open && pressedOutside && isOutside(e, dialog)) {
        dialog.close();
      }
      pressedOutside = false;
    });
  }
}

export function setupDialogs(): void {
  document.querySelectorAll<HTMLDialogElement>('dialog').forEach(registerManagedDialog);
}

export function openDialogElement(dialog: HTMLDialogElement | null): void {
  if (!dialog) return;
  registerManagedDialog(dialog);
  if (!dialog.open) {
    const activeEl = document.activeElement as HTMLElement | null;
    if (activeEl && activeEl !== document.body) {
      dialogOpeners.set(dialog, activeEl);
    }
    dialog.querySelectorAll('form').forEach((form) => resetFormValidation(form));
    dialog.showModal();
    if (dialog.id === 'settings-modal') void updateOfflineSettings();
  }
}

export function openDialogById(id: string): void {
  const dialog = document.getElementById(id) as HTMLDialogElement | null;
  openDialogElement(dialog);
}

export function closeDialogById(id: string): void {
  const dialog = document.getElementById(id) as HTMLDialogElement | null;
  if (dialog && dialog.open) {
    dialog.close();
  }
}

/**
 * Progressive-enhancement sticky header observer: adds .is-stuck fallback class
 * for browsers without @container scroll-state(stuck: top).
 */
export function initStickyHeaders(): void {
  const sentinel = document.getElementById('sticky-header-sentinel');
  const stickyNav = document.querySelector<HTMLElement>('.sticky-bar-container');
  if (stickyNav && 'ResizeObserver' in window) {
    const syncHeaderHeight = () => {
      const h = Math.ceil(stickyNav.getBoundingClientRect().height);
      if (h > 0) {
        document.documentElement.style.setProperty('--header-height', `${h}px`);
      }
    };
    syncHeaderHeight();
    const ro = new ResizeObserver(syncHeaderHeight);
    ro.observe(stickyNav);
  }
  if (!sentinel || !stickyNav || !('IntersectionObserver' in window)) return;

  const observer = new IntersectionObserver(
    (entries) => {
      const stuck = entries[0] ? !entries[0].isIntersecting : false;
      stickyNav.classList.toggle('is-stuck', stuck);
    },
    { threshold: 0 }
  );
  observer.observe(sentinel);
}

const THEME_STORAGE_KEY = 'umrah_color_scheme';

export function getSavedThemePreference(): 'auto' | 'light' | 'dark' {
  try {
    const saved = localStorage.getItem(THEME_STORAGE_KEY);
    if (saved === 'dark' || saved === 'light') return saved;
  } catch {
    // ignore
  }
  return 'auto';
}

export function getResolvedTheme(): 'light' | 'dark' {
  const meta = document.querySelector<HTMLMetaElement>('meta[name="color-scheme"]');
  const content = meta?.content || 'light dark';
  if (content === 'dark') return 'dark';
  if (content === 'light') return 'light';
  return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

export function applyColorScheme(value: string | null): void {
  const meta = document.querySelector<HTMLMetaElement>('meta[name="color-scheme"]');
  const next = value === 'dark' || value === 'light' ? value : 'light dark';
  if (meta) meta.content = next;
  const themeMeta = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
  if (themeMeta) {
    themeMeta.content = getResolvedTheme() === 'dark' ? '#0b1115' : '#064e3b';
  }
  updateThemeButtonLabel();
}

export function setThemePreference(pref: 'auto' | 'light' | 'dark', notify: boolean = true): void {
  const isEn = getCurrentLanguage() === 'en';
  try {
    if (pref === 'auto') {
      localStorage.removeItem(THEME_STORAGE_KEY);
      applyColorScheme(null);
    } else {
      localStorage.setItem(THEME_STORAGE_KEY, pref);
      applyColorScheme(pref);
    }
  } catch {
    applyColorScheme(pref === 'auto' ? null : pref);
  }
  if (notify) {
    if (pref === 'auto') {
      showToast(isEn ? '🌓 Synced theme with system preference' : '🌓 تم ربط المظهر بإعدادات النظام تلقائياً');
    } else if (pref === 'dark') {
      showToast(isEn ? '🌙 Dark mode enabled' : '🌙 تم تفعيل الوضع الليلي المريح للعين');
    } else {
      showToast(isEn ? '☀️ Light mode enabled' : '☀️ تم تفعيل الوضع النهاري');
    }
  }
}

export function toggleColorScheme(): void {
  const currentRendered = getResolvedTheme();
  const target = currentRendered === 'dark' ? 'light' : 'dark';
  setThemePreference(target, true);
}

export function updateThemeButtonLabel(): void {
  const isDark = getResolvedTheme() === 'dark';
  const savedPref = getSavedThemePreference();
  const label = isDark ? t('tools.themeLight') : t('tools.theme');
  const icon = isDark ? '☀️' : '🌙';
  document.querySelectorAll<HTMLElement>('[data-theme-toggle]').forEach((btn) => {
    btn.innerHTML = `<span aria-hidden="true">${icon}</span> <span>${escapeHtml(label)}</span>`;
    btn.setAttribute('aria-pressed', String(isDark));
  });
  document.querySelectorAll<HTMLElement>('[data-theme-pref]').forEach((btn) => {
    const mode = btn.dataset.themePref;
    btn.setAttribute('aria-pressed', String(mode === savedPref));
  });
}

export function initThemeSync(): void {
  try {
    applyColorScheme(localStorage.getItem(THEME_STORAGE_KEY));
  } catch {
    applyColorScheme(null);
  }
  window.addEventListener('storage', (e) => {
    if (e.key === THEME_STORAGE_KEY) {
      applyColorScheme(e.newValue);
    }
  });
  document.querySelectorAll<HTMLElement>('[data-theme-pref]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const mode = (btn.dataset.themePref || 'auto') as 'auto' | 'light' | 'dark';
      setThemePreference(mode, true);
    });
  });
}

export function updateNetworkStatusBadge(): void {
  void updateOfflineSettings();
  const el = document.getElementById('network-status-pill');
  if (!el) return;
  if (navigator.onLine) {
    el.textContent = t('tools.netOnline');
    el.className = 'badge badge-success';
  } else {
    el.textContent = t('tools.netOffline');
    el.className = 'badge badge-warning';
  }
}

export function registerServiceWorkerAndNetworkStatus(): void {
  initIcons();
  initHeaderMenu();
  initTableRegions();
  document.getElementById('btn-check-offline-status')?.addEventListener('click', () => { void updateOfflineSettings(); });
  document.getElementById('btn-cache-offline-photos')?.addEventListener('click', () => { void cacheOfflinePhotoPack(); });
  if (import.meta.env.PROD && 'serviceWorker' in navigator) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('/sw.js').then(() => navigator.serviceWorker.ready).then(() => {
        void updateOfflineSettings();
      }).catch(() => {
        // Ignore registration errors in unsupported environments
      });
    });
  }

  window.addEventListener('online', updateNetworkStatusBadge);
  window.addEventListener('offline', updateNetworkStatusBadge);
  updateNetworkStatusBadge();
}

let lightboxWired = false;

/**
 * Enables tap-to-zoom lightbox previews on Atlas, Ziyarat, and Gate photos
 * using a shared managed native <dialog> without duplicating modal markup.
 */
export function initImageLightbox(): void {
  if (lightboxWired) return;
  lightboxWired = true;

  let dialog = document.getElementById('image-lightbox-modal') as HTMLDialogElement | null;
  if (!dialog) {
    dialog = document.createElement('dialog');
    dialog.id = 'image-lightbox-modal';
    dialog.className = 'lightbox-dialog';
    dialog.setAttribute('closedby', 'any');
    dialog.setAttribute('aria-labelledby', 'lightbox-title');
    dialog.innerHTML = `
      <div class="dialog-header">
        <h2 id="lightbox-title" style="font-size:1.05rem;"></h2>
        <button type="button" class="dialog-close-btn" data-close-lightbox aria-label="إغلاق">&times;</button>
      </div>
      <img id="lightbox-img" class="lightbox-img" src="" alt="">
      <p id="lightbox-caption" style="font-size:0.86rem;color:var(--text-muted);margin-top:0.65rem;line-height:1.6;"></p>
    `;
    document.body.appendChild(dialog);
    registerManagedDialog(dialog);

    dialog.querySelector('[data-close-lightbox]')?.addEventListener('click', () => {
      dialog?.close();
    });
    dialog.addEventListener('click', (e) => {
      if (e.target === dialog) dialog?.close();
    });
  }

  document.addEventListener('click', (e) => {
    const trigger = (e.target as HTMLElement | null)?.closest<HTMLElement>('[data-zoom-src]');
    if (!trigger || !dialog) return;
    const src = trigger.dataset.zoomSrc;
    if (!src) return;
    const title = trigger.dataset.zoomTitle || '';
    const alt = trigger.dataset.zoomAlt || title;
    const imgEl = dialog.querySelector<HTMLImageElement>('#lightbox-img');
    const titleEl = dialog.querySelector<HTMLElement>('#lightbox-title');
    const capEl = dialog.querySelector<HTMLElement>('#lightbox-caption');
    if (imgEl) {
      imgEl.src = src;
      imgEl.alt = alt;
    }
    if (titleEl) titleEl.textContent = title;
    if (capEl) capEl.textContent = alt !== title ? alt : '';
    openDialogElement(dialog);
  });
}

const SENIOR_MODE_STORAGE_KEY = 'umrah_senior_mode_v2';
const REDUCE_MOTION_STORAGE_KEY = 'umrah_reduce_motion_v1';
const HIGH_CONTRAST_STORAGE_KEY = 'umrah_high_contrast_v1';

let isSeniorModeEnabled = false;
let isReduceMotionEnabled = false;
let isHighContrastEnabled = false;

export function updateSeniorButtonLabel(): void {
  const label = isSeniorModeEnabled ? t('tools.seniorActive') : t('tools.senior');
  document.querySelectorAll<HTMLElement>('[data-senior-toggle]').forEach((btn) => {
    btn.classList.toggle('active', isSeniorModeEnabled);
    btn.setAttribute('aria-pressed', String(isSeniorModeEnabled));
    btn.innerHTML = `<span aria-hidden="true">👵</span> <span>${escapeHtml(label)}</span>`;
  });
}

export function applySeniorMode(enabled: boolean): void {
  isSeniorModeEnabled = enabled;
  document.documentElement.classList.toggle('senior-scale', enabled);
  document.body.classList.toggle('senior-mode', enabled);
  updateSeniorButtonLabel();
}

export function toggleSeniorMode(): void {
  const isEn = getCurrentLanguage() === 'en';
  const next = !isSeniorModeEnabled;
  applySeniorMode(next);
  try {
    localStorage.setItem(SENIOR_MODE_STORAGE_KEY, next ? '1' : '0');
  } catch {
    // ignore
  }
  showToast(
    next
      ? isEn
        ? 'Senior Mode (Large Text) Enabled'
        : 'تم تفعيل وضع كبار السن (خط كبير)'
      : isEn
        ? 'Returned to standard text size'
        : 'تم الرجوع للخط المعتاد'
  );
}

export function initSeniorMode(): void {
  let saved = false;
  try {
    saved = localStorage.getItem(SENIOR_MODE_STORAGE_KEY) === '1';
  } catch {
    saved = false;
  }
  applySeniorMode(saved);
}

export function updateMotionButtonLabel(): void {
  const label = isReduceMotionEnabled ? t('prefs.motionActive') : t('prefs.motionLabel');
  document.querySelectorAll<HTMLElement>('[data-motion-toggle]').forEach((btn) => {
    btn.classList.toggle('active', isReduceMotionEnabled);
    btn.setAttribute('aria-pressed', String(isReduceMotionEnabled));
    btn.innerHTML = `<span aria-hidden="true">🕊️</span> <span>${escapeHtml(label)}</span>`;
  });
}

export function applyReduceMotion(enabled: boolean): void {
  isReduceMotionEnabled = enabled;
  document.body.classList.toggle('reduce-motion', enabled);
  updateMotionButtonLabel();
}

export function toggleReduceMotion(): void {
  const isEn = getCurrentLanguage() === 'en';
  const next = !isReduceMotionEnabled;
  applyReduceMotion(next);
  try {
    localStorage.setItem(REDUCE_MOTION_STORAGE_KEY, next ? '1' : '0');
  } catch {
    // ignore
  }
  showToast(
    next
      ? isEn
        ? 'Reduced Motion Enabled'
        : 'تم تفعيل تقليل الحركة والتأثيرات'
      : isEn
        ? 'Standard Animations Restored'
        : 'تمت استعادة التأثيرات الحركية المعتادة'
  );
}

export function initReduceMotion(): void {
  let saved = false;
  try {
    saved = localStorage.getItem(REDUCE_MOTION_STORAGE_KEY) === '1';
  } catch {
    saved = false;
  }
  applyReduceMotion(saved);
}

export function updateContrastButtonLabel(): void {
  const label = isHighContrastEnabled ? t('prefs.contrastActive') : t('prefs.contrastLabel');
  document.querySelectorAll<HTMLElement>('[data-contrast-toggle]').forEach((btn) => {
    btn.classList.toggle('active', isHighContrastEnabled);
    btn.setAttribute('aria-pressed', String(isHighContrastEnabled));
    btn.innerHTML = `<span aria-hidden="true">☀️</span> <span>${escapeHtml(label)}</span>`;
  });
}

export function applyHighContrast(enabled: boolean): void {
  isHighContrastEnabled = enabled;
  document.body.classList.toggle('high-contrast-mode', enabled);
  updateContrastButtonLabel();
}

export function toggleHighContrast(): void {
  const isEn = getCurrentLanguage() === 'en';
  const next = !isHighContrastEnabled;
  applyHighContrast(next);
  try {
    localStorage.setItem(HIGH_CONTRAST_STORAGE_KEY, next ? '1' : '0');
  } catch {
    // ignore
  }
  showToast(
    next
      ? isEn
        ? 'High-Contrast Outdoor Glare Mode Enabled'
        : 'تم تفعيل وضع التباين العالي تحت الشمس'
      : isEn
        ? 'Standard Contrast Restored'
        : 'تمت استعادة التباين المعتاد'
  );
}

export function initHighContrast(): void {
  let saved = false;
  try {
    saved = localStorage.getItem(HIGH_CONTRAST_STORAGE_KEY) === '1';
  } catch {
    saved = false;
  }
  applyHighContrast(saved);
  document.querySelectorAll<HTMLElement>('[data-contrast-toggle]').forEach((btn) => {
    btn.addEventListener('click', toggleHighContrast);
  });
}

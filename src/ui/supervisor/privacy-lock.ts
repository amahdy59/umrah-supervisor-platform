import { closeDialogById, openDialogById, resetFormValidation, showToast } from '../shared.js';
import { getCurrentLanguage } from '../i18n.js';

const PIN_HASH_KEY = 'umrah_supervisor_pin_hash_v1';
const PIN_SALT_KEY = 'umrah_supervisor_pin_salt_v2';
const SESSION_UNLOCK_KEY = 'umrah_supervisor_unlocked_v1';
const AUTO_LOCK_IDLE_MS = 10 * 60 * 1000;
const PBKDF2_ITERATIONS = 100_000;
const MAX_FAILED_ATTEMPTS = 5;
const LOCKOUT_DURATION_MS = 30_000;

let idleLockTimer: number | null = null;
let failedAttempts = 0;
let lockoutUntilMs = 0;

function setShellInert(locked: boolean): void {
  const targets = [
    document.getElementById('main-content'),
    document.querySelector('header.sticky-bar-container'),
    document.querySelector('nav.mobile-bottom-nav'),
    document.getElementById('app-brand-footer'),
  ];
  for (const el of targets) {
    if (!el) continue;
    if (locked) el.setAttribute('inert', '');
    else el.removeAttribute('inert');
  }
}

function resetIdleAutoLockTimer(): void {
  if (idleLockTimer !== null) {
    window.clearTimeout(idleLockTimer);
    idleLockTimer = null;
  }
  if (!hasPinProtection() || !isSessionUnlocked()) return;
  idleLockTimer = window.setTimeout(() => {
    const isEn = getCurrentLanguage() === 'en';
    lockSupervisorSessionNow();
    showToast(
      isEn
        ? '🔒 Dashboard auto-locked after 10 minutes of inactivity'
        : '🔒 تم قفل اللوحة تلقائياً بعد 10 دقائق من عدم النشاط'
    );
  }, AUTO_LOCK_IDLE_MS);
}

function getOrCreatePinSalt(): string {
  try {
    const existing = localStorage.getItem(PIN_SALT_KEY);
    if (existing && existing.length >= 16) return existing;
    if (typeof crypto !== 'undefined' && crypto.getRandomValues) {
      const bytes = new Uint8Array(16);
      crypto.getRandomValues(bytes);
      const saltHex = Array.from(bytes)
        .map((b) => b.toString(16).padStart(2, '0'))
        .join('');
      localStorage.setItem(PIN_SALT_KEY, saltHex);
      return saltHex;
    }
  } catch {
    // fallback static salt if localStorage unavailable
  }
  return 'abshirou-default-pin-salt-v2';
}

async function legacySha256Pin(pin: string): Promise<string> {
  const normalized = `umrah-sup:${pin.trim()}`;
  if (typeof crypto !== 'undefined' && crypto.subtle) {
    const encoded = new TextEncoder().encode(normalized);
    const digest = await crypto.subtle.digest('SHA-256', encoded);
    return Array.from(new Uint8Array(digest))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }
  let hash = 2166136261;
  for (let i = 0; i < normalized.length; i++) {
    hash ^= normalized.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return `fnv-${(hash >>> 0).toString(16)}`;
}

/**
 * Hashes supervisor PIN with PBKDF2-HMAC-SHA256 (100,000 iterations + random 16-byte salt).
 */
export async function hashSupervisorPin(pin: string, explicitSalt?: string): Promise<string> {
  const salt = explicitSalt || getOrCreatePinSalt();
  const normalized = `umrah-sup:${pin.trim()}`;
  if (typeof crypto !== 'undefined' && crypto.subtle) {
    try {
      const enc = new TextEncoder();
      const keyMaterial = await crypto.subtle.importKey('raw', enc.encode(normalized), 'PBKDF2', false, [
        'deriveBits',
      ]);
      const bits = await crypto.subtle.deriveBits(
        {
          name: 'PBKDF2',
          salt: enc.encode(salt),
          iterations: PBKDF2_ITERATIONS,
          hash: 'SHA-256',
        },
        keyMaterial,
        256
      );
      const hashHex = Array.from(new Uint8Array(bits))
        .map((b) => b.toString(16).padStart(2, '0'))
        .join('');
      return `pbkdf2:${salt}:${hashHex}`;
    } catch {
      // Fall back to SHA-256 in environments without PBKDF2 support
    }
  }
  return legacySha256Pin(pin);
}

async function verifyPinAgainstStored(pin: string, savedHash: string): Promise<{ valid: boolean; upgradedHash?: string }> {
  if (savedHash.startsWith('pbkdf2:')) {
    const parts = savedHash.split(':');
    const salt = parts[1] || getOrCreatePinSalt();
    const candidate = await hashSupervisorPin(pin, salt);
    return { valid: candidate === savedHash };
  }
  const legacyCandidate = await legacySha256Pin(pin);
  if (legacyCandidate === savedHash) {
    const upgradedHash = await hashSupervisorPin(pin);
    return { valid: true, upgradedHash };
  }
  return { valid: false };
}

export function hasPinProtection(): boolean {
  try {
    return Boolean(localStorage.getItem(PIN_HASH_KEY));
  } catch {
    return false;
  }
}

export function isSessionUnlocked(): boolean {
  try {
    return sessionStorage.getItem(SESSION_UNLOCK_KEY) === '1';
  } catch {
    return false;
  }
}

export function updatePinStatusUi(): void {
  const configured = hasPinProtection();
  const isEn = getCurrentLanguage() === 'en';
  document.querySelectorAll<HTMLElement>('[data-pin-setup-btn]').forEach((btn) => {
    btn.textContent = configured
      ? isEn
        ? '🔓 Manage / Remove PIN Lock'
        : '🔓 إدارة / إزالة قفل الرمز'
      : isEn
        ? '🔒 Set Privacy PIN Lock'
        : '🔒 تفعيل قفل الخصوصية (PIN)';
  });
  document.querySelectorAll<HTMLElement>('[data-pin-lock-now]').forEach((btn) => {
    btn.hidden = !configured;
  });
}

export function enforcePrivacyLockIfConfigured(): void {
  updatePinStatusUi();
  if (hasPinProtection() && !isSessionUnlocked()) {
    setShellInert(true);
    openDialogById('pin-unlock-modal');
  }
}

export function lockSupervisorSessionNow(): void {
  const isEn = getCurrentLanguage() === 'en';
  if (!hasPinProtection()) {
    showToast(isEn ? 'Set a privacy PIN in Settings first' : 'قم بتعيين رمز قفل (PIN) أولاً من الإعدادات');
    return;
  }
  try {
    sessionStorage.removeItem(SESSION_UNLOCK_KEY);
  } catch {
    // ignore
  }
  closeDialogById('settings-modal');
  closeDialogById('accessibility-modal');
  setShellInert(true);
  openDialogById('pin-unlock-modal');
}

function showInlinePinError(formId: string, inputId: string, errorId: string, message: string): void {
  const form = document.getElementById(formId) as HTMLFormElement | null;
  const input = document.getElementById(inputId) as HTMLInputElement | null;
  const errEl = document.getElementById(errorId);
  const summary = form?.querySelector<HTMLElement>('.form-error-summary');
  if (errEl) errEl.textContent = message;
  if (input) {
    input.setAttribute('aria-invalid', 'true');
    input.setAttribute('aria-describedby', errorId);
    input.focus();
  }
  if (summary) {
    summary.hidden = false;
    summary.textContent = `⚠️ ${message}`;
  }
}

export function wirePrivacyLockHandlers(): void {
  const unlockDialog = document.getElementById('pin-unlock-modal') as HTMLDialogElement | null;
  unlockDialog?.addEventListener('cancel', (e) => {
    if (hasPinProtection() && !isSessionUnlocked()) {
      e.preventDefault();
    }
  });

  document.getElementById('pin-unlock-form')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const isEn = getCurrentLanguage() === 'en';
    const now = Date.now();
    if (now < lockoutUntilMs) {
      const waitSec = Math.ceil((lockoutUntilMs - now) / 1000);
      const msg = isEn
        ? `Too many failed attempts. Please wait ${waitSec}s before trying again.`
        : `محاولات خاطئة متكررة — يرجى الانتظار ${waitSec} ثانية قبل المحاولة مجدداً.`;
      showInlinePinError('pin-unlock-form', 'pin-unlock-input', 'pin-unlock-error', msg);
      showToast(`⚠️ ${msg}`, true);
      return;
    }

    const input = document.getElementById('pin-unlock-input') as HTMLInputElement;
    const savedHash = localStorage.getItem(PIN_HASH_KEY) || '';
    const check = await verifyPinAgainstStored(input.value, savedHash);
    if (savedHash && check.valid) {
      failedAttempts = 0;
      lockoutUntilMs = 0;
      try {
        if (check.upgradedHash) {
          localStorage.setItem(PIN_HASH_KEY, check.upgradedHash);
        }
        sessionStorage.setItem(SESSION_UNLOCK_KEY, '1');
      } catch {
        // ignore
      }
      setShellInert(false);
      input.value = '';
      resetFormValidation(document.getElementById('pin-unlock-form') as HTMLFormElement | null);
      closeDialogById('pin-unlock-modal');
      resetIdleAutoLockTimer();
      showToast(isEn ? '🔓 Supervisor dashboard unlocked' : '🔓 تم فتح لوحة المشرف بنجاح');
    } else {
      failedAttempts += 1;
      if (failedAttempts >= MAX_FAILED_ATTEMPTS) {
        lockoutUntilMs = Date.now() + LOCKOUT_DURATION_MS;
        failedAttempts = 0;
      }
      const msg = isEn
        ? 'Incorrect privacy PIN. Please enter your 4–6 digit PIN.'
        : 'رمز الحماية غير صحيح — تحقق من الرمز المكون من 4 إلى 6 أرقام.';
      showInlinePinError('pin-unlock-form', 'pin-unlock-input', 'pin-unlock-error', msg);
      showToast(`⚠️ ${msg}`, true);
    }
  });

  document.getElementById('pin-unlock-input')?.addEventListener('input', () => {
    resetFormValidation(document.getElementById('pin-unlock-form') as HTMLFormElement | null);
  });

  document.querySelectorAll<HTMLElement>('[data-pin-setup-btn]').forEach((btn) => {
    btn.addEventListener('click', () => {
      closeDialogById('settings-modal');
      const configured = hasPinProtection();
      const removeBtn = document.getElementById('btn-pin-remove');
      if (removeBtn) removeBtn.hidden = !configured;
      resetFormValidation(document.getElementById('pin-setup-form') as HTMLFormElement | null);
      openDialogById('pin-setup-modal');
    });
  });

  document.querySelectorAll<HTMLElement>('[data-pin-lock-now]').forEach((btn) => {
    btn.addEventListener('click', lockSupervisorSessionNow);
  });

  document.getElementById('pin-setup-form')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const isEn = getCurrentLanguage() === 'en';
    const pinInput = document.getElementById('pin-setup-input') as HTMLInputElement;
    const val = pinInput.value.trim();
    if (!/^\d{4,6}$/.test(val)) {
      const msg = isEn ? 'Please enter 4 to 6 digits only.' : 'يجب إدخال 4 إلى 6 أرقام فقط.';
      showInlinePinError('pin-setup-form', 'pin-setup-input', 'pin-setup-error', msg);
      return;
    }
    const hash = await hashSupervisorPin(val);
    try {
      localStorage.setItem(PIN_HASH_KEY, hash);
      sessionStorage.setItem(SESSION_UNLOCK_KEY, '1');
    } catch {
      // ignore
    }
    pinInput.value = '';
    resetFormValidation(document.getElementById('pin-setup-form') as HTMLFormElement | null);
    closeDialogById('pin-setup-modal');
    updatePinStatusUi();
    resetIdleAutoLockTimer();
    showToast(
      isEn
        ? '🔒 Privacy PIN lock enabled (PBKDF2-SHA256)'
        : '🔒 تم تفعيل قفل الحماية لحماية بيانات المعتمرين'
    );
  });

  ['pointerdown', 'keydown'].forEach((evt) => {
    window.addEventListener(evt, resetIdleAutoLockTimer, { passive: true });
  });
  resetIdleAutoLockTimer();

  document.getElementById('btn-pin-remove')?.addEventListener('click', () => {
    const isEn = getCurrentLanguage() === 'en';
    try {
      localStorage.removeItem(PIN_HASH_KEY);
      localStorage.removeItem(PIN_SALT_KEY);
      sessionStorage.removeItem(SESSION_UNLOCK_KEY);
    } catch {
      // ignore
    }
    setShellInert(false);
    closeDialogById('pin-setup-modal');
    updatePinStatusUi();
    showToast(isEn ? '🔓 Privacy PIN lock removed' : '🔓 تم إلغاء قفل الرمز السري');
  });
}

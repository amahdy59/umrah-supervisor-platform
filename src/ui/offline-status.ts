import { getCurrentLanguage } from './i18n.js';
import { getStorageHealth } from './storage.js';

export const OFFLINE_PHOTO_URLS = [
  '/images/brand/sheikh-kaaba-dua.jpg',
  '/images/brand/sheikh-mostafa-avatar.jpg',
  '/images/brand/sheikh-nabawi-rawdah.jpg',
  '/images/madinah/baqi-cemetery.webp',
  '/images/madinah/mount-uhud.webp',
  '/images/madinah/nabawi-bab-salam.webp',
  '/images/madinah/nabawi-bab-uthman-25.webp',
  '/images/madinah/nabawi-rawdah.webp',
  '/images/madinah/nabawi-umbrellas.webp',
  '/images/madinah/qiblatayn-mosque.webp',
  '/images/madinah/quba-mosque.webp',
  '/images/makkah/bab-al-umrah.webp',
  '/images/makkah/gate-abdulaziz.webp',
  '/images/makkah/gate-fahd.webp',
  '/images/makkah/gate-main-entrance.webp',
  '/images/makkah/jabal-al-nour.webp',
  '/images/makkah/jabal-arafat.webp',
  '/images/makkah/jabal-thawr.webp',
  '/images/makkah/kaaba-courtyard.webp',
  '/images/makkah/kaaba-door.webp',
  '/images/makkah/king-abdullah-gate.webp',
  '/images/makkah/safa-marwah-masa.webp',
  '/images/makkah/zamzam-stations.webp',
] as const;

interface OfflineStatus { ready: boolean; cached: number; required: number }

export async function getOfflineStatus(): Promise<OfflineStatus | null> {
  if (!('serviceWorker' in navigator) || !navigator.serviceWorker.controller) return null;
  const worker = navigator.serviceWorker.controller;
  return new Promise((resolve) => {
    const channel = new MessageChannel();
    const finish = (result: OfflineStatus | null) => {
      clearTimeout(timer);
      channel.port1.close();
      resolve(result);
    };
    const timer = setTimeout(() => finish(null), 2000);
    channel.port1.onmessage = (event: MessageEvent<OfflineStatus>) => {
      const value = event.data;
      finish(value && typeof value.ready === 'boolean' && Number.isFinite(value.cached) && Number.isFinite(value.required) ? value : null);
    };
    try {
      worker.postMessage({ type: 'OFFLINE_STATUS' }, [channel.port2]);
    } catch {
      finish(null);
    }
  });
}

export async function updateOfflineSettings(): Promise<void> {
  const offline = document.getElementById('settings-offline-status');
  const storage = document.getElementById('settings-storage-status');
  if (!offline || !storage) return;
  const [status, health] = await Promise.all([getOfflineStatus(), getStorageHealth()]);
  const isEn = getCurrentLanguage() === 'en';
  offline.textContent = status?.ready
    ? (isEn ? `✅ Offline app files verified (${status.cached}/${status.required}).` : `✅ تم التحقق من ملفات التطبيق بدون إنترنت (${status.cached}/${status.required}).`)
    : (isEn ? 'Offline files are not verified yet. Keep the app online to finish installation, then check again.' : 'لم يتم التحقق من الملفات بعد. أبقِ التطبيق متصلاً لإكمال التثبيت ثم تحقّق مجدداً.');
  storage.textContent = health.backend === 'indexeddb'
    ? (isEn ? 'Device storage is available.' : 'التخزين على الجهاز متاح.')
    : (isEn ? 'Device database is unavailable. Export a backup of your saved data.' : 'قاعدة بيانات الجهاز غير متاحة. صدّر نسخة احتياطية لبياناتك.');
  if (health.usedBytesApprox !== undefined && health.quotaBytesApprox !== undefined) {
    const mb = (bytes: number) => (bytes / 1024 / 1024).toLocaleString(isEn ? 'en' : 'ar', { maximumFractionDigits: 1 });
    storage.textContent += isEn
      ? ` ${mb(health.usedBytesApprox)} MB used of about ${mb(health.quotaBytesApprox)} MB.`
      : ` المستخدم ${mb(health.usedBytesApprox)} م.ب من نحو ${mb(health.quotaBytesApprox)} م.ب.`;
  }
}

export async function cacheOfflinePhotoPack(): Promise<{ saved: number; total: number }> {
  const offline = document.getElementById('settings-offline-status');
  const btn = document.getElementById('btn-cache-offline-photos') as HTMLButtonElement | null;
  const isEn = getCurrentLanguage() === 'en';
  if (btn) btn.disabled = true;
  if (offline) {
    offline.textContent = isEn
      ? `📥 Downloading Haramain photo pack (0/${OFFLINE_PHOTO_URLS.length})…`
      : `📥 جارٍ حفظ صور الحرمين والبوابات بدون إنترنت (0/${OFFLINE_PHOTO_URLS.length})…`;
  }

  let saved = 0;
  let activeCache: Cache | null = null;
  if ('caches' in globalThis) {
    try {
      const keys = await caches.keys();
      const swKey = keys.find((k) => k.startsWith('umrah-companion-')) || 'umrah-companion-photos-v1';
      activeCache = await caches.open(swKey);
    } catch {
      activeCache = null;
    }
  }

  for (const url of OFFLINE_PHOTO_URLS) {
    try {
      const existing = activeCache ? await activeCache.match(url) : undefined;
      if (existing) {
        saved += 1;
        continue;
      }
      const res = await fetch(url);
      if (res.ok) {
        if (activeCache) await activeCache.put(url, res.clone());
        saved += 1;
      }
    } catch {
      // keep trying remaining photos
    }
  }

  await updateOfflineSettings();
  if (offline) {
    const suffix =
      saved === OFFLINE_PHOTO_URLS.length
        ? isEn
          ? ` • Photo pack saved (${saved}/${OFFLINE_PHOTO_URLS.length}).`
          : ` • تم حفظ حزمة الصور كاملة (${saved}/${OFFLINE_PHOTO_URLS.length}).`
        : isEn
          ? ` • Saved ${saved}/${OFFLINE_PHOTO_URLS.length} photos (connect online for the rest).`
          : ` • حُفظت ${saved}/${OFFLINE_PHOTO_URLS.length} صورة (اتصل بالإنترنت لإكمال الباقي).`;
    offline.textContent = `${offline.textContent || ''}${suffix}`;
  }
  if (btn) btn.disabled = false;
  return { saved, total: OFFLINE_PHOTO_URLS.length };
}

import { getCurrentLanguage } from './i18n.js';
import { getStorageHealth } from './storage.js';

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

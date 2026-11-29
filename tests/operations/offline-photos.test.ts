import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { cacheOfflinePhotoPack, updateOfflineSettings, OFFLINE_PHOTO_CACHE, OFFLINE_PHOTO_URLS } from '../../src/ui/offline-status.js';

vi.mock('../../src/ui/i18n.js', () => ({ getCurrentLanguage: () => 'en' }));
vi.mock('../../src/ui/storage.js', () => ({ getStorageHealth: async () => ({ backend: 'indexeddb' }) }));

const image = () => new Response('photo bytes', { headers: { 'Content-Type': 'image/webp' } });
const origin = 'https://example.com';
const key = (request: string | Request) => new URL(typeof request === 'string' ? request : request.url, origin).href;

class MemoryCache {
  entries = new Map<string, Response>();
  async match(request: string | Request) { return this.entries.get(key(request))?.clone(); }
  async put(request: string | Request, response: Response) { this.entries.set(key(request), response.clone()); }
  async keys() { return [...this.entries.keys()].map((url) => new Request(url)); }
}

function memoryCaches() {
  const stores = new Map<string, MemoryCache>();
  return {
    stores,
    async keys() { return [...stores.keys()]; },
    async open(name: string) {
      if (!stores.has(name)) stores.set(name, new MemoryCache());
      return stores.get(name)!;
    },
    async delete(name: string) { return stores.delete(name); },
  };
}

let status: { textContent: string };
let coreStatus: { textContent: string };
let button: { disabled: boolean };
beforeEach(() => {
  status = { textContent: '' };
  coreStatus = { textContent: '' };
  button = { disabled: false };
  vi.stubGlobal('document', { getElementById: (id: string) => id === 'settings-photo-status' ? status : id === 'settings-offline-status' ? coreStatus : id === 'settings-storage-status' ? { textContent: '' } : id === 'btn-cache-offline-photos' ? button : null });
  vi.stubGlobal('navigator', {});
});
afterEach(() => vi.unstubAllGlobals());

describe('Verified offline photo downloads', () => {
  it.each(['missing', 'denied'])('reports zero saved and avoids downloads when storage is %s', async (mode) => {
    vi.stubGlobal('caches', mode === 'missing' ? undefined : { open: async () => { throw new Error('denied'); } });
    const fetch = vi.fn(async () => image());
    vi.stubGlobal('fetch', fetch);
    expect(await cacheOfflinePhotoPack()).toEqual({ saved: 0, total: 23 });
    expect(fetch).not.toHaveBeenCalled();
    expect(status.textContent).toContain('storage is unavailable or full');
    expect(status.textContent).not.toContain('Photo pack saved');
    const result = status.textContent;
    await updateOfflineSettings();
    expect(status.textContent).toBe(result);
    expect(coreStatus.textContent).toContain('Offline files are not verified yet');
    expect(button.disabled).toBe(false);
  });

  it('verifies stored images, resumes interrupted downloads and rejects successful HTML fallbacks', async () => {
    const caches = memoryCaches();
    vi.stubGlobal('caches', caches);
    const cache = await caches.open(OFFLINE_PHOTO_CACHE);
    await cache.put(OFFLINE_PHOTO_URLS[0], image());
    const fetch = vi.fn(async (url: string) => url === OFFLINE_PHOTO_URLS[1]
      ? new Response('<html>fallback</html>', { headers: { 'Content-Type': 'text/html' } }) : image());
    vi.stubGlobal('fetch', fetch);
    expect((await cacheOfflinePhotoPack()).saved).toBe(22);
    expect(fetch).toHaveBeenCalledTimes(22);
    expect(await cache.match(OFFLINE_PHOTO_URLS[1])).toBeUndefined();
    fetch.mockImplementation(async () => image());
    fetch.mockClear();
    expect((await cacheOfflinePhotoPack()).saved).toBe(23);
    expect(fetch).toHaveBeenCalledTimes(1);
    expect(status.textContent).toContain('Photo pack saved (23/23)');
  });

  it('never counts quota failures or silently discarded writes as saved', async () => {
    const put = vi.fn(async () => { throw new Error('quota exceeded'); });
    vi.stubGlobal('caches', { open: async () => ({ match: async () => undefined, put }) });
    vi.stubGlobal('fetch', async () => image());
    expect((await cacheOfflinePhotoPack()).saved).toBe(0);
    put.mockImplementation(async () => {});
    expect((await cacheOfflinePhotoPack()).saved).toBe(0);
    expect(status.textContent).not.toContain('Photo pack saved');
    expect(button.disabled).toBe(false);
  });
});

describe('Photo preservation across app upgrades', () => {
  async function activate(caches: ReturnType<typeof memoryCaches>) {
    const listeners: Record<string, (event: unknown) => void> = {};
    const claim = vi.fn(async () => {});
    runInNewContext(readFileSync('public/sw.js', 'utf8'), {
      self: { addEventListener: (name: string, listener: (event: unknown) => void) => { listeners[name] = listener; }, location: { origin }, clients: { claim } },
      caches, URL,
    });
    const pending: Promise<unknown>[] = [];
    listeners.activate({ waitUntil: (promise: Promise<unknown>) => pending.push(promise) });
    await Promise.all(pending);
    expect(claim).toHaveBeenCalledOnce();
  }

  it('migrates legacy photos before deleting old shells and preserves the standalone pack and unrelated caches', async () => {
    const caches = memoryCaches();
    const old = await caches.open('umrah-companion-v18-old');
    await old.put(OFFLINE_PHOTO_URLS[0], image());
    await old.put('/', new Response('old app'));
    const photos = await caches.open(OFFLINE_PHOTO_CACHE);
    await photos.put(OFFLINE_PHOTO_URLS[1], image());
    await caches.open('other-app');
    await activate(caches);
    expect(await caches.keys()).toEqual([OFFLINE_PHOTO_CACHE, 'other-app']);
    expect(await photos.match(OFFLINE_PHOTO_URLS[0])).toBeDefined();
    expect(await photos.match(OFFLINE_PHOTO_URLS[1])).toBeDefined();
    expect(await photos.match('/')).toBeUndefined();
    await activate(caches);
    expect(await photos.match(OFFLINE_PHOTO_URLS[0])).toBeDefined();
  });

  it('retains old photo copies when migration cannot write to device storage', async () => {
    const caches = memoryCaches();
    const old = await caches.open('umrah-companion-photos-v1');
    await old.put(OFFLINE_PHOTO_URLS[0], image());
    const photos = await caches.open(OFFLINE_PHOTO_CACHE);
    photos.put = async () => { throw new Error('quota'); };
    await activate(caches);
    expect(await caches.keys()).toContain('umrah-companion-photos-v1');
    expect(await old.match(OFFLINE_PHOTO_URLS[0])).toBeDefined();
  });
});

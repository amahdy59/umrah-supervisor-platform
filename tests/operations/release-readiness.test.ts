import { afterEach, describe, expect, it, vi } from 'vitest';
import { DatabaseSync } from 'node:sqlite';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { resolve } from 'node:path';
import { runInNewContext } from 'node:vm';
import { OFFLINE_PHOTO_URLS } from '../../src/ui/offline-status.js';
import { isAuthorized, type D1Like } from '../../functions/_lib/auth.js';
import { onRequestPost as syncPost } from '../../functions/api/sync.js';
import { onRequestGet as badgeGet } from '../../functions/api/badge/[token].js';
import { onRequest } from '../../functions/_middleware.js';
import { cleanProfileLink, readProfileLink } from '../../src/ui/profile-link.js';
import { generateOpaqueBadgeToken } from '../../src/domain/shared-domain.js';
import { discardGroupOutbox, flushSyncOutbox } from '../../src/ui/cloud-sync.js';
import { readJsonObject } from '../../functions/_lib/request.js';
import { onRequestGet as syncGet } from '../../functions/api/sync.js';
import { matchesAtlasSearch, normalizeAtlasSearch } from '../../src/guidance/atlas-search.js';

const storage = vi.hoisted(() => new Map<string, unknown>());
vi.mock('../../src/ui/storage.js', () => ({
  idbGetJson: vi.fn(async (key: string) => structuredClone(storage.get(key) ?? null)),
  idbSetJson: vi.fn(async (key: string, value: unknown) => { storage.set(key, structuredClone(value)); return true; }),
}));

afterEach(() => { vi.unstubAllGlobals(); storage.clear(); });

describe('Release data protection', () => {
  it('limits streamed JSON by UTF-8 bytes without trusting Content-Length', async () => {
    const text = JSON.stringify({ note: 'م'.repeat(8) });
    const request = new Request('https://example.com/api/sos', { method: 'POST', headers: { 'Content-Length': '1' }, body: text });
    expect((await readJsonObject(request, 20)).error?.status).toBe(413);
    const valid = await readJsonObject<{ note: string }>(new Request('https://example.com/api/sos', { method: 'POST', body: text }), 100);
    expect(valid.value?.note).toBe('م'.repeat(8));
  });

  it.each(['null', '[]', '42', '{broken'])('rejects malformed and non-object API JSON: %s', async (body) => {
    expect((await readJsonObject(new Request('https://example.com/api/sos', { method: 'POST', body }), 100)).error?.status).toBe(400);
  });

  it('reads workspace data and its revision in one database statement', async () => {
    const prepare = vi.fn(() => ({
      bind: () => ({
        first: async <T>() => ({ id: 'g1', version: 3, updated_at: '2026-11-28', payload_json: '{"settings":{"tripTitle":"Coherent snapshot"}}' } as unknown as T),
        all: async <T>() => ({ results: [] as T[] }),
        run: async () => ({ success: true }),
      }),
      all: async <T>() => ({ results: [] as T[] }),
    }));
    const response = await syncGet({ request: new Request('https://example.com/api/sync?groupId=g1', { headers: { Authorization: 'Bearer secret' } }), env: { DB: { prepare }, SYNC_SECRET: 'secret' } });
    expect(await response.json()).toMatchObject({ version: 3, workspace: { settings: { tripTitle: 'Coherent snapshot' } } });
    expect(prepare).toHaveBeenCalledTimes(1);
  });
  it('fails closed on a bound database without a secret, allowing only explicit localhost development', () => {
    const DB = {} as D1Like;
    expect(isAuthorized(new Request('https://example.com/api/sync'), { DB })).toBe(false);
    expect(isAuthorized(new Request('https://example.com/api/sync'), { DB, ALLOW_INSECURE_LOCAL_DEV: '1' })).toBe(false);
    expect(isAuthorized(new Request('http://localhost/api/sync'), { DB, ALLOW_INSECURE_LOCAL_DEV: '1' })).toBe(true);
    expect(isAuthorized(new Request('http://localhost/api/sync'), { DB })).toBe(false);
  });

  it('imports offline fragments and legacy links, removing private data while retaining navigation', () => {
    const url = new URL('https://example.com/?tab=wallet&passport=OLD#name=Guest&passport=NEW&payPaid=500');
    expect(readProfileLink(url).get('passport')).toBe('NEW');
    expect(readProfileLink(url).get('payPaid')).toBe('500');
    expect(cleanProfileLink(url).href).toBe('https://example.com/?tab=wallet');
    expect(cleanProfileLink(new URL('https://example.com/?token=private#main-content')).href).toBe('https://example.com/#main-content');
  });

  it('generates independent opaque badge tokens and rejects legacy enumerable IDs before database access', async () => {
    const tokens = new Set(Array.from({ length: 100 }, generateOpaqueBadgeToken));
    expect(tokens.size).toBe(100);
    for (const token of tokens) expect(token).toMatch(/^[A-Za-z0-9_-]{22}$/);
    const prepare = vi.fn();
    expect((await badgeGet({ params: { token: 'grp-shaban-a-p-1' }, env: { DB: { prepare } } })).status).toBe(400);
    expect(prepare).not.toHaveBeenCalled();
  });

  it('marks Functions responses private and uncacheable', async () => {
    const result = await onRequest({ request: new Request('https://example.com/api/sync'), next: async () => Response.json({ passport: 'private' }) });
    expect(result.headers.get('Cache-Control')).toBe('no-store');
    expect(result.headers.get('Referrer-Policy')).toBe('no-referrer');
  });
});

describe('D1 conflict control against SQLite', () => {
  it('permits one concurrent writer and rejects stale and inflated revisions without changing saved data', async () => {
    const db = new DatabaseSync(':memory:');
    try {
      for (const path of ['0001_initial_edge_schema.sql', '0002_normalized_ledger_and_crm.sql']) {
        db.exec(readFileSync(`packages/database-schema/migrations/${path}`, 'utf8'));
      }
      const env = {
        SYNC_SECRET: 'test-secret',
        DB: {
          prepare(query: string) {
            const statement = db.prepare(query);
            const bound = (...values: unknown[]) => ({
              first: async () => statement.get(...values as []) ?? null,
              all: async () => ({ results: statement.all(...values as []) }),
              run: async () => { statement.run(...values as []); return { success: true }; },
            });
            return { bind: bound, all: () => bound().all() };
          },
        } as D1Like,
      };
      const push = (expectedVersion: number, tripTitle: string) => syncPost({ env, request: new Request('https://example.com/api/sync', {
        method: 'POST', headers: { Authorization: 'Bearer test-secret', 'Content-Type': 'application/json' },
        body: JSON.stringify({ groupId: 'g1', expectedVersion, workspace: { settings: { tripTitle } } }),
      }) });
      expect((await push(0, 'initial')).status).toBe(200);
      const responses = await Promise.all([push(1, 'writer A'), push(1, 'writer B')]);
      expect(responses.map((r) => r.status).sort()).toEqual([200, 409]);
      expect((await push(99, 'inflated local revision')).status).toBe(409);
      expect(db.prepare('SELECT version, trip_title FROM group_workspaces').get()).toMatchObject({ version: 2, trip_title: 'writer A' });
    } finally { db.close(); }
  });
});

describe('Offline conflict preservation', () => {
  it('retains conflicting edits and stops automatic retries', async () => {
    vi.stubGlobal('navigator', { onLine: true });
    vi.stubGlobal('localStorage', { getItem: () => 'test-secret' });
    const fetchMock = vi.fn(async () => Response.json({ serverVersion: 4 }, { status: 409 }));
    vi.stubGlobal('fetch', fetchMock);
    storage.set('umrah_cloud_sync_outbox_v1', [{ id: 'm1', groupId: 'g1', endpoint: '/api/sync', payload: { privateEdit: 'preserve' }, createdAt: '2026-11-28' }]);
    expect(await flushSyncOutbox()).toMatchObject({ mode: 'conflict', pendingCount: 1, synced: false });
    expect(await flushSyncOutbox()).toMatchObject({ mode: 'conflict', pendingCount: 1 });
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(storage.get('umrah_cloud_sync_outbox_v1')).toMatchObject([{ status: 'conflict', payload: { privateEdit: 'preserve' } }]);
    await discardGroupOutbox('g1');
    expect(storage.get('umrah_cloud_sync_outbox_v1')).toEqual([]);
  });
});

describe('Atomic service worker installation', () => {
  function worker(cache: object) {
    const listeners: Record<string, (event: unknown) => void> = {};
    const remove = vi.fn();
    runInNewContext(readFileSync('public/sw.js', 'utf8'), {
      self: { addEventListener: (name: string, listener: (event: unknown) => void) => { listeners[name] = listener; }, location: { origin: 'https://example.com' }, clients: { claim: async () => {} } },
      caches: { open: async () => cache, keys: async () => ['unrelated-app', 'umrah-companion-v17'], delete: remove },
      Request: class { constructor(public url: string) {} }, URL,
    });
    return { listeners, remove };
  }

  it('rejects incomplete required downloads', async () => {
    const { listeners } = worker({ addAll: async () => { throw new Error('download failed'); } });
    let installation!: Promise<unknown>;
    listeners.install({ waitUntil: (promise: Promise<unknown>) => { installation = promise; } });
    await expect(installation).rejects.toThrow('download failed');
  });

  it('cleans only this app’s old caches and leaves API navigations alone', async () => {
    const { listeners, remove } = worker({ keys: async () => [] });
    const promises: Promise<unknown>[] = [];
    listeners.activate({ waitUntil: (promise: Promise<unknown>) => promises.push(promise) });
    await Promise.all(promises);
    expect(remove.mock.calls).toEqual([['umrah-companion-v17']]);
    const respondWith = vi.fn();
    listeners.fetch({ request: { method: 'GET', url: 'https://example.com/api/badge/private', mode: 'navigate' }, respondWith });
    expect(respondWith).not.toHaveBeenCalled();
  });

  it('serves canonical Cloudflare shell URLs for both offline portals', async () => {
    const match = vi.fn(async (url: string) => ({ url }));
    const { listeners } = worker({ match });
    const results: Promise<unknown>[] = [];
    for (const path of ['/?tab=wallet', '/supervisor.html?tab=sos', '/supervisor']) {
      listeners.fetch({ request: { method: 'GET', url: `https://example.com${path}`, mode: 'navigate' }, respondWith: (promise: Promise<unknown>) => results.push(promise) });
    }
    expect(await Promise.all(results)).toEqual([{ url: '/' }, { url: '/supervisor' }, { url: '/supervisor' }]);
  });

  it('reports offline readiness only when every required cached file exists', async () => {
    let missing = true;
    const { listeners } = worker({ match: async (url: string) => missing && url === '/theme-init.js' ? undefined : { ok: true } });
    const postMessage = vi.fn();
    const promises: Promise<unknown>[] = [];
    const event = { data: { type: 'OFFLINE_STATUS' }, ports: [{ postMessage }], waitUntil: (promise: Promise<unknown>) => promises.push(promise) };
    listeners.message(event);
    await Promise.all(promises);
    expect(postMessage.mock.calls[0][0]).toMatchObject({ ready: false });
    missing = false;
    listeners.message(event);
    await Promise.all(promises);
    const result = postMessage.mock.calls[1][0];
    expect(result.ready).toBe(true);
    expect(result.cached).toBe(result.required);
  });
});

describe('Atlas search input', () => {
  it('matches Arabic and Persian gate numerals and ignores vowel marks', () => {
    expect(normalizeAtlasSearch(' بَاب ٧٩ ')).toBe('باب 79');
    expect(matchesAtlasSearch('۷۹', 'بوابة 79')).toBe(true);
    expect(matchesAtlasSearch('إبراهيم', 'ابراهيم')).toBe(true);
    expect(matchesAtlasSearch('gate 25', 'Gate 25: Madinah')).toBe(true);
    expect(matchesAtlasSearch('gate 25', 'Gate 79')).toBe(false);
  });
});

describe('Offline photo pack manifest', () => {
  it('lists every local /images/ file on disk without broken paths', () => {
    const publicDir = resolve(process.cwd(), 'public');
    const imagesDir = resolve(publicDir, 'images');
    const diskUrls = (readdirSync(imagesDir, { recursive: true }) as string[])
      .map((rel) => ({ rel, full: resolve(imagesDir, rel) }))
      .filter(({ full }) => statSync(full).isFile())
      .map(({ rel }) => `/images/${rel.replace(/\\/g, '/')}`)
      .sort();

    expect([...OFFLINE_PHOTO_URLS].sort()).toEqual(diskUrls);
    for (const url of OFFLINE_PHOTO_URLS) {
      expect(existsSync(resolve(publicDir, url.slice(1)))).toBe(true);
    }
  });
});

import { readFileSync, readdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { createHash, randomUUID } from 'node:crypto';

const origin = new URL(process.argv[2] || 'https://umrah-supervisor.pages.dev').origin;
const dist = resolve(import.meta.dirname, '../dist');
const secret = process.env.UMRAH_VERIFY_SECRET?.trim();
const requireAuth = process.argv.includes('--require-auth');
const failures = [];
let passed = 0;

async function check(label, run) {
  try {
    await run();
    passed++;
    console.log(`PASS ${label}`);
  } catch (error) {
    failures.push(label);
    console.error(`FAIL ${label}: ${error.message}`);
  }
}

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

const request = (path, options) => fetch(new URL(path, origin), {
  redirect: 'follow', signal: AbortSignal.timeout(20_000), ...options,
});
const digest = (value) => createHash('sha256').update(value).digest('hex');

console.log(`Verifying ${origin}`);
for (const path of ['/', '/supervisor']) {
  await check(`${path} app shell and security headers`, async () => {
    const response = await request(path);
    assert(response.status === 200, `HTTP ${response.status}`);
    const html = await response.text();
    assert(html === readFileSync(resolve(dist, path === '/' ? 'index.html' : 'supervisor.html'), 'utf8'), 'Published HTML differs from this build');
    assert(html.includes('settings-offline-status'), 'Current offline settings UI is missing');
    assert(html.includes('settings-photo-status'), 'Separate photo-save status is missing');
    assert(html.includes('id="btn-utility-menu"') && html.includes('id="utility-menu"'), 'Unified site menu is missing');
    assert(html.includes('أبشروا مع مصطفى فليفل'), 'Updated site identity is missing');
    assert(html.includes('/theme-init.js'), 'Current theme initializer is missing');
    if (path === '/') {
      assert(html.includes('id="learning-path"'), 'Learning path entry is missing');
      assert(html.includes('id="everyday-essentials"'), 'Everyday essentials entry is missing');
      assert(html.includes('id="site-welcome"'), 'Home introduction is missing');
      assert(!html.includes('id="header-trip-subtitle"'), 'Removed trip subtitle is still present');
      assert(html.includes('id="btn-toggle-welcome"'), 'Collapsible introduction is missing');
      assert(html.includes('id="tab-abshirou" class="tab-view active"'), 'Abshirou is not the default landing section');
      assert(html.includes('id="fiqh-miqat-guide"'), 'Miqat route guide is missing from Fiqh');
    }
    assert(response.headers.get('referrer-policy') === 'no-referrer', 'Referrer-Policy missing');
    assert(response.headers.get('x-content-type-options') === 'nosniff', 'nosniff header missing');
    const policy = response.headers.get('content-security-policy') || '';
    assert(policy.includes("script-src 'self';"), 'Expected script CSP missing');
    assert(policy.includes("worker-src 'self' blob:;"), 'Excel compression worker policy missing');
  });
}

await check('service worker matches the local release', async () => {
  const response = await request('/sw.js');
  assert(response.status === 200, `HTTP ${response.status}`);
  const actual = await response.text();
  assert(actual === readFileSync(resolve(dist, 'sw.js'), 'utf8'), 'Published service worker differs from this build');
  assert(!actual.includes('__BUILD_REVISION__') && !actual.includes('__VITE_BUILD_ASSETS__'), 'Unresolved build markers');
  assert(actual.includes("const PHOTO_CACHE_NAME = 'umrah-photos-v1'"), 'Persistent photo cache missing');
  assert(response.headers.get('cache-control')?.includes('no-cache'), 'Service worker should revalidate');
});

const assets = readdirSync(resolve(dist, 'assets')).filter((name) => /\.(js|css)$/.test(name));
for (let index = 0; index < assets.length; index += 4) {
  await Promise.all(assets.slice(index, index + 4).map((name) => check(`asset ${name}`, async () => {
    const response = await request(`/assets/${name}`);
    assert(response.status === 200, `HTTP ${response.status}`);
    const actual = Buffer.from(await response.arrayBuffer());
    assert(digest(actual) === digest(readFileSync(resolve(dist, 'assets', name))), 'Asset content mismatch');
  })));
}

await check('offline photo pack matches the release', async () => {
  const imageDir = resolve(dist, 'images');
  const files = readdirSync(imageDir, { recursive: true }).filter((name) => /\.(jpg|webp|png)$/i.test(name));
  for (let index = 0; index < files.length; index += 4) {
    await Promise.all(files.slice(index, index + 4).map(async (name) => {
      const response = await request(`/images/${name.replaceAll('\\', '/')}`);
      assert(response.status === 200 && response.headers.get('content-type')?.startsWith('image/'), `Invalid image response: ${name}`);
      assert(digest(Buffer.from(await response.arrayBuffer())) === digest(readFileSync(resolve(imageDir, name))), `Image content mismatch: ${name}`);
    }));
  }
  assert(files.length > 0, 'Photo pack is empty');
});

const groupId = `release-verification-${randomUUID()}`;
await check('supervisor API rejects unauthenticated requests', async () => {
  const response = await request(`/api/sync?groupId=${groupId}`);
  assert(response.status === 401, `Expected 401, received ${response.status}`);
  assert(response.headers.get('cache-control') === 'no-store', 'API response must not be cached');
});

await check('legacy enumerable badge IDs are rejected', async () => {
  const response = await request('/api/badge/legacy-group-pilgrim-id');
  assert(response.status === 400, `Expected 400, received ${response.status}`);
});

await check('public badge API is bound to D1', async () => {
  const response = await request(`/api/badge/${randomUUID().replaceAll('-', '').slice(0, 22)}`);
  const data = await response.json();
  assert(response.status === 404 && data.mode === 'd1' && data.found === false, 'Expected a missing badge from the production database');
  assert(response.headers.get('cache-control') === 'no-store', 'Badge responses must not be cached');
});

if (secret) {
  await check('authenticated API can read D1', async () => {
    const response = await request(`/api/sync?groupId=${groupId}`, { headers: { Authorization: `Bearer ${secret}` } });
    const data = await response.json();
    assert(response.status === 200 && data.mode === 'd1' && data.found === false, 'Authenticated database query failed');
  });
} else {
  if (requireAuth) await check('authenticated API can read D1', async () => { throw new Error('UMRAH_VERIFY_SECRET is required'); });
  else console.log('SKIP authenticated API probe (UMRAH_VERIFY_SECRET is not set)');
}

console.log(`${passed} checks passed; ${failures.length} failed.`);
if (failures.length) process.exitCode = 1;

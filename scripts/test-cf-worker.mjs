import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const workerPath = path.join(root, 'dist-cf', 'worker.mjs');
const assetsDir = path.join(root, 'dist-cf', 'assets');
const { default: worker } = await import(workerPath);

const ctx = {
  waitUntil() {},
  passThroughOnException() {},
};

const fakeEnv = {
  ASSETS: {
    async fetch(req) {
      return new Response(`asset:${new URL(req.url).pathname}`, { status: 200 });
    },
  },
  AUTH_SECRET: 'test-secret-for-cf-worker-verification',
  R2_ACCOUNT_ID: 'acct123',
  R2_ACCESS_KEY_ID: 'key123',
  R2_SECRET_ACCESS_KEY: 'secret123',
  R2_BUCKET_NAME: 'viewstep-bucket',
};

test('dist-cf/assets contains pre-rendered SEO, locale, WASM and 404 assets', () => {
  const required = [
    'index.html',
    'step-viewer.html',
    'pricing.html',
    'blog.html',
    'zh.html',
    'zh/step-viewer.html',
    'de.html',
    'ja.html',
    'es.html',
    'fr.html',
    'sitemap.xml',
    'robots.txt',
    'llms.txt',
    'llms-full.txt',
    '404.html',
    'wasm/occt-import-js.wasm',
    'wasm/occt-import-js.js',
    'workers/occt.worker.js',
  ];
  for (const rel of required) {
    assert.ok(fs.existsSync(path.join(assetsDir, rel)), `Missing asset: ${rel}`);
  }
  const sitemap = fs.readFileSync(path.join(assetsDir, 'sitemap.xml'), 'utf8');
  assert.match(sitemap, /https:\/\/viewstep3d\.com/);
  const llms = fs.readFileSync(path.join(assetsDir, 'llms.txt'), 'utf8');
  assert.match(llms, /ViewStep3D/);
});

test('worker redirects www and /en prefix cleanly without touching API', async () => {
  const r1 = await worker.fetch(new Request('https://www.viewstep3d.com/en/step-viewer?x=1'), fakeEnv, ctx);
  assert.equal(r1.status, 308);
  assert.equal(r1.headers.get('location'), 'https://viewstep3d.com/step-viewer?x=1');

  const r2 = await worker.fetch(new Request('https://viewstep3d.com/en'), fakeEnv, ctx);
  assert.equal(r2.status, 308);
  assert.equal(r2.headers.get('location'), 'https://viewstep3d.com/');

  const r3 = await worker.fetch(new Request('https://viewstep3d.com/en/pricing'), fakeEnv, ctx);
  assert.equal(r3.status, 308);
  assert.equal(r3.headers.get('location'), 'https://viewstep3d.com/pricing');

  const r4 = await worker.fetch(new Request('https://viewstep3d.com/jpeg-to-stl'), fakeEnv, ctx);
  assert.equal(r4.status, 301);
  assert.equal(r4.headers.get('location'), 'https://viewstep3d.com/png-to-stl');

  const r5 = await worker.fetch(
    new Request('https://viewstep3d.com/blog/what-is-a-glb-file-gltf-explained'),
    fakeEnv,
    ctx
  );
  assert.equal(r5.status, 301);
  assert.equal(r5.headers.get('location'), 'https://viewstep3d.com/glb-viewer');
});

test('worker handles /api/config/public, /api/auth/*, /api/upload/presign, and 404/405', async () => {
  const dataDir = path.join(root, '.data');
  const hadData = fs.existsSync(dataDir);
  try {
    const pub = await worker.fetch(new Request('https://viewstep3d.com/api/config/public'), fakeEnv, ctx);
    assert.equal(pub.status, 200);
    assert.match(pub.headers.get('cache-control') || '', /s-maxage=3600/);
    const pubJson = await pub.json();
    assert.ok('affiliateQuoteUrl' in pubJson);
    assert.ok('gaMeasurementId' in pubJson);

    const meAnon = await worker.fetch(
      new Request('https://viewstep3d.com/api/auth/me', {
        headers: { Cookie: 'vs_logged_in=1' },
      }),
      fakeEnv,
      ctx
    );
    assert.equal(meAnon.status, 200);
    assert.deepEqual(await meAnon.json(), { user: null });
    assert.match(meAnon.headers.get('set-cookie') || '', /vs_logged_in=.*Max-Age=0/);

    const email = `cf_test_${Date.now()}@example.com`;
    const reg = await worker.fetch(
      new Request('https://viewstep3d.com/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password: 'Password123!', name: 'Tester' }),
      }),
      fakeEnv,
      ctx
    );
    assert.equal(reg.status, 200);
    const setCookie = reg.headers.get('set-cookie') || '';
    const sessionMatch = setCookie.match(/stepcraft_session=([^;]+)/);
    assert.ok(sessionMatch, 'register should issue stepcraft_session cookie');
    assert.match(setCookie, /vs_logged_in=1/);

    const logout = await worker.fetch(
      new Request('https://viewstep3d.com/api/auth/logout', { method: 'POST' }),
      fakeEnv,
      ctx
    );
    assert.equal(logout.status, 200);
    assert.match(logout.headers.get('set-cookie') || '', /vs_logged_in=.*Max-Age=0/);

    const meAuth = await worker.fetch(
      new Request('https://viewstep3d.com/api/auth/me?lite=1', {
        headers: { Cookie: `stepcraft_session=${sessionMatch[1]}` },
      }),
      fakeEnv,
      ctx
    );
    assert.equal(meAuth.status, 200);
    const meJson = await meAuth.json();
    assert.equal(meJson.user.email, email);

    const presignAnon = await worker.fetch(
      new Request('https://viewstep3d.com/api/upload/presign', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ filename: 'part.png', contentType: 'image/png' }),
      }),
      fakeEnv,
      ctx
    );
    assert.equal(presignAnon.status, 401);

    const presign = await worker.fetch(
      new Request('https://viewstep3d.com/api/upload/presign', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Cookie: `stepcraft_session=${sessionMatch[1]}`,
        },
        body: JSON.stringify({ filename: 'part.png', contentType: 'image/png' }),
      }),
      fakeEnv,
      ctx
    );
    assert.equal(presign.status, 200);
    const presignJson = await presign.json();
    assert.equal(presignJson.mode, 'r2');
    assert.match(presignJson.uploadUrl, /^https:\/\/acct123\.r2\.cloudflarestorage\.com\/viewstep-bucket\//);
    assert.match(presignJson.uploadUrl, /X-Amz-Algorithm=AWS4-HMAC-SHA256/);
    assert.match(presignJson.uploadUrl, /X-Amz-Signature=[a-f0-9]{64}/);
    assert.ok(presignJson.accessUrl, 'presign should return accessUrl for AI upstream');

    const notFound = await worker.fetch(new Request('https://viewstep3d.com/api/nonexistent'), fakeEnv, ctx);
    assert.equal(notFound.status, 404);

    const badMethod = await worker.fetch(new Request('https://viewstep3d.com/api/auth/login'), fakeEnv, ctx);
    assert.equal(badMethod.status, 405);

    // Verify expired processing job auto-refunds once without double-refund
    const dbFile = path.join(dataDir, 'stepcraft-db.json');
    const state = JSON.parse(fs.readFileSync(dbFile, 'utf8'));
    const userId = meJson.user.id;
    state.jobs.unshift({
      id: 'stuck-fal-job',
      userId,
      jobType: 'image_to_3d',
      provider: 'fal',
      status: 'processing',
      costCredits: 10,
      isUnlocked: false,
      createdAt: Date.now() - 20 * 60 * 1000,
      updatedAt: Date.now() - 20 * 60 * 1000,
    });
    fs.writeFileSync(dbFile, JSON.stringify(state, null, 2));
    delete globalThis.__stepcraftDb;

    const statusRes1 = await worker.fetch(
      new Request('https://viewstep3d.com/api/ai/job-status?jobId=stuck-fal-job', {
        headers: { Cookie: `stepcraft_session=${sessionMatch[1]}` },
      }),
      fakeEnv,
      ctx
    );
    assert.equal(statusRes1.status, 200);
    const s1 = await statusRes1.json();
    assert.equal(s1.job.status, 'failed');
    assert.equal(s1.credits, 30);

    const statusRes2 = await worker.fetch(
      new Request('https://viewstep3d.com/api/ai/job-status?jobId=stuck-fal-job', {
        headers: { Cookie: `stepcraft_session=${sessionMatch[1]}` },
      }),
      fakeEnv,
      ctx
    );
    const s2 = await statusRes2.json();
    assert.equal(s2.credits, 30);

    // First user in fresh DB is admin: verify GA4 Measurement ID validation & dynamic public config
    const badGa = await worker.fetch(
      new Request('https://viewstep3d.com/api/admin/config', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Cookie: `stepcraft_session=${sessionMatch[1]}`,
        },
        body: JSON.stringify({ gaMeasurementId: 'INVALID-ID' }),
      }),
      fakeEnv,
      ctx
    );
    assert.equal(badGa.status, 400);

    const saveGa = await worker.fetch(
      new Request('https://viewstep3d.com/api/admin/config', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Cookie: `stepcraft_session=${sessionMatch[1]}`,
        },
        body: JSON.stringify({ gaMeasurementId: 'G-TEST123456' }),
      }),
      fakeEnv,
      ctx
    );
    assert.equal(saveGa.status, 200);

    const pubAfter = await worker.fetch(new Request('https://viewstep3d.com/api/config/public'), fakeEnv, ctx);
    const pubAfterJson = await pubAfter.json();
    assert.equal(pubAfterJson.gaMeasurementId, 'G-TEST123456');
  } finally {
    if (!hadData && fs.existsSync(dataDir)) {
      fs.rmSync(dataDir, { recursive: true, force: true });
    }
  }
});

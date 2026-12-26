import test from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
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
    '_headers',
  ];
  for (const rel of required) {
    assert.ok(fs.existsSync(path.join(assetsDir, rel)), `Missing asset: ${rel}`);
  }
  const headersFile = fs.readFileSync(path.join(assetsDir, '_headers'), 'utf8');
  assert.match(headersFile, /Strict-Transport-Security:/);
  assert.match(headersFile, /X-Content-Type-Options:\s*nosniff/);
  assert.match(headersFile, /Referrer-Policy:/);
  assert.match(headersFile, /X-Frame-Options:\s*SAMEORIGIN/);

  const titleChecks = [
    ['login.html', /<title>Sign In \| ViewStep3D<\/title>/],
    ['dashboard.html', /<title>Dashboard \| ViewStep3D<\/title>/],
    ['admin.html', /<title>Admin \| ViewStep3D<\/title>/],
    ['view-step-file-online.html', /<title>View STEP File Online Free Without CAD Software \(\.STEP &amp; \.STP\) \| ViewStep3D<\/title>/],
    ['blender-step-converter.html', /<title>STEP to Blender Converter — Import \.STEP\/\.STP Free \| ViewStep3D<\/title>/],
    ['blog/how-to-open-step-file-in-autocad.html', /<title>How to Open STEP Files in AutoCAD \(or Free Online\) \| ViewStep3D<\/title>/],
  ];
  for (const [rel, re] of titleChecks) {
    const html = fs.readFileSync(path.join(assetsDir, rel), 'utf8');
    assert.match(html, re, `Unexpected <title> in ${rel}`);
  }
  for (const noindexRel of [
    'dashboard.html',
    'admin.html',
    'login.html',
    'de/login.html',
    'zh/step-viewer.html',
    'de/pricing.html',
  ]) {
    const html = fs.readFileSync(path.join(assetsDir, noindexRel), 'utf8');
    assert.match(html, /name="robots"\s+content="noindex,/i, `Missing noindex in ${noindexRel}`);
  }
  const zhStepHtml = fs.readFileSync(path.join(assetsDir, 'zh/step-viewer.html'), 'utf8');
  assert.match(zhStepHtml, /rel="canonical"\s+href="https:\/\/viewstep3d\.com\/step-viewer"/);
  const enStepHtml = fs.readFileSync(path.join(assetsDir, 'step-viewer.html'), 'utf8');
  assert.doesNotMatch(enStepHtml, /hrefLang="zh"/i, 'English tool page should not emit hreflang to noindex locale');
  const aiRenderHtml = fs.readFileSync(path.join(assetsDir, 'ai/ai-render.html'), 'utf8');
  assert.match(aiRenderHtml, /Anodized Aluminum/);
  assert.match(aiRenderHtml, /Matte Polymer/);
  assert.match(aiRenderHtml, /CNC Titanium/);
  assert.doesNotMatch(aiRenderHtml, /Preset 1/);

  const zhHomeHtml = fs.readFileSync(path.join(assetsDir, 'zh.html'), 'utf8');
  assert.doesNotMatch(
    zhHomeHtml,
    /href="\/zh\/[^"]+"/,
    'Localized homepage should not link to noindex /zh/* inner pages'
  );
  const sitemap = fs.readFileSync(path.join(assetsDir, 'sitemap.xml'), 'utf8');
  assert.match(sitemap, /https:\/\/viewstep3d\.com/);
  for (const consolidated of [
    'stp-viewer',
    'stp-to-stl',
    'stp-to-obj',
    'stp-to-glb',
    'igs-viewer',
    'png-to-stl',
    'online-3d-viewer',
    'view-step-without-cad',
  ]) {
    assert.doesNotMatch(
      sitemap,
      new RegExp(`<loc>https://viewstep3d\\.com/(?:[a-z]{2}/)?${consolidated}</loc>`),
      `Consolidated slug still present in sitemap: ${consolidated}`
    );
  }
  assert.doesNotMatch(
    sitemap,
    /<loc>https:\/\/viewstep3d\.com\/(?:de|ja|zh|es|fr)\/.+<\/loc>/,
    'Non-English inner pages should not be listed in sitemap'
  );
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
  assert.equal(r4.headers.get('location'), 'https://viewstep3d.com/image-to-stl');

  const r5 = await worker.fetch(
    new Request('https://viewstep3d.com/blog/what-is-a-glb-file-gltf-explained'),
    fakeEnv,
    ctx
  );
  assert.equal(r5.status, 301);
  assert.equal(r5.headers.get('location'), 'https://viewstep3d.com/glb-viewer');

  const r6 = await worker.fetch(new Request('http://viewstep3d.com/step-viewer'), fakeEnv, ctx);
  assert.equal(r6.status, 301);
  assert.equal(r6.headers.get('location'), 'https://viewstep3d.com/step-viewer');

  const r7 = await worker.fetch(new Request('https://viewstep3d.com/de/jpeg-to-stl'), fakeEnv, ctx);
  assert.equal(r7.status, 301);
  assert.equal(r7.headers.get('location'), 'https://viewstep3d.com/de/image-to-stl');

  const consolidatedRedirects = [
    ['https://viewstep3d.com/stp-viewer', 'https://viewstep3d.com/step-viewer'],
    ['https://viewstep3d.com/stp-viewer/', 'https://viewstep3d.com/step-viewer'],
    ['https://viewstep3d.com/de/stp-viewer', 'https://viewstep3d.com/de/step-viewer'],
    ['https://viewstep3d.com/de/stp-viewer/', 'https://viewstep3d.com/de/step-viewer'],
    ['https://viewstep3d.com/stp-to-stl', 'https://viewstep3d.com/step-to-stl'],
    ['https://viewstep3d.com/stp-to-obj', 'https://viewstep3d.com/step-to-obj'],
    ['https://viewstep3d.com/stp-to-glb', 'https://viewstep3d.com/step-to-glb'],
    ['https://viewstep3d.com/igs-viewer', 'https://viewstep3d.com/iges-viewer'],
    ['https://viewstep3d.com/png-to-stl', 'https://viewstep3d.com/image-to-stl'],
    ['https://viewstep3d.com/es/png-to-stl', 'https://viewstep3d.com/es/image-to-stl'],
    ['https://viewstep3d.com/online-3d-viewer', 'https://viewstep3d.com/cad-viewer'],
    ['https://viewstep3d.com/3d-visualizer', 'https://viewstep3d.com/cad-viewer'],
    ['https://viewstep3d.com/view-step-without-cad', 'https://viewstep3d.com/view-step-file-online'],
    ['https://viewstep3d.com/ja/view-step-without-cad', 'https://viewstep3d.com/ja/view-step-file-online'],
    ['https://viewstep3d.com/zh/blog/fix-non-manifold-edges-and-watertight-stl-online', 'https://viewstep3d.com/stl-repair'],
    ['https://viewstep3d.com/zh/blog/fix-non-manifold-edges-and-watertight-stl-online/', 'https://viewstep3d.com/stl-repair'],
    ['https://viewstep3d.com/es/blog/what-is-a-glb-file-gltf-explained', 'https://viewstep3d.com/glb-viewer'],
    ['https://viewstep3d.com/fr/blog/sharecad-and-autodesk-viewer-alternatives', 'https://viewstep3d.com/step-viewer'],
  ];
  for (const [fromUrl, toUrl] of consolidatedRedirects) {
    const res = await worker.fetch(new Request(fromUrl), fakeEnv, ctx);
    assert.equal(res.status, 301, `Expected 301 for ${fromUrl}`);
    assert.equal(res.headers.get('location'), toUrl, `Unexpected target for ${fromUrl}`);
  }
});

test('worker handles /api/config/public, /api/auth/*, /api/upload/presign, and 404/405', async () => {
  const dataDir = path.join(root, '.data');
  const hadData = fs.existsSync(dataDir);
  try {
    const pub = await worker.fetch(new Request('https://viewstep3d.com/api/config/public'), fakeEnv, ctx);
    assert.equal(pub.status, 200);
    assert.match(pub.headers.get('cache-control') || '', /s-maxage=3600/);
    for (const secHdr of [
      'strict-transport-security',
      'x-content-type-options',
      'referrer-policy',
      'x-frame-options',
    ]) {
      assert.ok(pub.headers.get(secHdr), `Missing security header ${secHdr} on /api/config/public`);
    }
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
    assert.equal(notFound.headers.get('x-content-type-options'), 'nosniff');

    const badMethod = await worker.fetch(new Request('https://viewstep3d.com/api/auth/login'), fakeEnv, ctx);
    assert.equal(badMethod.status, 405);
    assert.equal(badMethod.headers.get('x-frame-options'), 'SAMEORIGIN');

    // Checkout without any configured payment gateway must return 503 (never demo free grant)
    const chkRes = await worker.fetch(
      new Request('https://viewstep3d.com/api/billing/checkout', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Cookie: `stepcraft_session=${sessionMatch[1]}`,
        },
        body: JSON.stringify({ plan: 'pro' }),
      }),
      fakeEnv,
      ctx
    );
    assert.equal(chkRes.status, 503);

    // Webhook security gates
    const aiNoAuth = await worker.fetch(
      new Request('https://viewstep3d.com/api/webhooks/ai-provider', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ jobId: 'any', status: 'completed' }),
      }),
      fakeEnv,
      ctx
    );
    assert.equal(aiNoAuth.status, 401);

    const testJobId = 'wh-hmac-job-1';
    const validHmac = crypto
      .createHmac('sha256', fakeEnv.AUTH_SECRET)
      .update(testJobId)
      .digest('hex');

    const aiPrivateUrl = await worker.fetch(
      new Request(
        `https://viewstep3d.com/api/webhooks/ai-provider?jobId=${testJobId}&token=${validHmac}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ status: 'completed', previewUrl: 'http://127.0.0.1/ssrf.glb' }),
        }
      ),
      fakeEnv,
      ctx
    );
    assert.equal(aiPrivateUrl.status, 400);

    const aiUnknownJob = await worker.fetch(
      new Request(
        `https://viewstep3d.com/api/webhooks/ai-provider?jobId=${testJobId}&token=${validHmac}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ status: 'completed', previewUrl: 'https://cdn.example.com/a.glb' }),
        }
      ),
      fakeEnv,
      ctx
    );
    assert.equal(aiUnknownJob.status, 404);

    const prevLemonSecret = process.env.LEMONSQUEEZY_WEBHOOK_SECRET;
    delete process.env.LEMONSQUEEZY_WEBHOOK_SECRET;
    try {
      const lemonUnconfigured = await worker.fetch(
        new Request('https://viewstep3d.com/api/webhooks/payment', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ userId: meJson.user.id, plan: 'pro' }),
        }),
        fakeEnv,
        ctx
      );
      assert.equal(lemonUnconfigured.status, 503);
    } finally {
      if (prevLemonSecret !== undefined) process.env.LEMONSQUEEZY_WEBHOOK_SECRET = prevLemonSecret;
    }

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

    // Upgraded Admin APIs: overview details, credit adjustment ledger, self-demotion guard, job refund idempotency
    const adminDetailsRes = await worker.fetch(
      new Request('https://viewstep3d.com/api/admin/config?include=details', {
        headers: { Cookie: `stepcraft_session=${sessionMatch[1]}` },
      }),
      fakeEnv,
      ctx
    );
    assert.equal(adminDetailsRes.status, 200);
    const adminDetails = await adminDetailsRes.json();
    assert.equal(adminDetails.currentAdminId, userId);
    assert.ok(Array.isArray(adminDetails.jobs));
    assert.ok(Array.isArray(adminDetails.orders));
    assert.ok(Array.isArray(adminDetails.subscriptions));
    assert.ok(Array.isArray(adminDetails.ledger));
    assert.equal(typeof adminDetails.stats.newUsers7d, 'number');
    assert.equal(typeof adminDetails.config.hasWaffoWebhookPublicKey, 'boolean');

    // Self-demotion guard
    const selfDemote = await worker.fetch(
      new Request('https://viewstep3d.com/api/admin/users', {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Cookie: `stepcraft_session=${sessionMatch[1]}`,
        },
        body: JSON.stringify({ userId, role: 'user' }),
      }),
      fakeEnv,
      ctx
    );
    assert.equal(selfDemote.status, 400);

    // Credit adjustment writes audit ledger entry
    const adjRes = await worker.fetch(
      new Request('https://viewstep3d.com/api/admin/users', {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Cookie: `stepcraft_session=${sessionMatch[1]}`,
        },
        body: JSON.stringify({ userId, addCredits: 25, note: 'vip-bonus' }),
      }),
      fakeEnv,
      ctx
    );
    assert.equal(adjRes.status, 200);
    const detailRes = await worker.fetch(
      new Request(`https://viewstep3d.com/api/admin/users?userId=${userId}`, {
        headers: { Cookie: `stepcraft_session=${sessionMatch[1]}` },
      }),
      fakeEnv,
      ctx
    );
    assert.equal(detailRes.status, 200);
    const detailJson = await detailRes.json();
    assert.ok(
      detailJson.ledger.some((l) => l.reason === 'admin_adjust' && l.delta === 25 && l.refId === 'vip-bonus'),
      'admin credit adjustment must be logged in credit_ledger'
    );

    // Admin job refund: succeeds once, rejects duplicate refund
    const dbForRefund = JSON.parse(fs.readFileSync(dbFile, 'utf8'));
    dbForRefund.jobs.unshift({
      id: 'admin-refund-job-1',
      userId,
      jobType: 'ai_render',
      provider: 'openai',
      status: 'failed',
      costCredits: 5,
      isUnlocked: false,
      createdAt: Date.now(),
      updatedAt: Date.now(),
    });
    fs.writeFileSync(dbFile, JSON.stringify(dbForRefund, null, 2));
    delete globalThis.__stepcraftDb;

    const refund1 = await worker.fetch(
      new Request('https://viewstep3d.com/api/admin/jobs', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Cookie: `stepcraft_session=${sessionMatch[1]}`,
        },
        body: JSON.stringify({ action: 'refund', jobId: 'admin-refund-job-1' }),
      }),
      fakeEnv,
      ctx
    );
    assert.equal(refund1.status, 200);
    const refund2 = await worker.fetch(
      new Request('https://viewstep3d.com/api/admin/jobs', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Cookie: `stepcraft_session=${sessionMatch[1]}`,
        },
        body: JSON.stringify({ action: 'refund', jobId: 'admin-refund-job-1' }),
      }),
      fakeEnv,
      ctx
    );
    assert.equal(refund2.status, 400);

    // When falApiKey is configured, image_to_3d without a valid inputUrl must return 400 (never silently charge for mock)
    const saveFal = await worker.fetch(
      new Request('https://viewstep3d.com/api/admin/config', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Cookie: `stepcraft_session=${sessionMatch[1]}`,
        },
        body: JSON.stringify({ falApiKey: 'fal-test-key' }),
      }),
      fakeEnv,
      ctx
    );
    assert.equal(saveFal.status, 200);
    const missingImgRes = await worker.fetch(
      new Request('https://viewstep3d.com/api/ai/create-job', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Cookie: `stepcraft_session=${sessionMatch[1]}`,
        },
        body: JSON.stringify({
          jobType: 'image_to_3d',
          prompt: 'Watertight mechanical bracket',
          rightsConfirmed: true,
        }),
      }),
      fakeEnv,
      ctx
    );
    assert.equal(missingImgRes.status, 400);

    // Download endpoint preserves .glb filename when model is glTF binary (never misnames GLB as .stl)
    const dbForDl = JSON.parse(fs.readFileSync(dbFile, 'utf8'));
    dbForDl.jobs.unshift({
      id: 'glb-download-job-1',
      userId,
      jobType: 'image_to_3d',
      provider: 'fal',
      status: 'completed',
      costCredits: 10,
      previewUrl: 'data:model/gltf-binary;base64,Z2xURg==',
      isUnlocked: true,
      createdAt: Date.now(),
      updatedAt: Date.now(),
    });
    fs.writeFileSync(dbFile, JSON.stringify(dbForDl, null, 2));
    delete globalThis.__stepcraftDb;

    const dlRes = await worker.fetch(
      new Request('https://viewstep3d.com/api/download?jobId=glb-download-job-1', {
        headers: { Cookie: `stepcraft_session=${sessionMatch[1]}` },
      }),
      fakeEnv,
      ctx
    );
    assert.equal(dlRes.status, 200);
    assert.match(dlRes.headers.get('content-disposition') || '', /filename="viewstep3d-glb-download-job-1\.glb"/);

    // AI webhook failed status triggers refund via valid HMAC token
    const dbAfter = JSON.parse(fs.readFileSync(dbFile, 'utf8'));
    const creditsBeforeWebhookFail = dbAfter.users.find((u) => u.id === userId).topupCredits;
    dbAfter.jobs.unshift({
      id: 'wh-fail-refund-job',
      userId,
      jobType: 'image_to_3d',
      provider: 'fal',
      status: 'processing',
      costCredits: 10,
      isUnlocked: false,
      createdAt: Date.now(),
      updatedAt: Date.now(),
    });
    fs.writeFileSync(dbFile, JSON.stringify(dbAfter, null, 2));
    delete globalThis.__stepcraftDb;

    const failHmac = crypto
      .createHmac('sha256', fakeEnv.AUTH_SECRET)
      .update('wh-fail-refund-job')
      .digest('hex');
    const aiFailRes = await worker.fetch(
      new Request(
        `https://viewstep3d.com/api/webhooks/ai-provider?jobId=wh-fail-refund-job&token=${failHmac}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ status: 'failed' }),
        }
      ),
      fakeEnv,
      ctx
    );
    assert.equal(aiFailRes.status, 200);
    const aiFailJson = await aiFailRes.json();
    assert.equal(aiFailJson.refunded, true);
    const dbAfterRefund = JSON.parse(fs.readFileSync(dbFile, 'utf8'));
    assert.equal(
      dbAfterRefund.users.find((u) => u.id === userId).topupCredits,
      creditsBeforeWebhookFail + 10
    );

    // PayPal webhook without paypalWebhookId must return 503
    const savePp = await worker.fetch(
      new Request('https://viewstep3d.com/api/admin/config', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Cookie: `stepcraft_session=${sessionMatch[1]}`,
        },
        body: JSON.stringify({ paypalClientId: 'pp_id', paypalClientSecret: 'pp_sec' }),
      }),
      fakeEnv,
      ctx
    );
    assert.equal(savePp.status, 200);
    const ppNoWhId = await worker.fetch(
      new Request('https://viewstep3d.com/api/billing/paypal/webhook', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ event_type: 'PAYMENT.SALE.COMPLETED' }),
      }),
      fakeEnv,
      ctx
    );
    assert.equal(ppNoWhId.status, 503);

    // Login rate limiting: 11th attempt from same IP+email returns 429
    for (let i = 0; i < 10; i++) {
      const lr = await worker.fetch(
        new Request('https://viewstep3d.com/api/auth/login', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'cf-connecting-ip': '203.0.113.99',
          },
          body: JSON.stringify({ email, password: 'WrongPassword!' }),
        }),
        fakeEnv,
        ctx
      );
      assert.equal(lr.status, 401);
    }
    const lrBlocked = await worker.fetch(
      new Request('https://viewstep3d.com/api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'cf-connecting-ip': '203.0.113.99',
        },
        body: JSON.stringify({ email, password: 'WrongPassword!' }),
      }),
      fakeEnv,
      ctx
    );
    assert.equal(lrBlocked.status, 429);
  } finally {
    if (!hadData && fs.existsSync(dataDir)) {
      fs.rmSync(dataDir, { recursive: true, force: true });
    }
  }
});

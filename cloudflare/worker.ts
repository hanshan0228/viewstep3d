import {
  NextRequest,
  NextResponse,
  runWithCloudflareContext,
  type ExecutionContext,
} from './next-shim';

import * as adminConfig from '../src/app/api/admin/config/route';
import * as adminJobs from '../src/app/api/admin/jobs/route';
import * as adminPaypalProvision from '../src/app/api/admin/paypal/provision/route';
import * as adminTestProvider from '../src/app/api/admin/test-provider/route';
import * as adminUsers from '../src/app/api/admin/users/route';
import * as adminWaffoProvision from '../src/app/api/admin/waffo/provision/route';
import * as aiCadParametric from '../src/app/api/ai/cad-parametric/route';
import * as aiCreateJob from '../src/app/api/ai/create-job/route';
import * as aiJobStatus from '../src/app/api/ai/job-status/route';
import * as authGoogle from '../src/app/api/auth/google/route';
import * as authGoogleCallback from '../src/app/api/auth/google/callback/route';
import * as authLogin from '../src/app/api/auth/login/route';
import * as authLogout from '../src/app/api/auth/logout/route';
import * as authMe from '../src/app/api/auth/me/route';
import * as authRegister from '../src/app/api/auth/register/route';
import * as billingCheckout from '../src/app/api/billing/checkout/route';
import * as billingPaypalCapture from '../src/app/api/billing/paypal/capture/route';
import * as billingPaypalSubReturn from '../src/app/api/billing/paypal/subscription-return/route';
import * as billingPaypalWebhook from '../src/app/api/billing/paypal/webhook/route';
import * as billingSubscription from '../src/app/api/billing/subscription/route';
import * as configPublic from '../src/app/api/config/public/route';
import * as downloadRoute from '../src/app/api/download/route';
import * as uploadPresign from '../src/app/api/upload/presign/route';
import * as webhookAiProvider from '../src/app/api/webhooks/ai-provider/route';
import * as webhookPayment from '../src/app/api/webhooks/payment/route';
import * as webhookWaffo from '../src/app/api/webhooks/waffo/route';

type Handler = (req: never) => Promise<Response> | Response;
type RouteModule = Partial<Record<'GET' | 'POST' | 'PATCH' | 'PUT' | 'DELETE', Handler>>;

const API_ROUTES = {
  '/api/admin/config': adminConfig,
  '/api/admin/jobs': adminJobs,
  '/api/admin/paypal/provision': adminPaypalProvision,
  '/api/admin/test-provider': adminTestProvider,
  '/api/admin/users': adminUsers,
  '/api/admin/waffo/provision': adminWaffoProvision,
  '/api/ai/cad-parametric': aiCadParametric,
  '/api/ai/create-job': aiCreateJob,
  '/api/ai/job-status': aiJobStatus,
  '/api/auth/google': authGoogle,
  '/api/auth/google/callback': authGoogleCallback,
  '/api/auth/login': authLogin,
  '/api/auth/logout': authLogout,
  '/api/auth/me': authMe,
  '/api/auth/register': authRegister,
  '/api/billing/checkout': billingCheckout,
  '/api/billing/paypal/capture': billingPaypalCapture,
  '/api/billing/paypal/subscription-return': billingPaypalSubReturn,
  '/api/billing/paypal/webhook': billingPaypalWebhook,
  '/api/billing/subscription': billingSubscription,
  '/api/config/public': configPublic,
  '/api/download': downloadRoute,
  '/api/upload/presign': uploadPresign,
  '/api/webhooks/ai-provider': webhookAiProvider,
  '/api/webhooks/payment': webhookPayment,
  '/api/webhooks/waffo': webhookWaffo,
} as unknown as Record<string, RouteModule>;

const LEGACY_REDIRECTS: Record<string, string> = {
  '/jpeg-to-stl': '/image-to-stl',
  '/png-to-stl': '/image-to-stl',
  '/3d-visualizer': '/cad-viewer',
  '/online-3d-viewer': '/cad-viewer',
  '/stp-viewer': '/step-viewer',
  '/stp-to-stl': '/step-to-stl',
  '/stp-to-obj': '/step-to-obj',
  '/stp-to-glb': '/step-to-glb',
  '/igs-viewer': '/iges-viewer',
  '/view-step-without-cad': '/view-step-file-online',
  '/3mf-to-obj': '/3mf-to-stl',
  '/glb-to-obj': '/glb-to-stl',
  '/iges-to-glb': '/iges-to-stl',
  '/iges-to-obj': '/iges-to-stl',
  '/blog/fix-non-manifold-edges-and-watertight-stl-online': '/stl-repair',
  '/blog/sharecad-and-autodesk-viewer-alternatives': '/step-viewer',
  '/blog/what-are-stl-files-3d-printing-guide': '/stl-viewer',
  '/blog/what-is-a-glb-file-gltf-explained': '/glb-viewer',
};

const LOCALIZED_LEGACY_BLOGS: Record<string, string> = {
  'fix-non-manifold-edges-and-watertight-stl-online': '/stl-repair',
  'sharecad-and-autodesk-viewer-alternatives': '/step-viewer',
  'what-are-stl-files-3d-printing-guide': '/stl-viewer',
  'what-is-a-glb-file-gltf-explained': '/glb-viewer',
};

const LOCALIZED_LEGACY_SLUGS: Record<string, string> = {
  'jpeg-to-stl': 'image-to-stl',
  'png-to-stl': 'image-to-stl',
  '3d-visualizer': 'cad-viewer',
  'online-3d-viewer': 'cad-viewer',
  'stp-viewer': 'step-viewer',
  'stp-to-stl': 'step-to-stl',
  'stp-to-obj': 'step-to-obj',
  'stp-to-glb': 'step-to-glb',
  'igs-viewer': 'iges-viewer',
  'view-step-without-cad': 'view-step-file-online',
  '3mf-to-obj': '3mf-to-stl',
  'glb-to-obj': 'glb-to-stl',
  'iges-to-glb': 'iges-to-stl',
  'iges-to-obj': 'iges-to-stl',
};

interface WorkerEnv extends Record<string, unknown> {
  ASSETS?: { fetch: (req: Request) => Promise<Response> };
}

function withSecurityHeaders(resp: Response): Response {
  const headers = new Headers(resp.headers);
  headers.set('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
  headers.set('X-Content-Type-Options', 'nosniff');
  headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
  headers.set('X-Frame-Options', 'SAMEORIGIN');
  return new Response(resp.body, {
    status: resp.status,
    statusText: resp.statusText,
    headers,
  });
}

export default {
  async fetch(request: Request, env: WorkerEnv, ctx: ExecutionContext): Promise<Response> {
    const url = new URL(request.url);
    const host = (request.headers.get('host') || url.hostname || '').toLowerCase();

    if (url.protocol === 'http:' && (host === 'viewstep3d.com' || host === 'www.viewstep3d.com')) {
      url.protocol = 'https:';
      url.hostname = 'viewstep3d.com';
      url.port = '';
      if (url.pathname === '/en' || url.pathname.startsWith('/en/')) {
        url.pathname = url.pathname.slice(3) || '/';
      }
      return Response.redirect(url.href, 301);
    }

    if (host === 'www.viewstep3d.com') {
      url.protocol = 'https:';
      url.hostname = 'viewstep3d.com';
      url.port = '';
      if (url.pathname === '/en' || url.pathname.startsWith('/en/')) {
        url.pathname = url.pathname.slice(3) || '/';
      }
      return Response.redirect(url.href, 308);
    }

    if (url.pathname === '/en' || url.pathname.startsWith('/en/')) {
      url.pathname = url.pathname.slice(3) || '/';
      return Response.redirect(url.href, 308);
    }

    const localizedLegacyBlog = url.pathname.match(/^\/(de|ja|zh|es|fr)\/blog\/([a-z0-9-]+)\/?$/);
    if (localizedLegacyBlog && LOCALIZED_LEGACY_BLOGS[localizedLegacyBlog[2]]) {
      const targetPath = LOCALIZED_LEGACY_BLOGS[localizedLegacyBlog[2]];
      return Response.redirect(`${url.origin}${targetPath}${url.search}`, 301);
    }

    const localizedLegacy = url.pathname.match(/^\/(de|ja|zh|es|fr)\/([a-z0-9-]+)\/?$/);
    if (localizedLegacy && LOCALIZED_LEGACY_SLUGS[localizedLegacy[2]]) {
      const targetSlug = LOCALIZED_LEGACY_SLUGS[localizedLegacy[2]];
      return Response.redirect(`${url.origin}/${localizedLegacy[1]}/${targetSlug}${url.search}`, 301);
    }

    const cleanPath =
      url.pathname.length > 1 && url.pathname.endsWith('/')
        ? url.pathname.slice(0, -1)
        : url.pathname;
    const legacyTarget = LEGACY_REDIRECTS[cleanPath];
    if (legacyTarget) {
      return Response.redirect(`${url.origin}${legacyTarget}${url.search}`, 301);
    }

    if (url.pathname.startsWith('/api/')) {
      const mod = API_ROUTES[url.pathname];
      if (!mod) {
        return withSecurityHeaders(NextResponse.json({ error: 'Not found' }, { status: 404 }));
      }
      const method = request.method.toUpperCase() as keyof RouteModule;
      const handler = mod[method];
      if (!handler) {
        return withSecurityHeaders(NextResponse.json({ error: 'Method not allowed' }, { status: 405 }));
      }
      const cache = typeof caches !== 'undefined' ? (caches as unknown as { default?: Cache }).default : undefined;
      if (url.pathname === '/api/config/public' && method === 'GET' && cache) {
        const cacheKey = new Request(`${url.origin}/api/config/public`, { method: 'GET' });
        const cached = await cache.match(cacheKey);
        if (cached) return withSecurityHeaders(cached);
        const response = await runWithCloudflareContext(request, env, ctx, async () =>
          handler(new NextRequest(request) as never)
        );
        if (response.status === 200) {
          ctx?.waitUntil?.(cache.put(cacheKey, response.clone()));
        }
        return withSecurityHeaders(response);
      }
      return runWithCloudflareContext(request, env, ctx, async () => {
        const response = await handler(new NextRequest(request) as never);
        if (url.pathname === '/api/admin/config' && method === 'POST' && response.status === 200 && cache) {
          ctx?.waitUntil?.(cache.delete(new Request(`${url.origin}/api/config/public`, { method: 'GET' })));
        }
        return withSecurityHeaders(response);
      });
    }

    if (env.ASSETS) {
      return withSecurityHeaders(await env.ASSETS.fetch(request));
    }
    return new Response('Not Found', { status: 404 });
  },
};

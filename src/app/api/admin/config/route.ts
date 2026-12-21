import { NextRequest, NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth';
import { db } from '@/lib/db';

function maskSecret(val: string): string {
  if (!val) return '';
  if (val.length <= 8) return '****';
  return `${val.slice(0, 5)}...${val.slice(-4)}`;
}

export async function GET(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user || user.role !== 'admin') {
    return NextResponse.json({ error: 'Admin access required' }, { status: 403 });
  }

  const includeDetails = req.nextUrl.searchParams.get('include') === 'details';
  const cfg = await db.getConfig();
  const overview = await db.getAdminOverview(includeDetails);

  return NextResponse.json({
    currentAdminId: user.id,
    config: {
      openaiBaseUrl: cfg.openaiBaseUrl,
      openaiModel: cfg.openaiModel,
      openaiImageModel: cfg.openaiImageModel,
      openaiApiKeyMasked: maskSecret(cfg.openaiApiKey),
      falApiKeyMasked: maskSecret(cfg.falApiKey),
      tripoApiKeyMasked: maskSecret(cfg.tripoApiKey),
      paypalClientId: cfg.paypalClientId,
      paypalClientSecretMasked: maskSecret(cfg.paypalClientSecret),
      paypalMode: cfg.paypalMode,
      paypalProductId: cfg.paypalProductId,
      paypalProPlanId: cfg.paypalProPlanId,
      paypalStudioPlanId: cfg.paypalStudioPlanId,
      paypalWebhookId: cfg.paypalWebhookId,
      waffoMerchantId: cfg.waffoMerchantId,
      waffoPrivateKeyMasked: maskSecret(cfg.waffoPrivateKey),
      waffoWebhookPublicKeyMasked: maskSecret(cfg.waffoWebhookPublicKey),
      hasWaffoWebhookPublicKey: Boolean(cfg.waffoWebhookPublicKey),
      waffoEnv: cfg.waffoEnv,
      waffoStarterProductId: cfg.waffoStarterProductId,
      waffoProProductId: cfg.waffoProProductId,
      waffoStudioProductId: cfg.waffoStudioProductId,
      hasWaffo: Boolean(cfg.waffoMerchantId && cfg.waffoPrivateKey),
      affiliateQuoteUrl: cfg.affiliateQuoteUrl,
      gaMeasurementId: cfg.gaMeasurementId || '',
      hasOpenAiKey: Boolean(cfg.openaiApiKey),
      hasFalKey: Boolean(cfg.falApiKey),
      hasTripoKey: Boolean(cfg.tripoApiKey),
      hasPayPal: Boolean(cfg.paypalClientId && cfg.paypalClientSecret),
    },
    ...overview,
  });
}

export async function POST(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user || user.role !== 'admin') {
    return NextResponse.json({ error: 'Admin access required' }, { status: 403 });
  }

  const body = await req.json();
  const patch: Record<string, string> = {};

  if (typeof body.openaiBaseUrl === 'string' && body.openaiBaseUrl.trim()) {
    patch.openaiBaseUrl = body.openaiBaseUrl.trim().replace(/\/$/, '');
  }
  if (typeof body.openaiModel === 'string' && body.openaiModel.trim()) {
    patch.openaiModel = body.openaiModel.trim();
  }
  if (typeof body.openaiImageModel === 'string' && body.openaiImageModel.trim()) {
    patch.openaiImageModel = body.openaiImageModel.trim();
  }
  if (typeof body.openaiApiKey === 'string' && body.openaiApiKey.trim()) {
    patch.openaiApiKey = body.openaiApiKey.trim();
  }
  if (typeof body.falApiKey === 'string' && body.falApiKey.trim()) {
    patch.falApiKey = body.falApiKey.trim();
  }
  if (typeof body.tripoApiKey === 'string' && body.tripoApiKey.trim()) {
    patch.tripoApiKey = body.tripoApiKey.trim();
  }
  if (typeof body.paypalClientId === 'string' && body.paypalClientId.trim()) {
    patch.paypalClientId = body.paypalClientId.trim();
  }
  if (typeof body.paypalClientSecret === 'string' && body.paypalClientSecret.trim()) {
    patch.paypalClientSecret = body.paypalClientSecret.trim();
  }
  if (body.paypalMode === 'live' || body.paypalMode === 'sandbox') {
    patch.paypalMode = body.paypalMode;
  }
  if (typeof body.paypalProductId === 'string') {
    patch.paypalProductId = body.paypalProductId.trim();
  }
  if (typeof body.paypalProPlanId === 'string') {
    patch.paypalProPlanId = body.paypalProPlanId.trim();
  }
  if (typeof body.paypalStudioPlanId === 'string') {
    patch.paypalStudioPlanId = body.paypalStudioPlanId.trim();
  }
  if (typeof body.paypalWebhookId === 'string') {
    patch.paypalWebhookId = body.paypalWebhookId.trim();
  }
  if (typeof body.waffoMerchantId === 'string' && body.waffoMerchantId.trim()) {
    patch.waffoMerchantId = body.waffoMerchantId.trim();
  }
  if (typeof body.waffoPrivateKey === 'string' && body.waffoPrivateKey.trim()) {
    patch.waffoPrivateKey = body.waffoPrivateKey.trim();
  }
  if (body.waffoEnv === 'prod' || body.waffoEnv === 'test') {
    patch.waffoEnv = body.waffoEnv;
  }
  if (typeof body.waffoStarterProductId === 'string') {
    patch.waffoStarterProductId = body.waffoStarterProductId.trim();
  }
  if (typeof body.waffoProProductId === 'string') {
    patch.waffoProProductId = body.waffoProProductId.trim();
  }
  if (typeof body.waffoStudioProductId === 'string') {
    patch.waffoStudioProductId = body.waffoStudioProductId.trim();
  }
  if (typeof body.waffoWebhookPublicKey === 'string' && body.waffoWebhookPublicKey.trim()) {
    patch.waffoWebhookPublicKey = body.waffoWebhookPublicKey.trim();
  }
  if (typeof body.affiliateQuoteUrl === 'string' && body.affiliateQuoteUrl.trim()) {
    patch.affiliateQuoteUrl = body.affiliateQuoteUrl.trim();
  }
  if (typeof body.gaMeasurementId === 'string') {
    const cleanGa = body.gaMeasurementId.trim();
    if (cleanGa && !/^G-[A-Z0-9]+$/i.test(cleanGa)) {
      return NextResponse.json(
        { error: 'Invalid GA4 Measurement ID (expected G-XXXXXXXXXX)' },
        { status: 400 }
      );
    }
    patch.gaMeasurementId = cleanGa;
  }

  await db.updateConfig(patch);
  return NextResponse.json({ ok: true });
}

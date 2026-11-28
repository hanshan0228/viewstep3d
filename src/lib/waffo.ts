import { NextResponse } from 'next/server';
import {
  BillingPeriod,
  ScanAction,
  ScanSemanticMode,
  TaxCategory,
  WaffoPancake,
  type ScanPromptParams,
} from '@waffo/pancake-ts';
import type { AppConfig, PlanType } from './db';

export function isWaffoConfigured(cfg: AppConfig, plan?: PlanType): boolean {
  if (!cfg.waffoMerchantId || !cfg.waffoPrivateKey) return false;
  if (!plan || plan === 'free') return true;
  return Boolean(getWaffoProductId(cfg, plan));
}

export function getWaffoProductId(cfg: AppConfig, plan: PlanType): string {
  if (plan === 'starter') return cfg.waffoStarterProductId;
  if (plan === 'pro') return cfg.waffoProProductId;
  if (plan === 'studio') return cfg.waffoStudioProductId;
  return '';
}

export function createWaffoClient(cfg: AppConfig): WaffoPancake {
  // Normalize escaped \n in PEM private keys stored in env/JSON
  const normalizedKey = cfg.waffoPrivateKey.replace(/\\n/g, '\n');
  const webhookPublicKey = cfg.waffoWebhookPublicKey
    ? cfg.waffoWebhookPublicKey.replace(/\\n/g, '\n')
    : undefined;

  return new WaffoPancake({
    merchantId: cfg.waffoMerchantId,
    privateKey: normalizedKey,
    environment: cfg.waffoEnv,
    webhookPublicKey,
  });
}

export interface PromptSafetyVerdict {
  allowed: boolean;
  action: 'allow' | 'review' | 'block';
  reasonCode: string;
  matchedCategories: string[];
  requestId?: string;
}

const MAX_PROMPT_LENGTH = 10_000;

// Defense-in-depth unambiguous zero-tolerance terms (avoids CAD terms like female/male/shaft/nut/nipple)
const ZERO_TOLERANCE_PATTERNS: Array<{ category: string; pattern: RegExp }> = [
  {
    category: 'csam_minor',
    pattern: /\b(csam|child porn|child pornography|child sexual|underage nude|loli porn)\b/i,
  },
  {
    category: 'undress_transform',
    pattern: /\b(nudify|undress|deepfake nude|remove clothes|clothes off|nude swap)\b/i,
  },
  {
    category: 'sexual_violence_nonconsensual',
    pattern: /\b(non-consensual|revenge porn|ncii|sexual assault|rape scene)\b/i,
  },
  {
    category: 'adult_nsfw',
    pattern: /\b(pornography|explicit nsfw|hardcore porn|erotic nude|hentai)\b/i,
  },
];

function detectScanLocale(prompt: string, localeHint?: string): ScanPromptParams['locale'] {
  if (localeHint === 'zh' || localeHint === 'ja' || localeHint === 'en') {
    return localeHint;
  }
  if (/[\u3040-\u30ff]/.test(prompt)) return 'ja';
  if (/[\u4e00-\u9fff]/.test(prompt)) return 'zh';
  return 'en';
}

/**
 * Screen a user prompt before invoking any AI generation model.
 * Uses Waffo Pancake Content Safety (`scanPrompt`) when Waffo credentials are configured,
 * failing closed on non-allow verdicts or safety-service errors.
 */
export async function screenPromptBeforeGeneration(
  cfg: AppConfig,
  prompt?: string,
  localeHint?: string
): Promise<PromptSafetyVerdict> {
  const trimmed = prompt?.trim() || '';
  if (!trimmed) {
    return {
      allowed: true,
      action: 'allow',
      reasonCode: 'empty_prompt',
      matchedCategories: [],
    };
  }

  if (trimmed.length > MAX_PROMPT_LENGTH) {
    return {
      allowed: false,
      action: 'block',
      reasonCode: 'prompt_too_long',
      matchedCategories: ['policy_limit'],
    };
  }

  const localMatched = ZERO_TOLERANCE_PATTERNS.filter((rule) => rule.pattern.test(trimmed)).map(
    (rule) => rule.category
  );
  if (localMatched.length > 0) {
    return {
      allowed: false,
      action: 'block',
      reasonCode: 'restricted_content',
      matchedCategories: localMatched,
    };
  }

  if (!isWaffoConfigured(cfg)) {
    return {
      allowed: true,
      action: 'allow',
      reasonCode: 'waffo_unconfigured_local_pass',
      matchedCategories: [],
    };
  }

  try {
    const waffo = createWaffoClient(cfg);
    const verdict = await waffo.contentSafety.scanPrompt({
      prompt: trimmed,
      locale: detectScanLocale(trimmed, localeHint),
      semantic: ScanSemanticMode.Enforce,
    });

    return {
      allowed: verdict.action === ScanAction.Allow,
      action: verdict.action,
      reasonCode: verdict.reasonCode,
      matchedCategories: verdict.matchedCategories || [],
      requestId: verdict.requestId,
    };
  } catch (err) {
    // Fail closed so unmoderated prompts never pass when safety screening is unavailable
    console.error('[waffo.scanPrompt] error:', err instanceof Error ? err.message : err);
    return {
      allowed: false,
      action: 'review',
      reasonCode: 'service_degraded',
      matchedCategories: [],
    };
  }
}

/**
 * Convenience guard for API routes: returns a 400/503 NextResponse when blocked, or null when allowed.
 */
export async function screenPromptOrReject(
  cfg: AppConfig,
  prompt?: string,
  localeHint?: string
): Promise<NextResponse | null> {
  const safety = await screenPromptBeforeGeneration(cfg, prompt, localeHint);
  if (safety.allowed) return null;

  return NextResponse.json(
    {
      error:
        safety.reasonCode === 'service_degraded'
          ? 'Content safety screening is temporarily unavailable. Please try again shortly.'
          : 'Prompt blocked by ViewStep3D Acceptable Use Policy & Content Safety screening.',
      code: 'CONTENT_SAFETY_BLOCKED',
      action: safety.action,
      reasonCode: safety.reasonCode,
      matchedCategories: safety.matchedCategories,
      requestId: safety.requestId,
    },
    { status: safety.reasonCode === 'service_degraded' ? 503 : 400 }
  );
}

interface WaffoStoresQuery {
  stores: Array<{ id: string; name: string; slug: string }>;
}

interface WaffoProductsQuery {
  onetimeProducts: Array<{
    id: string;
    name: string;
    status: string;
    hasProdVersion?: boolean;
  }>;
  subscriptionProducts: Array<{
    id: string;
    name: string;
    billingPeriod: string;
    status: string;
    hasProdVersion?: boolean;
  }>;
}

/**
 * Auto-sync existing Waffo store products (or create & publish missing ones)
 * using the configured Merchant ID and RSA Private Key.
 */
export async function ensureWaffoProducts(cfg: AppConfig): Promise<{
  storeId: string;
  starterProductId: string;
  proProductId: string;
  studioProductId: string;
  changed: boolean;
}> {
  const client = createWaffoClient(cfg);
  const storesRes = await client.graphql.query<WaffoStoresQuery>({
    query: `query { stores { id name slug } }`,
  });
  const stores = storesRes.data?.stores || [];
  const store =
    stores.find((s) => /viewstep/i.test(s.name) || /viewstep/i.test(s.slug)) || stores[0];
  if (!store) {
    throw new Error('No Waffo store found under this Merchant ID.');
  }

  const prodsRes = await client.graphql.query<WaffoProductsQuery>({
    query: `query ($storeId: String!) {
      onetimeProducts(storeId: $storeId) { id name status hasProdVersion }
      subscriptionProducts(storeId: $storeId) { id name billingPeriod status hasProdVersion }
    }`,
    variables: { storeId: store.id },
  });

  const onetimes = prodsRes.data?.onetimeProducts || [];
  const subs = prodsRes.data?.subscriptionProducts || [];

  let starterProductId = cfg.waffoStarterProductId;
  let proProductId = cfg.waffoProProductId;
  let studioProductId = cfg.waffoStudioProductId;
  let changed = false;

  // 1. Starter Pack ($4.90 one-time)
  if (!starterProductId) {
    const existing = onetimes.find((p) => /starter/i.test(p.name));
    if (existing) {
      starterProductId = existing.id;
      if (cfg.waffoEnv === 'prod' && !existing.hasProdVersion) {
        await client.onetimeProducts.publish({ id: existing.id });
      }
    } else {
      const created = await client.onetimeProducts.create({
        storeId: store.id,
        name: 'Starter Pack',
        description: '50 AI Credits (never expire) for Image-to-3D and 4K Studio Renders.',
        prices: { USD: { amount: '4.90', taxCategory: TaxCategory.SaaS } },
        successUrl: 'https://viewstep3d.com/dashboard?payment=success&provider=waffo',
      });
      starterProductId = created.product.id;
      if (cfg.waffoEnv === 'prod') {
        await client.onetimeProducts.publish({ id: starterProductId });
      }
    }
    changed = true;
  }

  // 2. Pro Studio ($14.90 / month)
  if (!proProductId) {
    const existing = subs.find(
      (p) => /pro/i.test(p.name) || p.billingPeriod?.toLowerCase() === 'monthly'
    );
    if (existing) {
      proProductId = existing.id;
      if (cfg.waffoEnv === 'prod' && !existing.hasProdVersion) {
        await client.subscriptionProducts.publish({ id: existing.id });
      }
    } else {
      const created = await client.subscriptionProducts.create({
        storeId: store.id,
        name: 'Pro Studio',
        billingPeriod: BillingPeriod.Monthly,
        description: '300 AI Credits / month + priority GPU queue & batch CAD tools.',
        prices: { USD: { amount: '14.90', taxCategory: TaxCategory.SaaS } },
        successUrl: 'https://viewstep3d.com/dashboard?payment=success&provider=waffo',
      });
      proProductId = created.product.id;
      if (cfg.waffoEnv === 'prod') {
        await client.subscriptionProducts.publish({ id: proProductId });
      }
    }
    changed = true;
  }

  // 3. Studio Annual ($118.80 / year)
  if (!studioProductId) {
    const existing = subs.find(
      (p) => /studio|annual/i.test(p.name) || p.billingPeriod?.toLowerCase() === 'yearly'
    );
    if (existing) {
      studioProductId = existing.id;
      if (cfg.waffoEnv === 'prod' && !existing.hasProdVersion) {
        await client.subscriptionProducts.publish({ id: existing.id });
      }
    } else {
      const created = await client.subscriptionProducts.create({
        storeId: store.id,
        name: 'Studio Annual',
        billingPeriod: BillingPeriod.Yearly,
        description: '1,000 AI Credits / month billed annually ($9.90/mo).',
        prices: { USD: { amount: '118.80', taxCategory: TaxCategory.SaaS } },
        successUrl: 'https://viewstep3d.com/dashboard?payment=success&provider=waffo',
      });
      studioProductId = created.product.id;
      if (cfg.waffoEnv === 'prod') {
        await client.subscriptionProducts.publish({ id: studioProductId });
      }
    }
    changed = true;
  }

  return { storeId: store.id, starterProductId, proProductId, studioProductId, changed };
}

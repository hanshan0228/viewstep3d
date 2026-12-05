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

export async function ensureWaffoStudioProduct(cfg: AppConfig): Promise<{
  storeId: string;
  studioProductId: string;
  changed: boolean;
}> {
  if (cfg.waffoStudioProductId && cfg.waffoStudioProductId !== cfg.waffoProProductId) {
    return { storeId: '', studioProductId: cfg.waffoStudioProductId, changed: false };
  }

  const waffo = createWaffoClient(cfg);
  const storeRes = await waffo.graphql.query<{
    stores: Array<{ id: string; name: string }>;
  }>({
    query: 'query { stores { id name } }',
  });
  const stores = storeRes.data?.stores || [];
  if (stores.length === 0) {
    throw new Error('No Waffo store found for this merchant.');
  }

  let targetStoreId = stores[0].id;
  for (const s of stores) {
    const prodRes = await waffo.graphql.query<{
      subscriptionProducts: Array<{
        id: string;
        name: string;
        billingPeriod: string;
        prices: Array<{ currency: string; priceInfo: { amount: string } }>;
      }>;
    }>({
      query: `query ($storeId: String!) {
        subscriptionProducts(storeId: $storeId) {
          id name billingPeriod
          prices { currency priceInfo { amount } }
        }
      }`,
      variables: { storeId: s.id },
    });
    const list = prodRes.data?.subscriptionProducts || [];
    if (cfg.waffoProProductId && list.some((p) => p.id === cfg.waffoProProductId)) {
      targetStoreId = s.id;
    }
    const existingStudio = list.find(
      (p) =>
        p.id !== cfg.waffoProProductId &&
        p.billingPeriod === 'yearly' &&
        p.prices.some((pr) => pr.currency === 'USD' && Number(pr.priceInfo.amount) === 118.8)
    );
    if (existingStudio) {
      return { storeId: s.id, studioProductId: existingStudio.id, changed: true };
    }
  }

  const { product } = await waffo.subscriptionProducts.create({
    storeId: targetStoreId,
    name: 'ViewStep3D Studio Annual',
    billingPeriod: BillingPeriod.Yearly,
    prices: { USD: { amount: '118.80', taxCategory: TaxCategory.SaaS } },
    description: '1,000 AI Credits per month billed annually ($9.90/mo)',
  });

  if (cfg.waffoEnv === 'prod') {
    await waffo.subscriptionProducts.publish({ id: product.id });
  } else {
    await waffo.subscriptionProducts.publish({ id: product.id }).catch(() => {});
  }

  return {
    storeId: targetStoreId,
    studioProductId: product.id,
    changed: true,
  };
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

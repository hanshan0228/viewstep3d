import { WaffoPancake } from '@waffo/pancake-ts';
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

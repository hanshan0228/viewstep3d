import { NextRequest, NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth';
import { db } from '@/lib/db';
import { cancelPayPalSubscription } from '@/lib/paypal';
import { createWaffoClient, isWaffoConfigured } from '@/lib/waffo';

export async function POST(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { action } = (await req.json()) as { action: 'cancel' | 'resume' };
  const existing = await db.getActiveSubscription(user.id);
  if (!existing) {
    return NextResponse.json(
      { error: 'No active Pro/Studio subscription found.' },
      { status: 404 }
    );
  }

  const isCancel = action === 'cancel';
  try {
    const cfg = await db.getConfig();
    if (
      isCancel &&
      existing.provider === 'waffo' &&
      existing.externalSubId?.startsWith('ORD_') &&
      isWaffoConfigured(cfg)
    ) {
      await createWaffoClient(cfg).orders.cancelSubscription({ orderId: existing.externalSubId });
    } else if (
      isCancel &&
      existing.provider === 'paypal' &&
      existing.externalSubId &&
      cfg.paypalClientId &&
      cfg.paypalClientSecret
    ) {
      await cancelPayPalSubscription(cfg, existing.externalSubId);
    }
  } catch (err) {
    const detail = err instanceof Error ? err.message : 'Remote cancellation failed';
    console.error('[subscription cancel remote sync]', detail);
    return NextResponse.json(
      { error: `Failed to sync cancellation with payment provider (${detail}). Please try again or contact support.` },
      { status: 502 }
    );
  }

  const updated = await db.toggleCancelSubscription(user.id, isCancel);
  return NextResponse.json({ ok: true, subscription: updated });
}

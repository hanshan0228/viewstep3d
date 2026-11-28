import { NextRequest, NextResponse } from 'next/server';
import { verifyWebhook, WebhookEventType, type WebhookEventData } from '@waffo/pancake-ts';
import { db, type PlanType } from '@/lib/db';

const PLAN_PRICES_CENTS: Record<Exclude<PlanType, 'free'>, number> = {
  starter: 490,
  pro: 1490,
  studio: 11880,
};

export async function POST(req: NextRequest) {
  try {
    const rawBody = await req.text();
    const sig = req.headers.get('x-waffo-signature') || req.headers.get('X-Waffo-Signature');
    const cfg = await db.getConfig();

    const event = verifyWebhook<WebhookEventData>(rawBody, sig, {
      environment: cfg.waffoEnv,
      publicKey: cfg.waffoWebhookPublicKey
        ? cfg.waffoWebhookPublicKey.replace(/\\n/g, '\n')
        : undefined,
    });

    const data = event.data;
    const meta = data?.orderMetadata || {};
    const userId = meta.userId || data?.merchantProvidedBuyerIdentity;
    const plan = (meta.plan || 'pro') as PlanType;
    const orderId = meta.orderId || data?.orderMerchantExternalId;

    if (
      event.eventType === WebhookEventType.OrderCompleted ||
      event.eventType === WebhookEventType.SubscriptionActivated
    ) {
      if (userId && plan !== 'free') {
        const initEventId = orderId
          ? `waffo_init_${orderId}`
          : `waffo_${event.eventType}_${event.eventId}`;
        await db.processPaymentIdempotent({
          eventId: initEventId,
          userId,
          plan,
          amountCents: PLAN_PRICES_CENTS[plan] || 490,
          orderId,
        });
      }
    } else if (event.eventType === WebhookEventType.SubscriptionRenewed) {
      if (userId && plan !== 'free') {
        await db.processPaymentIdempotent({
          eventId: `waffo_renew_${event.eventId}`,
          userId,
          plan,
          amountCents: PLAN_PRICES_CENTS[plan] || 490,
          orderId,
        });
      }
    } else if (
      (event.eventType === WebhookEventType.SubscriptionCanceling ||
        event.eventType === WebhookEventType.SubscriptionCanceled) &&
      userId
    ) {
      await db.toggleCancelSubscription(userId, true);
    } else if (event.eventType === WebhookEventType.SubscriptionUncanceled && userId) {
      await db.toggleCancelSubscription(userId, false);
    }

    return NextResponse.json({ ok: true });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Waffo webhook verification failed' },
      { status: 400 }
    );
  }
}

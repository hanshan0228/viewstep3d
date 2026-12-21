import { NextRequest, NextResponse } from 'next/server';
import { db, type PlanType } from '@/lib/db';
import { getPayPalSubscription, verifyPayPalWebhookSignature } from '@/lib/paypal';

interface PayPalWebhookEvent {
  id?: string;
  event_type?: string;
  resource?: {
    id?: string;
    billing_agreement_id?: string;
    custom_id?: string;
    amount?: { total?: string; currency?: string };
  };
}

function parseCustomId(customId?: string): { userId: string; orderId: string; plan: PlanType } | null {
  if (!customId) return null;
  const [userId, orderId, plan] = customId.split('|');
  if (!userId || !plan) return null;
  if (plan !== 'pro' && plan !== 'studio' && plan !== 'starter') return null;
  return { userId, orderId: orderId || '', plan };
}

export async function POST(req: NextRequest) {
  const cfg = await db.getConfig();
  if (!cfg.paypalClientId || !cfg.paypalClientSecret) {
    return NextResponse.json({ error: 'PayPal not configured' }, { status: 400 });
  }

  let event: PayPalWebhookEvent;
  try {
    event = (await req.json()) as PayPalWebhookEvent;
  } catch {
    return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 });
  }

  if (!cfg.paypalWebhookId) {
    return NextResponse.json(
      { error: 'PayPal webhook verification not configured' },
      { status: 503 }
    );
  }
  const valid = await verifyPayPalWebhookSignature({
    cfg,
    headers: req.headers,
    webhookEvent: event,
  });
  if (!valid) {
    return NextResponse.json({ error: 'Invalid PayPal webhook signature' }, { status: 401 });
  }

  const eventType = event.event_type || '';

  // Recurring or initial subscription payment completed
  if (eventType === 'PAYMENT.SALE.COMPLETED') {
    const subId = event.resource?.billing_agreement_id;
    const saleId = event.resource?.id || event.id;
    if (subId && saleId) {
      const sub = await getPayPalSubscription(cfg, subId);
      const parsed = parseCustomId(sub.custom_id || event.resource?.custom_id);
      if (parsed && sub.status === 'ACTIVE') {
        // Avoid double-granting when subscription-return or BILLING.SUBSCRIPTION.ACTIVATED
        // already fulfilled the initial payment within the last 24 hours.
        const initialOrder = parsed.orderId ? await db.getOrderById(parsed.orderId) : undefined;
        const alreadyFulfilledInitial =
          initialOrder?.status === 'paid' &&
          initialOrder.paidAt &&
          Date.now() - initialOrder.paidAt < 24 * 60 * 60 * 1000;
        if (!alreadyFulfilledInitial) {
          const totalUsd = Number(event.resource?.amount?.total || (parsed.plan === 'studio' ? '118.80' : '14.90'));
          const amountCents = Math.round(totalUsd * 100);
          // For renewals (initialOrder already paid >24h ago), create a new payment_orders row instead of overwriting the initial order
          const targetOrderId = initialOrder?.status === 'paid' ? undefined : parsed.orderId || undefined;
          await db.processPaymentIdempotent({
            eventId: `paypal_sale_${saleId}`,
            userId: parsed.userId,
            plan: parsed.plan,
            amountCents,
            orderId: targetOrderId,
            provider: 'paypal',
            externalSubId: subId,
          });
        }
      }
    }
  }

  // Subscription activated directly via PayPal webhook
  if (eventType === 'BILLING.SUBSCRIPTION.ACTIVATED') {
    const subId = event.resource?.id;
    const parsed = parseCustomId(event.resource?.custom_id);
    if (subId && parsed) {
      const amountCents = parsed.plan === 'studio' ? 11880 : 1490;
      await db.processPaymentIdempotent({
        eventId: `paypal_sub_${subId}`,
        userId: parsed.userId,
        plan: parsed.plan,
        amountCents,
        orderId: parsed.orderId || undefined,
        provider: 'paypal',
        externalSubId: subId,
      });
    }
  }

  // Subscription cancelled / suspended / expired
  if (
    eventType === 'BILLING.SUBSCRIPTION.CANCELLED' ||
    eventType === 'BILLING.SUBSCRIPTION.SUSPENDED' ||
    eventType === 'BILLING.SUBSCRIPTION.EXPIRED'
  ) {
    const parsed = parseCustomId(event.resource?.custom_id);
    if (parsed?.userId) {
      await db.toggleCancelSubscription(parsed.userId, true);
    }
  }

  return NextResponse.json({ ok: true });
}

import { NextRequest, NextResponse } from 'next/server';
import { db, type PlanType } from '@/lib/db';
import { getPayPalSubscription } from '@/lib/paypal';

export async function GET(req: NextRequest) {
  const origin = req.nextUrl.origin;
  const subscriptionId = req.nextUrl.searchParams.get('subscription_id');
  const orderId = req.nextUrl.searchParams.get('orderId');
  const userId = req.nextUrl.searchParams.get('userId');
  const plan = (req.nextUrl.searchParams.get('plan') || 'pro') as PlanType;
  const amountCents = Number(req.nextUrl.searchParams.get('amountCents') || '1490');

  if (!subscriptionId || !orderId || !userId) {
    return NextResponse.redirect(new URL('/pricing?error=paypal_sub_params_missing', origin));
  }

  try {
    const cfg = await db.getConfig();
    if (!cfg.paypalClientId || !cfg.paypalClientSecret) {
      return NextResponse.redirect(new URL('/pricing?error=paypal_not_configured', origin));
    }

    const sub = await getPayPalSubscription(cfg, subscriptionId);
    if (sub.status !== 'ACTIVE' && sub.status !== 'APPROVED') {
      return NextResponse.redirect(new URL('/pricing?error=paypal_sub_not_active', origin));
    }

    await db.processPaymentIdempotent({
      eventId: `paypal_sub_${subscriptionId}`,
      userId,
      plan,
      amountCents,
      orderId,
    });

    return NextResponse.redirect(new URL('/dashboard?payment=success&provider=paypal', origin));
  } catch {
    return NextResponse.redirect(new URL('/pricing?error=paypal_sub_verify_failed', origin));
  }
}

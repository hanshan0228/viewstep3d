import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { getPayPalSubscription } from '@/lib/paypal';

export async function GET(req: NextRequest) {
  const origin = req.nextUrl.origin;
  const subscriptionId = req.nextUrl.searchParams.get('subscription_id');
  const orderId = req.nextUrl.searchParams.get('orderId');

  if (!subscriptionId || !orderId) {
    return NextResponse.redirect(new URL('/pricing?error=paypal_sub_params_missing', origin));
  }

  try {
    const ord = await db.getOrderById(orderId);
    if (!ord) {
      return NextResponse.redirect(new URL('/pricing?error=paypal_order_not_found', origin));
    }

    const cfg = await db.getConfig();
    if (!cfg.paypalClientId || !cfg.paypalClientSecret) {
      return NextResponse.redirect(new URL('/pricing?error=paypal_not_configured', origin));
    }

    const sub = await getPayPalSubscription(cfg, subscriptionId);
    if (sub.status !== 'ACTIVE' && sub.status !== 'APPROVED') {
      return NextResponse.redirect(new URL('/pricing?error=paypal_sub_not_active', origin));
    }

    const expectedPlanId = ord.plan === 'studio' ? cfg.paypalStudioPlanId : cfg.paypalProPlanId;
    if (expectedPlanId && sub.plan_id && sub.plan_id !== expectedPlanId) {
      return NextResponse.redirect(new URL('/pricing?error=paypal_plan_mismatch', origin));
    }

    await db.processPaymentIdempotent({
      eventId: `paypal_sub_${subscriptionId}`,
      userId: ord.userId,
      plan: ord.plan,
      amountCents: ord.amountCents,
      orderId: ord.id,
      provider: 'paypal',
      externalSubId: subscriptionId,
    });

    return NextResponse.redirect(new URL('/dashboard?payment=success&provider=paypal', origin));
  } catch {
    return NextResponse.redirect(new URL('/pricing?error=paypal_sub_verify_failed', origin));
  }
}

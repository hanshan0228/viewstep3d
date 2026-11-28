import { NextRequest, NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth';
import { db, type PlanType } from '@/lib/db';
import {
  createPayPalOrder,
  createPayPalSubscription,
  ensurePayPalSubscriptionPlans,
} from '@/lib/paypal';
import {
  createWaffoClient,
  ensureWaffoProducts,
  getWaffoProductId,
  isWaffoConfigured,
} from '@/lib/waffo';

const PLAN_PRICES_CENTS: Record<Exclude<PlanType, 'free'>, number> = {
  starter: 490,
  pro: 1490,
  studio: 11880,
};

export async function POST(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json(
      { error: 'Please sign in before upgrading.' },
      { status: 401 }
    );
  }

  const { plan, provider } = (await req.json()) as {
    plan: PlanType;
    provider?: 'waffo' | 'paypal';
  };
  if (!plan || plan === 'free' || !(plan in PLAN_PRICES_CENTS)) {
    return NextResponse.json({ error: 'Invalid plan' }, { status: 400 });
  }

  const amountCents = PLAN_PRICES_CENTS[plan];
  const orderId = crypto.randomUUID();
  await db.createOrder({
    id: orderId,
    userId: user.id,
    plan,
    amountCents,
    currency: 'USD',
    status: 'pending',
    createdAt: Date.now(),
  });

  const cfg = await db.getConfig();
  const origin = req.nextUrl.origin;

  // 1. Priority: Waffo Pancake Checkout (MoR - 480+ payment methods)
  if (provider !== 'paypal' && cfg.waffoMerchantId && cfg.waffoPrivateKey) {
    let activeCfg = cfg;
    if (!isWaffoConfigured(cfg, plan)) {
      const synced = await ensureWaffoProducts(cfg);
      if (synced.changed) {
        activeCfg = await db.updateConfig({
          waffoStarterProductId: synced.starterProductId,
          waffoProProductId: synced.proProductId,
          waffoStudioProductId: synced.studioProductId,
        });
      }
    }

    if (isWaffoConfigured(activeCfg, plan)) {
      const waffo = createWaffoClient(activeCfg);
      const productId = getWaffoProductId(activeCfg, plan);
      const session = await waffo.checkout.createSession(
        {
          productId,
          currency: 'USD',
          buyerEmail: user.email,
          darkMode: false,
          successUrl: `${origin}/dashboard?payment=success&provider=waffo`,
          orderMerchantExternalId: orderId,
          metadata: { userId: user.id, orderId, plan },
        },
        { idempotencyKey: `chk_${orderId}` }
      );

      return NextResponse.json({
        mode: 'waffo',
        checkoutUrl: session.checkoutUrl,
        sessionId: session.sessionId,
        orderId,
      });
    }
  }

  // 2. Fallback: PayPal Checkout (Subscriptions for Pro/Studio, One-time Order for Starter)
  if (cfg.paypalClientId && cfg.paypalClientSecret) {
    const cancelUrl = `${origin}/pricing?canceled=1`;

    if (plan === 'pro' || plan === 'studio') {
      let proPlanId = cfg.paypalProPlanId;
      let studioPlanId = cfg.paypalStudioPlanId;

      if (!proPlanId || !studioPlanId) {
        const provisioned = await ensurePayPalSubscriptionPlans(cfg);
        proPlanId = provisioned.proPlanId;
        studioPlanId = provisioned.studioPlanId;
        if (provisioned.changed) {
          await db.updateConfig({
            paypalProductId: provisioned.productId,
            paypalProPlanId: provisioned.proPlanId,
            paypalStudioPlanId: provisioned.studioPlanId,
          });
        }
      }

      const planId = plan === 'studio' ? studioPlanId : proPlanId;
      const returnUrl = `${origin}/api/billing/paypal/subscription-return?orderId=${orderId}&userId=${user.id}&plan=${plan}&amountCents=${amountCents}`;
      const sub = await createPayPalSubscription({
        cfg,
        planId,
        customId: `${user.id}|${orderId}|${plan}`,
        returnUrl,
        cancelUrl,
      });

      return NextResponse.json({
        mode: 'paypal_subscription',
        checkoutUrl: sub.approveUrl,
        orderId,
        subscriptionId: sub.subscriptionId,
      });
    }

    const returnUrl = `${origin}/api/billing/paypal/capture?orderId=${orderId}&userId=${user.id}&plan=${plan}&amountCents=${amountCents}`;

    const pp = await createPayPalOrder({
      cfg,
      orderId,
      plan,
      amountUsd: (amountCents / 100).toFixed(2),
      returnUrl,
      cancelUrl,
    });

    return NextResponse.json({
      mode: 'paypal',
      checkoutUrl: pp.approveUrl,
      orderId,
      paypalOrderId: pp.paypalOrderId,
    });
  }

  // 2. Fallback: LemonSqueezy hosted checkout
  const lemonUrls: Record<string, string | undefined> = {
    starter: process.env.NEXT_PUBLIC_LEMON_PACK_URL,
    pro: process.env.NEXT_PUBLIC_LEMON_PRO_URL,
    studio: process.env.NEXT_PUBLIC_LEMON_STUDIO_URL,
  };

  if (process.env.LEMONSQUEEZY_API_KEY && lemonUrls[plan]) {
    const checkoutUrl = `${lemonUrls[plan]}?checkout[custom][user_id]=${user.id}&checkout[custom][order_id]=${orderId}&checkout[custom][plan]=${plan}&checkout[email]=${encodeURIComponent(user.email)}`;
    return NextResponse.json({ mode: 'lemonsqueezy', checkoutUrl, orderId });
  }

  // 3. Local / Demo Mode: immediately settle for instant testing
  const result = await db.processPaymentIdempotent({
    eventId: `chk_evt_${orderId}`,
    userId: user.id,
    plan,
    amountCents,
    orderId,
  });

  return NextResponse.json({
    mode: 'demo',
    orderId,
    credits: result.credits,
    plan: result.plan,
  });
}

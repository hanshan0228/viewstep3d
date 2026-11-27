import crypto from 'node:crypto';
import { NextRequest, NextResponse } from 'next/server';
import { db, type PlanType } from '@/lib/db';

const PLAN_PRICES_CENTS: Record<Exclude<PlanType, 'free'>, number> = {
  starter: 490,
  pro: 1490,
  studio: 11880,
};

export async function POST(req: NextRequest) {
  try {
    const rawBody = await req.text();
    const signature = req.headers.get('x-signature');
    const secret = process.env.LEMONSQUEEZY_WEBHOOK_SECRET;

    if (secret && signature) {
      const digest = crypto
        .createHmac('sha256', secret)
        .update(rawBody)
        .digest('hex');
      if (digest !== signature) {
        return NextResponse.json({ error: 'Invalid signature' }, { status: 401 });
      }
    }

    const payload = JSON.parse(rawBody);
    const eventId: string =
      payload?.meta?.event_id || payload?.eventId || `evt_${Date.now()}`;
    const userId: string =
      payload?.meta?.custom_data?.user_id || payload?.userId;
    const orderId: string | undefined =
      payload?.meta?.custom_data?.order_id || payload?.orderId;
    const plan: PlanType =
      payload?.meta?.custom_data?.plan || payload?.plan || 'pro';

    if (!userId || plan === 'free') {
      return NextResponse.json({ error: 'Missing userId or invalid plan' }, { status: 400 });
    }

    const result = await db.processPaymentIdempotent({
      eventId,
      userId,
      plan,
      amountCents: PLAN_PRICES_CENTS[plan] || 490,
      orderId,
    });

    return NextResponse.json({
      ok: true,
      deduplicated: result.deduplicated,
      credits: result.credits,
      plan: result.plan,
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Payment webhook error' },
      { status: 500 }
    );
  }
}

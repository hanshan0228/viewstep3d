import { NextRequest, NextResponse } from 'next/server';
import { db, type PlanType } from '@/lib/db';
import { capturePayPalOrder } from '@/lib/paypal';

export async function GET(req: NextRequest) {
  const origin = req.nextUrl.origin;
  const paypalOrderId = req.nextUrl.searchParams.get('token');
  const orderId = req.nextUrl.searchParams.get('orderId');
  const userId = req.nextUrl.searchParams.get('userId');
  const plan = (req.nextUrl.searchParams.get('plan') || 'pro') as PlanType;
  const amountCents = Number(req.nextUrl.searchParams.get('amountCents') || '1490');

  if (!paypalOrderId || !orderId || !userId) {
    return NextResponse.redirect(new URL('/pricing?error=paypal_params_missing', origin));
  }

  try {
    const cfg = await db.getConfig();
    if (!cfg.paypalClientId || !cfg.paypalClientSecret) {
      return NextResponse.redirect(new URL('/pricing?error=paypal_not_configured', origin));
    }

    const capture = await capturePayPalOrder(cfg, paypalOrderId);
    if (capture.status !== 'COMPLETED') {
      return NextResponse.redirect(new URL('/pricing?error=paypal_not_completed', origin));
    }

    await db.processPaymentIdempotent({
      eventId: `paypal_${paypalOrderId}`,
      userId,
      plan,
      amountCents,
      orderId,
    });

    return NextResponse.redirect(new URL('/dashboard?payment=success', origin));
  } catch {
    return NextResponse.redirect(new URL('/pricing?error=paypal_capture_failed', origin));
  }
}

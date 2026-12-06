import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { capturePayPalOrder } from '@/lib/paypal';

export async function GET(req: NextRequest) {
  const origin = req.nextUrl.origin;
  const paypalOrderId = req.nextUrl.searchParams.get('token');
  const orderId = req.nextUrl.searchParams.get('orderId');

  if (!paypalOrderId || !orderId) {
    return NextResponse.redirect(new URL('/pricing?error=paypal_params_missing', origin));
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

    const capture = await capturePayPalOrder(cfg, paypalOrderId);
    if (capture.status !== 'COMPLETED') {
      return NextResponse.redirect(new URL('/pricing?error=paypal_not_completed', origin));
    }

    const pu = capture.purchase_units?.[0];
    const paidAmt = Number(pu?.payments?.captures?.[0]?.amount?.value || pu?.amount?.value || 0);
    const expectedAmt = Number(ord.amountCents || 0) / 100;
    if (expectedAmt > 0 && paidAmt + 0.01 < expectedAmt) {
      return NextResponse.redirect(new URL('/pricing?error=paypal_amount_mismatch', origin));
    }

    await db.processPaymentIdempotent({
      eventId: `paypal_${paypalOrderId}`,
      userId: ord.userId,
      plan: ord.plan,
      amountCents: ord.amountCents,
      orderId: ord.id,
      provider: 'paypal',
    });

    return NextResponse.redirect(new URL('/dashboard?payment=success', origin));
  } catch {
    return NextResponse.redirect(new URL('/pricing?error=paypal_capture_failed', origin));
  }
}

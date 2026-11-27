import { NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth';
import { db } from '@/lib/db';
import { ensurePayPalSubscriptionPlans } from '@/lib/paypal';

export async function POST() {
  const user = await getCurrentUser();
  if (!user || user.role !== 'admin') {
    return NextResponse.json({ error: 'Admin access required' }, { status: 403 });
  }

  const cfg = await db.getConfig();
  if (!cfg.paypalClientId || !cfg.paypalClientSecret) {
    return NextResponse.json(
      { error: 'Please save PayPal Client ID and Secret first.' },
      { status: 400 }
    );
  }

  try {
    const provisioned = await ensurePayPalSubscriptionPlans(cfg);
    if (provisioned.changed) {
      await db.updateConfig({
        paypalProductId: provisioned.productId,
        paypalProPlanId: provisioned.proPlanId,
        paypalStudioPlanId: provisioned.studioPlanId,
      });
    }
    return NextResponse.json({ ok: true, ...provisioned });
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Failed to provision PayPal plans';
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}

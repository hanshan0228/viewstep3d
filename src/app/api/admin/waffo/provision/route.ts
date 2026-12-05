import { NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth';
import { db } from '@/lib/db';
import { ensureWaffoStudioProduct } from '@/lib/waffo';

export async function POST() {
  const user = await getCurrentUser();
  if (!user || user.role !== 'admin') {
    return NextResponse.json({ error: 'Admin access required' }, { status: 403 });
  }

  const cfg = await db.getConfig();
  if (!cfg.waffoMerchantId || !cfg.waffoPrivateKey) {
    return NextResponse.json(
      { error: 'Please save Waffo Merchant ID and Private Key first.' },
      { status: 400 }
    );
  }

  try {
    const provisioned = await ensureWaffoStudioProduct(cfg);
    if (provisioned.changed) {
      await db.updateConfig({ waffoStudioProductId: provisioned.studioProductId });
    }
    return NextResponse.json({ ok: true, ...provisioned });
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Failed to provision Waffo Studio product';
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}

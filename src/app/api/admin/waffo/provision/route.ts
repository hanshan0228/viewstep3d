import { NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth';
import { db } from '@/lib/db';
import { ensureWaffoProducts } from '@/lib/waffo';

export async function POST() {
  const user = await getCurrentUser();
  if (!user || user.role !== 'admin') {
    return NextResponse.json({ error: 'Admin access required' }, { status: 403 });
  }

  const cfg = await db.getConfig();
  if (!cfg.waffoMerchantId || !cfg.waffoPrivateKey) {
    return NextResponse.json(
      { error: 'Please save Waffo Merchant ID and RSA Private Key first.' },
      { status: 400 }
    );
  }

  try {
    const synced = await ensureWaffoProducts(cfg);
    if (synced.changed) {
      await db.updateConfig({
        waffoStarterProductId: synced.starterProductId,
        waffoProProductId: synced.proProductId,
        waffoStudioProductId: synced.studioProductId,
      });
    }
    return NextResponse.json({ ok: true, ...synced });
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Failed to sync Waffo products';
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}

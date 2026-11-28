import { NextRequest, NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth';
import { db } from '@/lib/db';
import { createWaffoClient, isWaffoConfigured } from '@/lib/waffo';

export async function POST(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { action } = (await req.json()) as { action: 'cancel' | 'resume' | 'portal' };
  const cfg = await db.getConfig();

  if (action === 'portal') {
    if (!isWaffoConfigured(cfg)) {
      return NextResponse.json({ error: 'Billing portal unavailable' }, { status: 400 });
    }
    try {
      const client = createWaffoClient(cfg);
      const storesRes = await client.graphql.query<{
        stores: Array<{ id: string; name: string; slug: string }>;
      }>({ query: 'query { stores { id name slug } }' });
      const stores = storesRes.data?.stores || [];
      const store =
        stores.find((s) => /viewstep/i.test(s.name) || /viewstep/i.test(s.slug)) || stores[0];
      if (!store) {
        return NextResponse.json({ error: 'Store not found' }, { status: 404 });
      }
      const { portalUrl } = await client.auth.createCustomerPortalLink({
        storeId: store.id,
        buyerIdentity: user.email,
      });
      return NextResponse.json(
        { ok: true, portalUrl },
        {
          headers: {
            'Cache-Control': 'no-store',
            'Referrer-Policy': 'no-referrer',
          },
        }
      );
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to open billing portal';
      return NextResponse.json({ error: msg }, { status: 500 });
    }
  }

  const sub = await db.toggleCancelSubscription(user.id, action === 'cancel');
  if (!sub) {
    return NextResponse.json(
      { error: 'No active Pro/Studio subscription found.' },
      { status: 404 }
    );
  }

  return NextResponse.json({ ok: true, subscription: sub });
}

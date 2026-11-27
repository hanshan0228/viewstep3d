import { NextRequest, NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth';
import { db } from '@/lib/db';

export async function POST(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { action } = (await req.json()) as { action: 'cancel' | 'resume' };
  const sub = await db.toggleCancelSubscription(user.id, action === 'cancel');
  if (!sub) {
    return NextResponse.json(
      { error: 'No active Pro/Studio subscription found.' },
      { status: 404 }
    );
  }

  return NextResponse.json({ ok: true, subscription: sub });
}

import { NextRequest, NextResponse } from 'next/server';
import { getCurrentUser, hashPassword } from '@/lib/auth';
import { db } from '@/lib/db';

export async function GET() {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ user: null }, { status: 200 });
  }

  const subscription = await db.getActiveSubscription(user.id) || null;
  const orders = await db.getOrders(user.id);
  const ledger = await db.getLedger(user.id);
  const jobs = await db.getJobsByUser(user.id);

  return NextResponse.json({
    user: {
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
      plan: user.plan,
      monthlyCredits: user.monthlyCredits,
      topupCredits: user.topupCredits,
      credits: user.monthlyCredits + user.topupCredits,
      createdAt: user.createdAt,
    },
    subscription,
    orders,
    ledger,
    jobs,
  });
}

export async function PATCH(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const body = await req.json();
  const patch: { name?: string; passwordHash?: string } = {};
  if (typeof body.name === 'string' && body.name.trim()) {
    patch.name = body.name.trim().slice(0, 60);
  }
  if (typeof body.newPassword === 'string' && body.newPassword.length >= 6) {
    patch.passwordHash = hashPassword(body.newPassword);
  }

  const updated = await db.updateUser(user.id, patch);
  return NextResponse.json({
    ok: true,
    name: updated?.name,
  });
}

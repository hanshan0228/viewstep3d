import { NextRequest, NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth';
import { db, type PlanType } from '@/lib/db';

export async function PATCH(req: NextRequest) {
  const admin = await getCurrentUser();
  if (!admin || admin.role !== 'admin') {
    return NextResponse.json({ error: 'Admin access required' }, { status: 403 });
  }

  const { userId, addCredits, plan } = (await req.json()) as {
    userId: string;
    addCredits?: number;
    plan?: PlanType;
  };

  const target = await db.getUserById(userId);
  if (!target) {
    return NextResponse.json({ error: 'User not found' }, { status: 404 });
  }

  const patch: Partial<typeof target> = {};
  if (typeof addCredits === 'number' && addCredits !== 0) {
    patch.topupCredits = Math.max(0, target.topupCredits + addCredits);
  }
  if (plan) {
    patch.plan = plan;
  }

  const updated = await db.updateUser(userId, patch);
  return NextResponse.json({ ok: true, user: updated });
}

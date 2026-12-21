import { NextRequest, NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth';
import { db, type PlanType } from '@/lib/db';

const VALID_PLANS = new Set<PlanType>(['free', 'starter', 'pro', 'studio']);

export async function GET(req: NextRequest) {
  const admin = await getCurrentUser();
  if (!admin || admin.role !== 'admin') {
    return NextResponse.json({ error: 'Admin access required' }, { status: 403 });
  }

  const userId = req.nextUrl.searchParams.get('userId')?.trim();
  if (!userId) {
    return NextResponse.json({ error: 'userId is required' }, { status: 400 });
  }

  const detail = await db.getAdminUserDetail(userId);
  if (!detail) {
    return NextResponse.json({ error: 'User not found' }, { status: 404 });
  }
  return NextResponse.json(detail);
}

export async function PATCH(req: NextRequest) {
  const admin = await getCurrentUser();
  if (!admin || admin.role !== 'admin') {
    return NextResponse.json({ error: 'Admin access required' }, { status: 403 });
  }

  const { userId, addCredits, plan, role, note } = (await req.json()) as {
    userId: string;
    addCredits?: number;
    plan?: PlanType;
    role?: 'user' | 'admin';
    note?: string;
  };

  if (!userId) {
    return NextResponse.json({ error: 'userId is required' }, { status: 400 });
  }

  const target = await db.getUserById(userId);
  if (!target) {
    return NextResponse.json({ error: 'User not found' }, { status: 404 });
  }

  if (plan !== undefined && !VALID_PLANS.has(plan)) {
    return NextResponse.json({ error: 'Invalid plan' }, { status: 400 });
  }

  if (role !== undefined) {
    if (role !== 'user' && role !== 'admin') {
      return NextResponse.json({ error: 'Invalid role' }, { status: 400 });
    }
    if (userId === admin.id && role !== 'admin') {
      return NextResponse.json({ error: 'Cannot remove your own admin privileges' }, { status: 400 });
    }
  }

  let updated = target;
  if (typeof addCredits === 'number' && Number.isFinite(addCredits) && addCredits !== 0) {
    const rounded = Math.trunc(addCredits);
    if (rounded !== 0) {
      const adjusted = await db.adminAdjustUserCredits(userId, rounded, note);
      if (adjusted) updated = adjusted;
    }
  }

  const patch: Partial<typeof target> = {};
  if (plan && plan !== updated.plan) patch.plan = plan;
  if (role && role !== updated.role) patch.role = role;

  if (Object.keys(patch).length > 0) {
    const next = await db.updateUser(userId, patch);
    if (next) updated = next;
  }

  return NextResponse.json({
    ok: true,
    user: {
      id: updated.id,
      email: updated.email,
      name: updated.name,
      role: updated.role,
      plan: updated.plan,
      monthlyCredits: updated.monthlyCredits,
      topupCredits: updated.topupCredits,
      credits: updated.monthlyCredits + updated.topupCredits,
      createdAt: updated.createdAt,
    },
  });
}

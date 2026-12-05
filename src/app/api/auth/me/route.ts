import { NextRequest, NextResponse } from 'next/server';
import {
  AUTH_HINT_COOKIE,
  getAuthHintCookieConfig,
  getClearAuthHintCookieConfig,
  getCurrentUser,
  hashPassword,
} from '@/lib/auth';
import { db } from '@/lib/db';

export async function GET(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user) {
    const res = NextResponse.json({ user: null }, { status: 200 });
    if (req.cookies.get(AUTH_HINT_COOKIE)) {
      res.cookies.set(getClearAuthHintCookieConfig());
    }
    return res;
  }

  const liteUser = {
    id: user.id,
    email: user.email,
    name: user.name,
    role: user.role,
    plan: user.plan,
    monthlyCredits: user.monthlyCredits,
    topupCredits: user.topupCredits,
    credits: user.monthlyCredits + user.topupCredits,
    createdAt: user.createdAt,
  };

  const isHttps = req.nextUrl.protocol === 'https:';

  if (req.nextUrl.searchParams.get('lite') === '1') {
    const res = NextResponse.json({ user: liteUser });
    if (!req.cookies.get(AUTH_HINT_COOKIE)) {
      res.cookies.set(getAuthHintCookieConfig(isHttps));
    }
    return res;
  }

  const [subscription, orders, ledger, jobs] = await Promise.all([
    db.getActiveSubscription(user.id).then((s) => s || null),
    db.getOrders(user.id),
    db.getLedger(user.id),
    db.getJobsByUser(user.id),
  ]);

  const res = NextResponse.json({
    user: liteUser,
    subscription,
    orders,
    ledger,
    jobs,
  });
  if (!req.cookies.get(AUTH_HINT_COOKIE)) {
    res.cookies.set(getAuthHintCookieConfig(isHttps));
  }
  return res;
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
    patch.passwordHash = await hashPassword(body.newPassword);
  }

  const updated = await db.updateUser(user.id, patch);
  return NextResponse.json({
    ok: true,
    name: updated?.name,
  });
}

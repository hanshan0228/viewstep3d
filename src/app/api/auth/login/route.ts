import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import {
  getAuthHintCookieConfig,
  getSessionCookieConfig,
  signSessionToken,
  verifyPassword,
} from '@/lib/auth';
import { checkRateLimit, getClientIp } from '@/lib/security';

export async function POST(req: NextRequest) {
  try {
    const { email, password } = await req.json();
    const cleanEmail = String(email || '').trim().toLowerCase();
    const cleanPass = String(password || '');

    const rate = checkRateLimit(`login:${getClientIp(req)}:${cleanEmail}`, 10, 15 * 60 * 1000);
    if (!rate.allowed) {
      return NextResponse.json(
        { error: 'Too many login attempts. Please wait 15 minutes.' },
        { status: 429 }
      );
    }

    const user = await db.getUserByEmail(cleanEmail);
    if (!user || !(await verifyPassword(cleanPass, user.passwordHash))) {
      return NextResponse.json(
        { error: 'Invalid email or password' },
        { status: 401 }
      );
    }

    const effective = await db.ensureEffectivePlan(user.id) || user;
    const token = signSessionToken(effective.id);

    const res = NextResponse.json({
      user: {
        id: effective.id,
        email: effective.email,
        name: effective.name,
        plan: effective.plan,
        credits: effective.monthlyCredits + effective.topupCredits,
      },
    });
    const isHttps = req.nextUrl.protocol === 'https:';
    res.cookies.set(getSessionCookieConfig(token, isHttps));
    res.cookies.set(getAuthHintCookieConfig(isHttps));
    return res;
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Login failed' },
      { status: 500 }
    );
  }
}

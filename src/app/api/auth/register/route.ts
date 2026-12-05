import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import {
  getAuthHintCookieConfig,
  getSessionCookieConfig,
  hashPassword,
  signSessionToken,
} from '@/lib/auth';
import { checkRateLimit, getClientIp, verifyTurnstile } from '@/lib/security';

export async function POST(req: NextRequest) {
  try {
    const ip = getClientIp(req);
    const rate = checkRateLimit(`register:${ip}`, 5, 60_000);
    if (!rate.allowed) {
      return NextResponse.json(
        { error: 'Too many registration attempts. Please try again later.' },
        { status: 429 }
      );
    }

    const { email, password, name, turnstileToken } = await req.json();
    const human = await verifyTurnstile(turnstileToken, ip);
    if (!human) {
      return NextResponse.json(
        { error: 'Bot verification failed. Please complete Turnstile check.' },
        { status: 403 }
      );
    }
    const cleanEmail = String(email || '').trim().toLowerCase();
    const cleanPass = String(password || '');

    if (!cleanEmail || !cleanEmail.includes('@')) {
      return NextResponse.json({ error: 'Valid email is required' }, { status: 400 });
    }
    if (cleanPass.length < 6) {
      return NextResponse.json(
        { error: 'Password must be at least 6 characters' },
        { status: 400 }
      );
    }

    if (await db.getUserByEmail(cleanEmail)) {
      return NextResponse.json(
        { error: 'An account with this email already exists' },
        { status: 409 }
      );
    }

    const now = Date.now();
    const user = await db.createUser({
      id: crypto.randomUUID(),
      email: cleanEmail,
      passwordHash: await hashPassword(cleanPass),
      name: String(name || cleanEmail.split('@')[0]),
      role: 'user',
      plan: 'free',
      monthlyCredits: 0,
      topupCredits: 20, // 20 free signup credits
      createdAt: now,
      updatedAt: now,
    });

    const token = signSessionToken(user.id);
    const res = NextResponse.json({
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        plan: user.plan,
        credits: user.monthlyCredits + user.topupCredits,
      },
    });
    const isHttps = req.nextUrl.protocol === 'https:';
    res.cookies.set(getSessionCookieConfig(token, isHttps));
    res.cookies.set(getAuthHintCookieConfig(isHttps));
    return res;
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Registration failed' },
      { status: 500 }
    );
  }
}

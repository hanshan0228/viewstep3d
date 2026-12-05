import crypto from 'node:crypto';
import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import {
  getAuthHintCookieConfig,
  getSessionCookieConfig,
  hashPassword,
  signSessionToken,
} from '@/lib/auth';

export async function GET(req: NextRequest) {
  const origin = req.nextUrl.origin;
  const code = req.nextUrl.searchParams.get('code');
  const state = req.nextUrl.searchParams.get('state');
  const savedState = req.cookies.get('google_oauth_state')?.value;

  if (!code || !state || !savedState || state !== savedState) {
    return NextResponse.redirect(new URL('/login?error=oauth_state_invalid', origin));
  }

  const clientId = process.env.GOOGLE_CLIENT_ID;
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET;
  if (!clientId || !clientSecret) {
    return NextResponse.redirect(new URL('/login?error=google_not_configured', origin));
  }

  try {
    const tokenRes = await fetch('https://oauth2.googleapis.com/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        code,
        client_id: clientId,
        client_secret: clientSecret,
        redirect_uri: `${origin}/api/auth/google/callback`,
        grant_type: 'authorization_code',
      }),
    });

    if (!tokenRes.ok) {
      return NextResponse.redirect(new URL('/login?error=oauth_token_failed', origin));
    }

    const tokenJson = (await tokenRes.json()) as { access_token?: string };
    if (!tokenJson.access_token) {
      return NextResponse.redirect(new URL('/login?error=oauth_token_missing', origin));
    }

    const userRes = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
      headers: { Authorization: `Bearer ${tokenJson.access_token}` },
    });
    if (!userRes.ok) {
      return NextResponse.redirect(new URL('/login?error=oauth_userinfo_failed', origin));
    }

    const profile = (await userRes.json()) as {
      email?: string;
      email_verified?: boolean;
      name?: string;
    };

    if (!profile.email || profile.email_verified === false) {
      return NextResponse.redirect(new URL('/login?error=email_not_verified', origin));
    }

    const cleanEmail = profile.email.trim().toLowerCase();
    let user = await db.getUserByEmail(cleanEmail);

    if (!user) {
      const now = Date.now();
      user = await db.createUser({
        id: crypto.randomUUID(),
        email: cleanEmail,
        passwordHash: await hashPassword(crypto.randomBytes(24).toString('hex')),
        name: profile.name || cleanEmail.split('@')[0],
        role: 'user',
        plan: 'free',
        monthlyCredits: 0,
        topupCredits: 20, // 20 free signup credits
        createdAt: now,
        updatedAt: now,
      });
    } else {
      user = await db.ensureEffectivePlan(user.id) || user;
    }

    const sessionToken = signSessionToken(user.id);
    const res = NextResponse.redirect(new URL('/dashboard', origin));
    res.cookies.delete('google_oauth_state');
    const isHttps = req.nextUrl.protocol === 'https:';
    res.cookies.set(getSessionCookieConfig(sessionToken, isHttps));
    res.cookies.set(getAuthHintCookieConfig(isHttps));
    return res;
  } catch {
    return NextResponse.redirect(new URL('/login?error=oauth_error', origin));
  }
}

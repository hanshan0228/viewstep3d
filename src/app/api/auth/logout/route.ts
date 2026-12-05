import { NextResponse } from 'next/server';
import {
  getClearAuthHintCookieConfig,
  getClearSessionCookieConfig,
} from '@/lib/auth';

export async function POST() {
  const res = NextResponse.json({ ok: true });
  res.cookies.set(getClearSessionCookieConfig());
  res.cookies.set(getClearAuthHintCookieConfig());
  return res;
}

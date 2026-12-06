import crypto from 'node:crypto';
import { cookies } from 'next/headers';
import { db, type UserRecord } from './db';

const COOKIE_NAME = 'stepcraft_session';
export const AUTH_HINT_COOKIE = 'vs_logged_in';
function getAuthSecret(): string {
  return process.env.AUTH_SECRET || 'stepcraft-dev-secret-change-in-production';
}

const PBKDF2_ITERATIONS = 100_000;

function toHex(bytes: Uint8Array): string {
  return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
}

function fromHex(hex: string): Uint8Array {
  const out = new Uint8Array(hex.length / 2);
  for (let i = 0; i < out.length; i++) {
    out[i] = parseInt(hex.slice(i * 2, i * 2 + 2), 16);
  }
  return out;
}

async function derivePbkdf2Hex(password: string, salt: Uint8Array, iterations: number): Promise<string> {
  const keyMaterial = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(password),
    'PBKDF2',
    false,
    ['deriveBits']
  );
  const bits = await crypto.subtle.deriveBits(
    { name: 'PBKDF2', salt: salt as BufferSource, iterations, hash: 'SHA-256' },
    keyMaterial,
    256
  );
  return toHex(new Uint8Array(bits));
}

export async function hashPassword(password: string): Promise<string> {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const derived = await derivePbkdf2Hex(password, salt, PBKDF2_ITERATIONS);
  return `pbkdf2$${PBKDF2_ITERATIONS}$${toHex(salt)}$${derived}`;
}

export async function verifyPassword(password: string, stored: string): Promise<boolean> {
  if (stored.startsWith('pbkdf2$')) {
    const [, iterStr, saltHex, keyHex] = stored.split('$');
    const iterations = Number(iterStr);
    if (!iterations || !saltHex || !keyHex) return false;
    const derived = await derivePbkdf2Hex(password, fromHex(saltHex), iterations);
    const a = Buffer.from(derived, 'hex');
    const b = Buffer.from(keyHex, 'hex');
    return a.length === b.length && crypto.timingSafeEqual(a, b);
  }
  const [salt, key] = stored.split(':');
  if (!salt || !key) return false;
  const derived = crypto.scryptSync(password, salt, 64);
  const keyBuf = Buffer.from(key, 'hex');
  if (derived.length !== keyBuf.length) return false;
  return crypto.timingSafeEqual(derived, keyBuf);
}

export function signSessionToken(userId: string): string {
  const exp = Date.now() + 30 * 86400 * 1000;
  const payload = Buffer.from(JSON.stringify({ uid: userId, exp })).toString(
    'base64url'
  );
  const sig = crypto
    .createHmac('sha256', getAuthSecret())
    .update(payload)
    .digest('base64url');
  return `${payload}.${sig}`;
}

export function verifySessionToken(token: string): { uid: string; exp: number } | null {
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [payload, sig] = parts;
  const expected = crypto
    .createHmac('sha256', getAuthSecret())
    .update(payload)
    .digest('base64url');
  if (sig !== expected) return null;
  try {
    const parsed = JSON.parse(Buffer.from(payload, 'base64url').toString('utf-8'));
    if (!parsed?.uid || parsed.exp < Date.now()) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function signAiWebhookToken(jobId: string): string {
  return crypto.createHmac('sha256', getAuthSecret()).update(jobId).digest('hex');
}

export function verifyAiWebhookToken(jobId: string, token: string): boolean {
  if (!jobId || !token) return false;
  const expected = signAiWebhookToken(jobId);
  const tokBuf = Buffer.from(token);
  const expBuf = Buffer.from(expected);
  if (tokBuf.length !== expBuf.length) return false;
  return crypto.timingSafeEqual(tokBuf, expBuf);
}

export async function getCurrentUser(): Promise<UserRecord | null> {
  const store = await cookies();
  const token = store.get(COOKIE_NAME)?.value;
  if (!token) return null;
  const parsed = verifySessionToken(token);
  if (!parsed) return null;
  return (await db.ensureEffectivePlan(parsed.uid)) || null;
}

function shouldUseSecureCookie(isHttps?: boolean): boolean {
  if (typeof isHttps === 'boolean') return isHttps;
  return Boolean(process.env.VERCEL || process.env.CF_PAGES);
}

export function getSessionCookieConfig(token: string, isHttps?: boolean) {
  return {
    name: COOKIE_NAME,
    value: token,
    httpOnly: true,
    sameSite: 'lax' as const,
    path: '/',
    maxAge: 30 * 86400,
    secure: shouldUseSecureCookie(isHttps),
  };
}

export function getClearSessionCookieConfig() {
  return {
    name: COOKIE_NAME,
    value: '',
    httpOnly: true,
    path: '/',
    maxAge: 0,
  };
}

export function getAuthHintCookieConfig(isHttps?: boolean) {
  return {
    name: AUTH_HINT_COOKIE,
    value: '1',
    httpOnly: false,
    sameSite: 'lax' as const,
    path: '/',
    maxAge: 30 * 86400,
    secure: shouldUseSecureCookie(isHttps),
  };
}

export function getClearAuthHintCookieConfig() {
  return {
    name: AUTH_HINT_COOKIE,
    value: '',
    httpOnly: false,
    path: '/',
    maxAge: 0,
  };
}

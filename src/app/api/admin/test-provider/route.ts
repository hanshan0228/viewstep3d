import { NextRequest, NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth';
import { db } from '@/lib/db';

type ProviderName = 'openai' | 'paypal' | 'tripo' | 'fal';

export async function POST(req: NextRequest) {
  const admin = await getCurrentUser();
  if (!admin || admin.role !== 'admin') {
    return NextResponse.json({ error: 'Admin access required' }, { status: 403 });
  }

  const { provider } = (await req.json()) as { provider?: ProviderName };
  const cfg = await db.getConfig();
  const startedAt = Date.now();

  try {
    if (provider === 'openai') {
      if (!cfg.openaiApiKey) {
        return NextResponse.json({ ok: false, error: 'OpenAI API key is not configured.' }, { status: 400 });
      }
      const res = await fetch(`${cfg.openaiBaseUrl.replace(/\/$/, '')}/models`, {
        headers: { Authorization: `Bearer ${cfg.openaiApiKey}` },
      });
      const latencyMs = Date.now() - startedAt;
      if (!res.ok) {
        const text = (await res.text()).slice(0, 180);
        return NextResponse.json({ ok: false, latencyMs, error: `HTTP ${res.status}: ${text}` }, { status: 200 });
      }
      const json = (await res.json().catch(() => ({}))) as { data?: Array<{ id?: string }> };
      const count = Array.isArray(json.data) ? json.data.length : 0;
      return NextResponse.json({
        ok: true,
        latencyMs,
        detail: `Connected (${count} models accessible at ${cfg.openaiBaseUrl})`,
      });
    }

    if (provider === 'paypal') {
      if (!cfg.paypalClientId || !cfg.paypalClientSecret) {
        return NextResponse.json({ ok: false, error: 'PayPal Client ID/Secret not configured.' }, { status: 400 });
      }
      const base = cfg.paypalMode === 'live' ? 'https://api-m.paypal.com' : 'https://api-m.sandbox.paypal.com';
      const basic = Buffer.from(`${cfg.paypalClientId}:${cfg.paypalClientSecret}`).toString('base64');
      const res = await fetch(`${base}/v1/oauth2/token`, {
        method: 'POST',
        headers: {
          Authorization: `Basic ${basic}`,
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: 'grant_type=client_credentials',
      });
      const latencyMs = Date.now() - startedAt;
      if (!res.ok) {
        return NextResponse.json({ ok: false, latencyMs, error: `PayPal OAuth HTTP ${res.status}` }, { status: 200 });
      }
      return NextResponse.json({
        ok: true,
        latencyMs,
        detail: `PayPal ${cfg.paypalMode.toUpperCase()} OAuth token issued`,
      });
    }

    if (provider === 'tripo') {
      if (!cfg.tripoApiKey) {
        return NextResponse.json({ ok: false, error: 'Tripo3D API key is not configured.' }, { status: 400 });
      }
      const res = await fetch('https://api.tripo3d.ai/v2/openapi/user/balance', {
        headers: { Authorization: `Bearer ${cfg.tripoApiKey}` },
      });
      const latencyMs = Date.now() - startedAt;
      if (!res.ok) {
        return NextResponse.json({ ok: false, latencyMs, error: `Tripo3D HTTP ${res.status}` }, { status: 200 });
      }
      const json = (await res.json().catch(() => ({}))) as { data?: { balance?: number; frozen?: number } };
      return NextResponse.json({
        ok: true,
        latencyMs,
        detail: `Tripo3D balance: ${json.data?.balance ?? 'OK'} (frozen: ${json.data?.frozen ?? 0})`,
      });
    }

    if (provider === 'fal') {
      if (!cfg.falApiKey) {
        return NextResponse.json({ ok: false, error: 'fal.ai API key is not configured.' }, { status: 400 });
      }
      const res = await fetch('https://queue.fal.run/fal-ai/trellis/requests/nonexistent-health-check/status', {
        headers: { Authorization: `Key ${cfg.falApiKey}` },
      });
      const latencyMs = Date.now() - startedAt;
      // 404/400/422 means auth was accepted and route responded; 401/403 means invalid key
      if (res.status === 401 || res.status === 403) {
        return NextResponse.json({ ok: false, latencyMs, error: `fal.ai auth rejected (HTTP ${res.status})` }, { status: 200 });
      }
      return NextResponse.json({
        ok: true,
        latencyMs,
        detail: `fal.ai reachable (HTTP ${res.status})`,
      });
    }

    return NextResponse.json({ error: 'Unsupported provider' }, { status: 400 });
  } catch (err) {
    return NextResponse.json({
      ok: false,
      latencyMs: Date.now() - startedAt,
      error: err instanceof Error ? err.message : 'Connection test failed',
    });
  }
}

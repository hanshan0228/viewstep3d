import crypto from 'node:crypto';
import { NextRequest, NextResponse } from 'next/server';
import { verifyAiWebhookToken } from '@/lib/auth';
import { db } from '@/lib/db';
import { mirrorOutputToR2 } from '@/lib/r2';

const PRIVATE_HOST_RE =
  /^(localhost|127\.|10\.|192\.168\.|169\.254\.|0\.0\.0\.0|\[::1\]|172\.(1[6-9]|2\d|3[01])\.)/i;

export async function POST(req: NextRequest) {
  try {
    const sec = process.env.AI_WEBHOOK_SECRET || '';
    const hdrSec = req.headers.get('x-webhook-secret') || '';
    const qJobId = req.nextUrl.searchParams.get('jobId') || '';
    const qTok = req.nextUrl.searchParams.get('token') || '';

    const secBuf = Buffer.from(sec);
    const hdrBuf = Buffer.from(hdrSec);
    const validSec = Boolean(
      sec && hdrSec && secBuf.length === hdrBuf.length && crypto.timingSafeEqual(hdrBuf, secBuf)
    );
    const validTok = verifyAiWebhookToken(qJobId, qTok);

    if (!validSec && !validTok) {
      return NextResponse.json({ error: 'Unauthorized webhook' }, { status: 401 });
    }

    const body = await req.json();
    const jobId: string = qJobId || body.jobId;
    if (!jobId) {
      return NextResponse.json({ error: 'Missing jobId' }, { status: 400 });
    }

    const rawStatus = String(body.status || 'completed').toLowerCase();
    const status: 'pending' | 'processing' | 'completed' | 'failed' =
      rawStatus === 'ok' || rawStatus === 'completed' || rawStatus === 'succeeded'
        ? 'completed'
        : rawStatus === 'error' || rawStatus === 'failed'
          ? 'failed'
          : rawStatus === 'pending' || rawStatus === 'processing'
            ? rawStatus
            : 'completed';

    const previewUrl: string =
      body.previewUrl ||
      body.payload?.model_mesh?.url ||
      body.payload?.mesh?.url ||
      body.payload?.glb?.url ||
      body.output?.model_mesh?.url ||
      '';

    if (previewUrl) {
      try {
        const u = new URL(previewUrl);
        if (u.protocol !== 'https:' || PRIVATE_HOST_RE.test(u.hostname)) {
          return NextResponse.json({ error: 'Invalid previewUrl' }, { status: 400 });
        }
      } catch {
        return NextResponse.json({ error: 'Invalid previewUrl' }, { status: 400 });
      }
    }

    let outputR2Key: string | undefined = body.outputR2Key;
    const job = await db.getJob(jobId);
    if (!job) {
      return NextResponse.json({ error: 'Job not found' }, { status: 404 });
    }

    if (status === 'failed') {
      await db.failAndRefundExpiredJob(jobId);
      return NextResponse.json({ ok: true, refunded: true });
    }

    if (status === 'completed' && previewUrl && !outputR2Key) {
      const ext = job.jobType === 'ai_render' ? 'png' : 'glb';
      const mirrored = await mirrorOutputToR2(previewUrl, `outputs/${jobId}.${ext}`).catch(() => null);
      if (mirrored) outputR2Key = mirrored;
    }

    await db.updateJob(jobId, {
      status,
      previewUrl: previewUrl || undefined,
      outputR2Key,
    });

    return NextResponse.json({ ok: true });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Webhook failed' },
      { status: 500 }
    );
  }
}

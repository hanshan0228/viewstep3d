import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { mirrorOutputToR2 } from '@/lib/r2';

export async function POST(req: NextRequest) {
  try {
    const secret = req.headers.get('x-webhook-secret');
    if (
      process.env.AI_WEBHOOK_SECRET &&
      secret !== process.env.AI_WEBHOOK_SECRET
    ) {
      return NextResponse.json({ error: 'Invalid secret' }, { status: 401 });
    }

    const body = await req.json();
    const jobId: string = body.jobId;
    const status: 'completed' | 'failed' = body.status || 'completed';
    const previewUrl: string | undefined = body.previewUrl;
    let outputR2Key: string | undefined = body.outputR2Key;

    const job = await db.getJob(jobId);
    if (!job) {
      return NextResponse.json({ error: 'Job not found' }, { status: 404 });
    }

    if (status === 'completed' && previewUrl && !outputR2Key) {
      const ext = job.jobType === 'ai_render' ? 'png' : 'glb';
      const mirrored = await mirrorOutputToR2(previewUrl, `outputs/${jobId}.${ext}`).catch(() => null);
      if (mirrored) outputR2Key = mirrored;
    }

    await db.updateJob(jobId, {
      status,
      previewUrl,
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

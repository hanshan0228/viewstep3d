import { NextRequest, NextResponse } from 'next/server';
import { S3Client, PutObjectCommand } from '@aws-sdk/client-s3';
import { db } from '@/lib/db';
import { isR2Configured } from '@/lib/r2';

async function mirrorRemoteOutputToR2(remoteUrl: string, key: string) {
  if (!isR2Configured() || !remoteUrl.startsWith('http')) return null;
  const resp = await fetch(remoteUrl);
  if (!resp.ok) return null;
  const buf = Buffer.from(await resp.arrayBuffer());
  const client = new S3Client({
    region: 'auto',
    endpoint: `https://${process.env.R2_ACCOUNT_ID}.r2.cloudflarestorage.com`,
    credentials: {
      accessKeyId: process.env.R2_ACCESS_KEY_ID!,
      secretAccessKey: process.env.R2_SECRET_ACCESS_KEY!,
    },
  });
  await client.send(
    new PutObjectCommand({
      Bucket: process.env.R2_BUCKET_NAME!,
      Key: key,
      Body: buf,
      ContentType: resp.headers.get('content-type') || 'application/octet-stream',
    })
  );
  return key;
}

export async function POST(req: NextRequest) {
  try {
    const secret = req.headers.get('x-webhook-secret');
    if (
      process.env.AI_WEBHOOK_SECRET &&
      secret &&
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
      const mirrored = await mirrorRemoteOutputToR2(previewUrl, `outputs/${jobId}.${ext}`);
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

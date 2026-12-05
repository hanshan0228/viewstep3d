import { NextRequest, NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth';
import { createPresignedDownloadUrl, createPresignedUploadUrl, isR2Configured } from '@/lib/r2';
import { checkRateLimit } from '@/lib/security';

const ALLOWED_EXTS = new Set([
  'png',
  'jpg',
  'jpeg',
  'webp',
  'svg',
  'step',
  'stp',
  'iges',
  'igs',
  'stl',
  'obj',
  'glb',
  'gltf',
  '3mf',
]);

export async function POST(req: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const rate = checkRateLimit(`presign:${user.id}`, 20, 60_000);
    if (!rate.allowed) {
      return NextResponse.json({ error: 'Rate limit exceeded' }, { status: 429 });
    }

    const { filename, contentType } = (await req.json()) as {
      filename?: string;
      contentType?: string;
    };
    const safeName = (filename || 'upload.png').replace(/[^a-zA-Z0-9._-]/g, '_');
    const ext = safeName.split('.').pop()?.toLowerCase() || '';
    if (!ALLOWED_EXTS.has(ext)) {
      return NextResponse.json({ error: 'Unsupported file extension' }, { status: 400 });
    }

    const key = `uploads/${user.id}/${Date.now()}-${safeName}`;

    if (!isR2Configured()) {
      return NextResponse.json({
        mode: 'mock',
        key,
        uploadUrl: null,
        accessUrl: null,
        message: 'R2 not configured; client proceeds in local demo mode.',
      });
    }

    const uploadUrl = await createPresignedUploadUrl(
      key,
      contentType || 'application/octet-stream'
    );
    const publicBase = process.env.R2_PUBLIC_URL?.replace(/\/+$/, '');
    const accessUrl = publicBase
      ? `${publicBase}/${key}`
      : await createPresignedDownloadUrl(key, undefined, 3600);

    return NextResponse.json({
      mode: 'r2',
      key,
      uploadUrl,
      accessUrl,
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Presign failed' },
      { status: 500 }
    );
  }
}

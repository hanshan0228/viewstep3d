import { NextRequest, NextResponse } from 'next/server';
import { createPresignedUploadUrl, isR2Configured } from '@/lib/r2';

export async function POST(req: NextRequest) {
  try {
    const { filename, contentType } = await req.json();
    const safeName = (filename || 'upload.png').replace(/[^a-zA-Z0-9._-]/g, '_');
    const key = `uploads/${Date.now()}-${safeName}`;

    if (!isR2Configured()) {
      return NextResponse.json({
        mode: 'mock',
        key,
        uploadUrl: null,
        message: 'R2 not configured; client proceeds in local demo mode.',
      });
    }

    const uploadUrl = await createPresignedUploadUrl(
      key,
      contentType || 'application/octet-stream'
    );

    return NextResponse.json({
      mode: 'r2',
      key,
      uploadUrl,
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Presign failed' },
      { status: 500 }
    );
  }
}

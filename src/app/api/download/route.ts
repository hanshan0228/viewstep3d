import { NextRequest, NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth';
import { db } from '@/lib/db';
import { createPresignedDownloadUrl, isR2Configured } from '@/lib/r2';

export async function GET(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const jobId = req.nextUrl.searchParams.get('jobId');
  if (!jobId) {
    return NextResponse.json({ error: 'Missing jobId' }, { status: 400 });
  }

  const job = await db.getJob(jobId);
  if (!job || job.userId !== user.id) {
    return NextResponse.json({ error: 'Job not found' }, { status: 404 });
  }

  // Download Gate: Free users without unlock must upgrade or buy Starter pack
  if (user.plan === 'free' && !job.isUnlocked) {
    return NextResponse.json(
      {
        error: 'PAYMENT_REQUIRED',
        message:
          'High-resolution STL/GLB & unwatermarked render download requires a Starter Pack ($4.9) or Pro plan.',
      },
      { status: 402 }
    );
  }

  if (isR2Configured() && job.outputR2Key) {
    const signedUrl = await createPresignedDownloadUrl(
      job.outputR2Key,
      `viewstep3d-.${job.jobType === 'ai_render' ? 'png' : 'stl'}`
    );
    return NextResponse.redirect(signedUrl);
  }

  const demoStl = [
    'solid viewstep3d_model',
    'facet normal 0 0 1',
    '  outer loop',
    '    vertex 0 0 0',
    '    vertex 20 0 0',
    '    vertex 0 20 0',
    '  endloop',
    'endfacet',
    'endsolid viewstep3d_model',
  ].join('\n');

  return new NextResponse(demoStl, {
    status: 200,
    headers: {
      'Content-Type': 'application/sla',
      'Content-Disposition': `attachment; filename="viewstep3d-.stl"`,
    },
  });
}

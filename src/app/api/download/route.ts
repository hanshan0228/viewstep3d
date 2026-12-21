import { NextRequest, NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth';
import { db } from '@/lib/db';
import { createPresignedDownloadUrl, isR2Configured } from '@/lib/r2';

export async function GET(req: NextRequest) {
  if (req.nextUrl.searchParams.get('demoRender') === '1') {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="600" viewBox="0 0 800 600">
  <defs><linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#0f172a"/><stop offset="100%" stop-color="#1e293b"/></linearGradient></defs>
  <rect width="800" height="600" fill="url(#bg)"/>
  <circle cx="400" cy="280" r="130" fill="#334155" stroke="#818cf8" stroke-width="4"/>
  <circle cx="400" cy="280" r="55" fill="#0f172a" stroke="#94a3b8" stroke-width="3"/>
  <text x="400" y="485" text-anchor="middle" fill="#cbd5e1" font-family="sans-serif" font-size="22">ViewStep3D Demo Studio Render (Configure OpenAI/Replicate in /admin)</text>
</svg>`;
    return new NextResponse(svg, {
      status: 200,
      headers: { 'Content-Type': 'image/svg+xml' },
    });
  }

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

  const inferExt = (urlOrKey?: string, contentType?: string): string => {
    const clean = (urlOrKey || '').split('?')[0].toLowerCase();
    const ct = (contentType || '').toLowerCase();
    if (job.jobType === 'ai_render') {
      if (ct.includes('jpeg') || ct.includes('jpg') || clean.endsWith('.jpg') || clean.endsWith('.jpeg')) return 'jpg';
      if (ct.includes('webp') || clean.endsWith('.webp')) return 'webp';
      return 'png';
    }
    if (ct.includes('gltf-binary') || clean.endsWith('.glb')) return 'glb';
    if (ct.includes('gltf+json') || clean.endsWith('.gltf')) return 'gltf';
    if (clean.endsWith('.obj')) return 'obj';
    return 'stl';
  };

  const initialExt = inferExt(job.outputR2Key || job.previewUrl);
  const filename = `viewstep3d-${job.id}.${initialExt}`;

  if (isR2Configured() && job.outputR2Key) {
    const signedUrl = await createPresignedDownloadUrl(job.outputR2Key, filename);
    return NextResponse.redirect(signedUrl);
  }

  if (job.previewUrl && (job.previewUrl.startsWith('http') || job.previewUrl.startsWith('data:'))) {
    const remoteRes = await fetch(job.previewUrl);
    if (remoteRes.ok) {
      const contentType =
        remoteRes.headers.get('content-type') ||
        (job.jobType === 'ai_render' ? 'image/png' : 'application/octet-stream');
      const finalExt = inferExt(job.previewUrl, contentType);
      const finalName = `viewstep3d-${job.id}.${finalExt}`;
      return new NextResponse(remoteRes.body, {
        status: 200,
        headers: {
          'Content-Type': contentType,
          'Content-Disposition': `attachment; filename="${finalName}"`,
        },
      });
    }
  }

  if (job.jobType === 'ai_render') {
    return NextResponse.json(
      { error: 'Rendered image is not available for download yet.' },
      { status: 404 }
    );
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
      'Content-Disposition': `attachment; filename="${filename}"`,
    },
  });
}

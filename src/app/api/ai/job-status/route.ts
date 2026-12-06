import { NextRequest, NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth';
import { db } from '@/lib/db';
import { mirrorOutputToR2 } from '@/lib/r2';

const STALE_PROCESSING_MS = 15 * 60 * 1000;

export async function GET(req: NextRequest) {
  let user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ authenticated: false, credits: 0, plan: 'free', jobs: [] });
  }

  const jobId = req.nextUrl.searchParams.get('jobId');
  if (!jobId) {
    let jobs = await db.getJobsByUser(user.id);
    const now = Date.now();
    const expired = jobs.filter(
      (j) => j.status === 'processing' && j.provider !== 'mock' && now - j.createdAt > STALE_PROCESSING_MS
    );
    if (expired.length > 0) {
      let refunded = false;
      for (const j of expired) {
        if (await db.failAndRefundExpiredJob(j.id)) refunded = true;
      }
      if (refunded) {
        user = (await db.ensureEffectivePlan(user.id)) || user;
        jobs = await db.getJobsByUser(user.id);
      }
    }
    return NextResponse.json({
      authenticated: true,
      credits: user.monthlyCredits + user.topupCredits,
      monthlyCredits: user.monthlyCredits,
      topupCredits: user.topupCredits,
      plan: user.plan,
      jobs,
    });
  }

  const job = await db.getJob(jobId);
  if (!job || job.userId !== user.id) {
    return NextResponse.json({ error: 'Job not found' }, { status: 404 });
  }

  if (job.provider === 'mock' && job.status === 'processing' && Date.now() - job.createdAt > 1500) {
    await db.updateJob(job.id, {
      status: 'completed',
      previewUrl:
        job.jobType === 'ai_render' ? '/api/download?demoRender=1' : 'sample-procedural-mesh',
      outputR2Key: `outputs/${job.id}.${job.jobType === 'ai_render' ? 'png' : 'stl'}`,
    });
  } else if (job.provider === 'fal' && job.status === 'processing' && job.providerJobId) {
    try {
      const fc = await db.getConfig();
      if (fc.falApiKey) {
        const sr = await fetch(
          `https://queue.fal.run/fal-ai/trellis/requests/${encodeURIComponent(job.providerJobId)}/status`,
          { headers: { Authorization: `Key ${fc.falApiKey}` } }
        );
        if (sr.ok) {
          const sj = (await sr.json()) as { status?: string; response_url?: string };
          const st = String(sj?.status || '').toUpperCase();
          if (st === 'COMPLETED') {
            const rr = await fetch(
              sj.response_url ||
                `https://queue.fal.run/fal-ai/trellis/requests/${encodeURIComponent(job.providerJobId)}`,
              { headers: { Authorization: `Key ${fc.falApiKey}` } }
            );
            if (rr.ok) {
              const rj = (await rr.json()) as {
                model_mesh?: { url?: string };
                mesh?: { url?: string };
                glb?: { url?: string };
                output?: { model_mesh?: { url?: string } };
              };
              const mu =
                rj?.model_mesh?.url ||
                rj?.mesh?.url ||
                rj?.glb?.url ||
                rj?.output?.model_mesh?.url ||
                '';
              if (mu && mu.startsWith('https://')) {
                const r2k = await mirrorOutputToR2(mu, `outputs/${job.id}.glb`).catch(() => null);
                await db.updateJob(job.id, {
                  status: 'completed',
                  previewUrl: mu,
                  outputR2Key: r2k || undefined,
                });
              }
            }
          } else if (st === 'FAILED' || st === 'ERROR') {
            if (await db.failAndRefundExpiredJob(job.id)) {
              user = (await db.ensureEffectivePlan(user.id)) || user;
            }
          }
        }
      }
    } catch {
      // Fall through to stale-timeout check
    }
    if (Date.now() - job.createdAt > STALE_PROCESSING_MS) {
      const recheck = await db.getJob(jobId);
      if (recheck?.status === 'processing' && (await db.failAndRefundExpiredJob(job.id))) {
        user = (await db.ensureEffectivePlan(user.id)) || user;
      }
    }
  } else if (
    job.status === 'processing' &&
    job.provider !== 'mock' &&
    Date.now() - job.createdAt > STALE_PROCESSING_MS
  ) {
    if (await db.failAndRefundExpiredJob(job.id)) {
      user = (await db.ensureEffectivePlan(user.id)) || user;
    }
  }

  const refreshed = await db.getJob(jobId);
  return NextResponse.json({
    authenticated: true,
    job: refreshed,
    credits: user.monthlyCredits + user.topupCredits,
    plan: user.plan,
  });
}

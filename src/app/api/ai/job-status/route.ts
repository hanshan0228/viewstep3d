import { NextRequest, NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth';
import { db } from '@/lib/db';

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

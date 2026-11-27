import { NextRequest, NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth';
import { db } from '@/lib/db';

export async function GET(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ authenticated: false, credits: 0, plan: 'free', jobs: [] });
  }

  const jobId = req.nextUrl.searchParams.get('jobId');
  if (!jobId) {
    return NextResponse.json({
      authenticated: true,
      credits: user.monthlyCredits + user.topupCredits,
      monthlyCredits: user.monthlyCredits,
      topupCredits: user.topupCredits,
      plan: user.plan,
      jobs: await db.getJobsByUser(user.id),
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
  }

  const refreshed = await db.getJob(jobId)!;
  return NextResponse.json({
    authenticated: true,
    job: refreshed,
    credits: user.monthlyCredits + user.topupCredits,
    plan: user.plan,
  });
}

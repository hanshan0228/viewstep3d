import { NextRequest, NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth';
import { db } from '@/lib/db';

export async function POST(req: NextRequest) {
  const admin = await getCurrentUser();
  if (!admin || admin.role !== 'admin') {
    return NextResponse.json({ error: 'Admin access required' }, { status: 403 });
  }

  const { action, jobId } = (await req.json()) as {
    action?: string;
    jobId?: string;
  };

  if (action !== 'refund' || !jobId) {
    return NextResponse.json({ error: 'Invalid action or missing jobId' }, { status: 400 });
  }

  const result = await db.adminRefundJob(jobId);
  if (!result.ok) {
    return NextResponse.json({ error: result.error || 'Refund failed' }, { status: 400 });
  }

  return NextResponse.json({ ok: true, refundedCredits: result.refundedCredits });
}

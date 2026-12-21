import { NextRequest, NextResponse } from 'next/server';
import { getCurrentUser, signAiWebhookToken } from '@/lib/auth';
import { db } from '@/lib/db';
import { DEFAULT_AI_RENDER_PROMPT, dispatchAiJob } from '@/lib/ai-provider';
import { checkRateLimit } from '@/lib/security';
import { screenPromptOrReject } from '@/lib/waffo';
import { mirrorOutputToR2 } from '@/lib/r2';
import { SITE_URL } from '@/config/site';

export async function POST(req: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json(
        { error: 'Please sign in to run AI generation (20 free credits on signup).' },
        { status: 401 }
      );
    }

    const rate = checkRateLimit(`ai:${user.id}`, 10, 60_000);
    if (!rate.allowed) {
      return NextResponse.json(
        { error: 'Rate limit exceeded. Please wait a minute before generating again.' },
        { status: 429 }
      );
    }

    const body = await req.json();
    const jobType = body.jobType === 'ai_render' ? 'ai_render' : 'image_to_3d';
    const prompt: string | undefined = body.prompt;
    const inputR2Key: string | undefined = body.inputR2Key;
    const localeHint: string | undefined = typeof body.locale === 'string' ? body.locale : undefined;

    if (body.rightsConfirmed === false) {
      return NextResponse.json(
        {
          error:
            'You must confirm ownership or explicit authorization for uploaded media before generating.',
        },
        { status: 400 }
      );
    }

    const cfg = await db.getConfig();
    const hasReal3dProvider = Boolean(cfg.falApiKey || cfg.tripoApiKey);
    const hasValidInputUrl =
      typeof body.inputUrl === 'string' &&
      (body.inputUrl.startsWith('http://') ||
        body.inputUrl.startsWith('https://') ||
        body.inputUrl.startsWith('data:image/'));
    if (jobType === 'image_to_3d' && hasReal3dProvider && !hasValidInputUrl) {
      return NextResponse.json(
        { error: 'Please upload a valid image (PNG/JPG/WebP) before generating a 3D model.' },
        { status: 400 }
      );
    }

    const promptToScan = prompt?.trim() || (jobType === 'ai_render' ? DEFAULT_AI_RENDER_PROMPT : '');
    const blockedRes = await screenPromptOrReject(cfg, promptToScan, localeHint);
    if (blockedRes) return blockedRes;

    const costCredits = jobType === 'image_to_3d' ? 10 : 5;
    const jobId = crypto.randomUUID();

    let remainingCredits: number;
    try {
      remainingCredits = await db.deductCredits(user.id, costCredits, jobId);
    } catch (err) {
      const code = err instanceof Error ? err.message : '';
      if (code === 'INSUFFICIENT_CREDITS') {
        return NextResponse.json(
          { error: 'Insufficient credits. Please upgrade or buy a credit pack.' },
          { status: 402 }
        );
      }
      throw err;
    }

    let dispatched;
    try {
      dispatched = await dispatchAiJob({
        jobId,
        jobType,
        inputUrl: body.inputUrl,
        prompt,
        webhookUrl: `${SITE_URL}/api/webhooks/ai-provider?jobId=${encodeURIComponent(jobId)}&token=${signAiWebhookToken(jobId)}`,
      });

      const now = Date.now();
      const initialStatus = dispatched.immediateStatus || 'processing';
      let outputR2Key: string | undefined;
      if (initialStatus === 'completed' && dispatched.immediatePreviewUrl) {
        const ext = jobType === 'ai_render' ? 'png' : 'glb';
        outputR2Key =
          (await mirrorOutputToR2(dispatched.immediatePreviewUrl, `outputs/${jobId}.${ext}`).catch(
            () => null
          )) || undefined;
      }

      await db.createJob({
        id: jobId,
        userId: user.id,
        jobType,
        provider: dispatched.provider,
        providerJobId: dispatched.providerJobId,
        status: initialStatus,
        prompt,
        costCredits,
        inputR2Key,
        previewUrl: dispatched.immediatePreviewUrl,
        outputR2Key,
        isUnlocked: user.plan === 'pro' || user.plan === 'studio',
        createdAt: now,
        updatedAt: now,
      });

      return NextResponse.json({
        jobId,
        status: initialStatus,
        remainingCredits,
        provider: dispatched.provider,
      });
    } catch (jobErr) {
      await db.refundCredits(user.id, costCredits, jobId).catch(() => {});
      throw jobErr;
    }
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Failed to create AI job' },
      { status: 500 }
    );
  }
}

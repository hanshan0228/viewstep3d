import { db } from './db';

export const DEFAULT_AI_RENDER_PROMPT =
  'Industrial CAD product studio photography, anodized aluminum, softbox lighting, 4k';

export interface AiDispatchInput {
  jobId: string;
  jobType: 'image_to_3d' | 'ai_render';
  inputUrl?: string;
  prompt?: string;
  webhookUrl: string;
}

export interface AiDispatchResult {
  provider: 'fal' | 'tripo' | 'openai' | 'replicate' | 'mock';
  providerJobId: string;
  immediateStatus?: 'completed' | 'processing';
  immediatePreviewUrl?: string;
}

export async function dispatchAiJob(input: AiDispatchInput): Promise<AiDispatchResult> {
  const cfg = await db.getConfig();

  // 1. Image-to-3D via fal.ai (Trellis $0.02/run) configured in /admin or env
  if (
    input.jobType === 'image_to_3d' &&
    cfg.falApiKey &&
    (input.inputUrl?.startsWith('http') || input.inputUrl?.startsWith('data:image/'))
  ) {
    const res = await fetch('https://queue.fal.run/fal-ai/trellis', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Key ${cfg.falApiKey}`,
      },
      body: JSON.stringify({
        image_url: input.inputUrl,
        webhook_url: input.webhookUrl,
      }),
    });
    if (!res.ok) {
      throw new Error(`fal.ai API error: ${res.status}`);
    }
    const data = (await res.json()) as { request_id?: string };
    return {
      provider: 'fal',
      providerJobId: data.request_id || input.jobId,
    };
  }

  // 2. Image-to-3D via Tripo3D configured in /admin or env
  if (input.jobType === 'image_to_3d' && cfg.tripoApiKey) {
    const res = await fetch('https://api.tripo3d.ai/v2/openapi/task', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${cfg.tripoApiKey}`,
      },
      body: JSON.stringify({
        type: 'image_to_model',
        file: { type: 'png', url: input.inputUrl },
      }),
    });
    if (!res.ok) {
      throw new Error(`Tripo API error: ${res.status}`);
    }
    const data = (await res.json()) as { data?: { task_id?: string } };
    return {
      provider: 'tripo',
      providerJobId: data?.data?.task_id || input.jobId,
    };
  }

  // 3. AI Studio Render via OpenAI / Compatible API configured in /admin
  if (input.jobType === 'ai_render' && cfg.openaiApiKey) {
    const renderPrompt = input.prompt || DEFAULT_AI_RENDER_PROMPT;
    const hasReferenceImage =
      Boolean(input.inputUrl) &&
      (input.inputUrl!.startsWith('http') || input.inputUrl!.startsWith('data:image/'));

    if (hasReferenceImage) {
      try {
        const imgResp = await fetch(input.inputUrl!);
        if (imgResp.ok) {
          const imgBlob = await imgResp.blob();
          const form = new FormData();
          form.append('model', cfg.openaiImageModel);
          form.append('prompt', renderPrompt);
          form.append('size', '1024x1024');
          form.append('image', imgBlob, 'viewport.png');

          const editRes = await fetch(`${cfg.openaiBaseUrl}/images/edits`, {
            method: 'POST',
            headers: {
              Authorization: `Bearer ${cfg.openaiApiKey}`,
            },
            body: form,
          });
          if (editRes.ok) {
            const editData = (await editRes.json()) as { data?: Array<{ url?: string; b64_json?: string }> };
            const outUrl =
              editData?.data?.[0]?.url ||
              (editData?.data?.[0]?.b64_json
                ? `data:image/png;base64,${editData.data[0].b64_json}`
                : undefined);
            if (outUrl) {
              return {
                provider: 'openai',
                providerJobId: `openai_${input.jobId}`,
                immediateStatus: 'completed',
                immediatePreviewUrl: outUrl,
              };
            }
          }
        }
      } catch {
        // Fallback to pure text-to-image generation when reference edit endpoint is unavailable
      }
    }

    const res = await fetch(`${cfg.openaiBaseUrl}/images/generations`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${cfg.openaiApiKey}`,
      },
      body: JSON.stringify({
        model: cfg.openaiImageModel,
        prompt: renderPrompt,
        size: '1024x1024',
      }),
    });
    if (!res.ok) {
      const errText = (await res.text().catch(() => '')).slice(0, 200);
      throw new Error(`Image render API error (${res.status}): ${errText || 'Upstream request failed'}`);
    }
    const data = (await res.json()) as { data?: Array<{ url?: string; b64_json?: string }> };
    const url =
      data?.data?.[0]?.url ||
      (data?.data?.[0]?.b64_json ? `data:image/png;base64,${data.data[0].b64_json}` : undefined);
    if (!url) {
      throw new Error('Image render API returned no image output.');
    }
    return {
      provider: 'openai',
      providerJobId: `openai_${input.jobId}`,
      immediateStatus: 'completed',
      immediatePreviewUrl: url,
    };
  }

  // 4. Fallback: Replicate API
  if (input.jobType === 'ai_render' && process.env.REPLICATE_API_TOKEN) {
    const res = await fetch('https://api.replicate.com/v1/predictions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${process.env.REPLICATE_API_TOKEN}`,
      },
      body: JSON.stringify({
        version: 'black-forest-labs/flux-1.1-pro',
        input: {
          prompt:
            input.prompt ||
            'Industrial CAD product studio photography, anodized aluminum and matte polymer, softbox lighting',
        },
        webhook: input.webhookUrl,
        webhook_events_filter: ['completed'],
      }),
    });
    if (!res.ok) {
      throw new Error(`Replicate API error: ${res.status}`);
    }
    const data = (await res.json()) as { id?: string };
    return {
      provider: 'replicate',
      providerJobId: data.id || input.jobId,
    };
  }

  // 5. Local Demo Mock Mode
  return {
    provider: 'mock',
    providerJobId: `mock_${input.jobId}`,
  };
}

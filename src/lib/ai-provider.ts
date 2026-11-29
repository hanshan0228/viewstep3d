import { db } from './db';

export const DEFAULT_AI_RENDER_PROMPT =
  'Industrial CAD product studio photography, anodized aluminum, softbox lighting, 4k';

export function normalizeOpenAiBaseUrl(rawUrl: string): string {
  const trimmed = (rawUrl || 'https://api.openai.com/v1').trim().replace(/\/+$/, '');
  try {
    const parsed = new URL(trimmed);
    if (parsed.pathname === '' || parsed.pathname === '/') {
      return `${trimmed}/v1`;
    }
  } catch {
    // keep raw trimmed string if URL parsing fails
  }
  return trimmed;
}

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

async function runFalAiRender(
  falApiKey: string,
  prompt: string,
  jobId: string
): Promise<AiDispatchResult> {
  const res = await fetch('https://fal.run/fal-ai/flux/schnell', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Key ${falApiKey}`,
    },
    body: JSON.stringify({
      prompt,
      image_size: 'square_hd',
      num_images: 1,
    }),
  });
  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`fal.ai Flux error (${res.status}): ${errText.slice(0, 180)}`);
  }
  const data = (await res.json()) as { images?: Array<{ url?: string }> };
  const url = data?.images?.[0]?.url;
  if (!url) {
    throw new Error('fal.ai Flux returned no image URL.');
  }
  return {
    provider: 'fal',
    providerJobId: `fal_flux_${jobId}`,
    immediateStatus: 'completed',
    immediatePreviewUrl: url,
  };
}

export async function dispatchAiJob(input: AiDispatchInput): Promise<AiDispatchResult> {
  const cfg = await db.getConfig();

  // 1. Image-to-3D via fal.ai (Trellis $0.02/run) configured in /admin or env
  if (input.jobType === 'image_to_3d' && cfg.falApiKey && input.inputUrl?.startsWith('http')) {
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

  // 3. AI Studio Render via OpenAI / Compatible API (auto-fallback to fal.ai Flux on error)
  if (input.jobType === 'ai_render' && cfg.openaiApiKey) {
    const baseUrl = normalizeOpenAiBaseUrl(cfg.openaiBaseUrl);
    const res = await fetch(`${baseUrl}/images/generations`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${cfg.openaiApiKey}`,
      },
      body: JSON.stringify({
        model: cfg.openaiImageModel,
        prompt: input.prompt || DEFAULT_AI_RENDER_PROMPT,
        size: '1024x1024',
      }),
    });
    if (res.ok) {
      const data = (await res.json()) as {
        data?: Array<{ url?: string; b64_json?: string }>;
      };
      const first = data?.data?.[0];
      const previewUrl =
        first?.url || (first?.b64_json ? `data:image/png;base64,${first.b64_json}` : undefined);
      if (previewUrl) {
        return {
          provider: 'openai',
          providerJobId: `openai_${input.jobId}`,
          immediateStatus: 'completed',
          immediatePreviewUrl: previewUrl,
        };
      }
    } else if (!cfg.falApiKey) {
      const errText = await res.text();
      throw new Error(
        `OpenAI Image API error (${res.status}) for model "${cfg.openaiImageModel}": ${errText.slice(0, 180)}`
      );
    }
  }

  // 3b. AI Studio Render via fal.ai Flux Schnell (when falApiKey is configured)
  if (input.jobType === 'ai_render' && cfg.falApiKey) {
    return runFalAiRender(cfg.falApiKey, input.prompt || DEFAULT_AI_RENDER_PROMPT, input.jobId);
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

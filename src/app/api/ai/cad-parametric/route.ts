import { NextRequest, NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth';
import { db } from '@/lib/db';
import { checkRateLimit } from '@/lib/security';
import { screenPromptOrReject } from '@/lib/waffo';
import { normalizeOpenAiBaseUrl } from '@/lib/ai-provider';

export interface ParametricSpec {
  title: string;
  parameters: Record<
    string,
    { label: string; value: number; min: number; max: number; step: number; unit: string }
  >;
  parts: Array<{
    name: string;
    shape: 'box' | 'cylinder' | 'torus';
    sizeExpr: [string, string, string];
    posExpr: [string, string, string];
    color: string;
  }>;
}

function buildMockSpec(prompt: string): ParametricSpec {
  const lower = prompt.toLowerCase();
  if (lower.includes('flange') || lower.includes('pipe') || lower.includes('ring')) {
    return {
      title: 'Parametric Pipe Flange',
      parameters: {
        outerRadius: { label: 'Outer Radius', value: 40, min: 20, max: 80, step: 1, unit: 'mm' },
        hubRadius: { label: 'Hub Radius', value: 20, min: 10, max: 40, step: 1, unit: 'mm' },
        thickness: { label: 'Flange Thickness', value: 8, min: 3, max: 20, step: 0.5, unit: 'mm' },
        hubHeight: { label: 'Hub Height', value: 24, min: 10, max: 60, step: 1, unit: 'mm' },
      },
      parts: [
        {
          name: 'Flange_Base',
          shape: 'cylinder',
          sizeExpr: ['outerRadius', 'outerRadius', 'thickness'],
          posExpr: ['0', 'thickness / 2', '0'],
          color: '#6366f1',
        },
        {
          name: 'Center_Hub',
          shape: 'cylinder',
          sizeExpr: ['hubRadius', 'hubRadius', 'hubHeight'],
          posExpr: ['0', 'hubHeight / 2', '0'],
          color: '#a1a1aa',
        },
      ],
    };
  }

  return {
    title: 'Parametric L-Bracket',
    parameters: {
      width: { label: 'Width', value: 60, min: 20, max: 150, step: 1, unit: 'mm' },
      depth: { label: 'Base Depth', value: 45, min: 20, max: 120, step: 1, unit: 'mm' },
      height: { label: 'Vertical Height', value: 50, min: 20, max: 120, step: 1, unit: 'mm' },
      thickness: { label: 'Wall Thickness', value: 6, min: 2, max: 16, step: 0.5, unit: 'mm' },
    },
    parts: [
      {
        name: 'Horizontal_Base',
        shape: 'box',
        sizeExpr: ['width', 'thickness', 'depth'],
        posExpr: ['0', 'thickness / 2', 'depth / 2 - thickness / 2'],
        color: '#6366f1',
      },
      {
        name: 'Vertical_Wall',
        shape: 'box',
        sizeExpr: ['width', 'height', 'thickness'],
        posExpr: ['0', 'height / 2', '0'],
        color: '#818cf8',
      },
    ],
  };
}

function parseJsonSpec(raw: string): ParametricSpec {
  const cleaned = raw
    .trim()
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();
  return JSON.parse(cleaned) as ParametricSpec;
}

async function runFalCadLlm(
  falApiKey: string,
  systemPrompt: string,
  userPrompt: string
): Promise<ParametricSpec> {
  const res = await fetch('https://fal.run/fal-ai/any-llm', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Key ${falApiKey}`,
    },
    body: JSON.stringify({
      model: 'google/gemini-2.5-flash',
      system_prompt: systemPrompt,
      prompt: userPrompt,
    }),
  });
  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`fal.ai LLM error (${res.status}): ${errText.slice(0, 180)}`);
  }
  const data = (await res.json()) as { output?: string };
  if (!data.output) {
    throw new Error('fal.ai LLM returned empty output');
  }
  return parseJsonSpec(data.output);
}

export async function POST(req: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json(
        { error: 'Please sign in to use CAD AI (20 free credits on signup).' },
        { status: 401 }
      );
    }

    const rate = checkRateLimit(`cad_ai:${user.id}`, 12, 60_000);
    if (!rate.allowed) {
      return NextResponse.json({ error: 'Rate limit exceeded' }, { status: 429 });
    }

    const { prompt, locale } = (await req.json()) as { prompt?: string; locale?: string };
    if (!prompt?.trim()) {
      return NextResponse.json({ error: 'Prompt is required' }, { status: 400 });
    }

    const cfg = await db.getConfig();
    const blockedRes = await screenPromptOrReject(cfg, prompt, locale);
    if (blockedRes) return blockedRes;

    const costCredits = 5;
    if (user.monthlyCredits + user.topupCredits < costCredits) {
      return NextResponse.json(
        { error: 'Insufficient credits. Please upgrade or buy a credit pack.' },
        { status: 402 }
      );
    }

    let spec: ParametricSpec | null = null;
    let provider = 'mock';

    const systemPrompt = [
      'You are a mechanical CAD parametric generator.',
      'Return ONLY valid JSON matching this schema:',
      '{ "title": string, "parameters": { [key]: { "label": string, "value": number, "min": number, "max": number, "step": number, "unit": "mm" } }, "parts": [{ "name": string, "shape": "box"|"cylinder"|"torus", "sizeExpr": [string, string, string], "posExpr": [string, string, string], "color": "#hex" }] }',
      'For box: sizeExpr=[width,height,depth]. For cylinder: sizeExpr=[topRadius,bottomRadius,height]. For torus: sizeExpr=[radius,tube,16].',
      'Expressions in sizeExpr/posExpr must only use parameter keys, numbers, +, -, *, /, spaces, and parentheses.',
    ].join(' ');
    const userPrompt = `Generate a millimeter-accurate CAD part for: ${prompt}`;

    if (cfg.openaiApiKey) {
      const baseUrl = normalizeOpenAiBaseUrl(cfg.openaiBaseUrl);
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 55_000);
      try {
        const aiRes = await fetch(`${baseUrl}/chat/completions`, {
          method: 'POST',
          signal: controller.signal,
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${cfg.openaiApiKey}`,
          },
          body: JSON.stringify({
            model: cfg.openaiModel,
            response_format: { type: 'json_object' },
            messages: [
              { role: 'system', content: systemPrompt },
              { role: 'user', content: userPrompt },
            ],
          }),
        });
        clearTimeout(timer);

        if (aiRes.ok) {
          const aiJson = await aiRes.json();
          const content = aiJson?.choices?.[0]?.message?.content;
          spec = parseJsonSpec(content);
          provider = cfg.openaiModel;
        } else if (!cfg.falApiKey) {
          const errText = await aiRes.text();
          return NextResponse.json(
            {
              error: `OpenAI API Error (${aiRes.status}) [${baseUrl}/chat/completions | model=${cfg.openaiModel}]: ${errText.slice(0, 200)}`,
            },
            { status: 502 }
          );
        }
      } catch (fetchErr) {
        clearTimeout(timer);
        if (!cfg.falApiKey) {
          const isAbort = fetchErr instanceof Error && fetchErr.name === 'AbortError';
          return NextResponse.json(
            {
              error: isAbort
                ? `CAD AI model (${cfg.openaiModel}) timed out after 55s. Try switching to gpt-4.1 or gpt-5-mini in /admin.`
                : 'Failed to reach OpenAI API.',
            },
            { status: isAbort ? 504 : 502 }
          );
        }
      }
    }

    if (!spec && cfg.falApiKey) {
      spec = await runFalCadLlm(cfg.falApiKey, systemPrompt, userPrompt);
      provider = 'fal-gemini-2.5-flash';
    }

    if (!spec) {
      spec = buildMockSpec(prompt);
    }

    const remainingCredits = await db.deductCredits(user.id, costCredits, `cad_${Date.now()}`);

    const jobId = crypto.randomUUID();
    const now = Date.now();
    await db.createJob({
      id: jobId,
      userId: user.id,
      jobType: 'image_to_3d',
      provider,
      status: 'completed',
      prompt,
      costCredits,
      isUnlocked: user.plan === 'pro' || user.plan === 'studio',
      createdAt: now,
      updatedAt: now,
    });

    return NextResponse.json({
      jobId,
      provider,
      remainingCredits,
      spec,
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'CAD AI generation failed' },
      { status: 500 }
    );
  }
}

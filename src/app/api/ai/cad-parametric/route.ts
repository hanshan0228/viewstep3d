import { NextRequest, NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth';
import { db } from '@/lib/db';
import { checkRateLimit } from '@/lib/security';
import { screenPromptOrReject } from '@/lib/waffo';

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
    const chargeRef = `cad_${Date.now()}`;
    let remainingCredits: number;
    try {
      remainingCredits = await db.deductCredits(user.id, costCredits, chargeRef);
    } catch {
      return NextResponse.json(
        { error: 'Insufficient credits. Please upgrade or buy a credit pack.' },
        { status: 402 }
      );
    }

    let spec: ParametricSpec;
    let provider = 'mock';

    try {
      if (cfg.openaiApiKey) {
        const systemPrompt = [
          'You are a mechanical CAD parametric generator.',
          'Return ONLY valid JSON matching this schema:',
          '{ "title": string, "parameters": { [key]: { "label": string, "value": number, "min": number, "max": number, "step": number, "unit": "mm" } }, "parts": [{ "name": string, "shape": "box"|"cylinder"|"torus", "sizeExpr": [string, string, string], "posExpr": [string, string, string], "color": "#hex" }] }',
          'Three.js Y-up coordinate rules: box sizeExpr=[width(X),height(Y),depth(Z)]; cylinder sizeExpr=[topRadius,bottomRadius,height(Y)]; torus sizeExpr=[radius,tube,16]. Place parts relative to y=0 ground (e.g. base center y = thickness / 2).',
          'Expressions in sizeExpr/posExpr must only use parameter keys, numbers, +, -, *, /, spaces, and parentheses.',
          'Example part: {"name":"Base","shape":"box","sizeExpr":["width","thickness","depth"],"posExpr":["0","thickness / 2","0"],"color":"#6366f1"}',
        ].join(' ');

        const payload: Record<string, unknown> = {
          model: cfg.openaiModel,
          response_format: { type: 'json_object' },
          messages: [
            { role: 'system', content: systemPrompt },
            { role: 'user', content: `Generate a millimeter-accurate CAD part for: ${prompt}` },
          ],
        };
        // Cap reasoning effort on GPT-5/6/o-series models to avoid unnecessary quota burn on simple JSON output
        if (/^gpt-(?:5|6|o[1-9])|^o[1-9]/i.test(cfg.openaiModel)) {
          payload.reasoning_effort = 'low';
        }

        const aiRes = await fetch(`${cfg.openaiBaseUrl}/chat/completions`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${cfg.openaiApiKey}`,
          },
          body: JSON.stringify(payload),
        });

        if (!aiRes.ok) {
          const errText = await aiRes.text();
          await db.refundCredits(user.id, costCredits, chargeRef).catch(() => {});
          return NextResponse.json(
            { error: `OpenAI API Error (${aiRes.status}): ${errText.slice(0, 200)}` },
            { status: 502 }
          );
        }

        const aiJson = await aiRes.json();
        const rawContent = String(aiJson?.choices?.[0]?.message?.content || '').trim();
        const cleaned = rawContent
          .replace(/^```(?:json)?\s*/i, '')
          .replace(/\s*```$/i, '')
          .trim();
        spec = JSON.parse(cleaned) as ParametricSpec;
        if (!spec || !Array.isArray(spec.parts) || spec.parts.length === 0) {
          throw new Error('CAD AI returned an invalid geometry specification');
        }
        provider = cfg.openaiModel;
      } else {
        spec = buildMockSpec(prompt);
      }
    } catch (genErr) {
      await db.refundCredits(user.id, costCredits, chargeRef).catch(() => {});
      throw genErr;
    }

    const jobId = crypto.randomUUID();
    const now = Date.now();
    await db.createJob({
      id: jobId,
      userId: user.id,
      jobType: 'cad_ai',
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

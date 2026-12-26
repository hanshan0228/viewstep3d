'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { Sparkles, Loader2, Download, CheckCircle2 } from 'lucide-react';
import { DownloadGateModal } from '@/components/billing/DownloadGateModal';
import { LOCALES, type Locale } from '@/config/site';
import { uploadReferenceAsset } from '@/lib/upload';

const PRESETS = [
  {
    label: 'Anodized Aluminum',
    prompt: 'Brushed anodized aluminum, softbox studio lighting, dark slate',
  },
  {
    label: 'Matte Polymer',
    prompt: 'Matte white industrial polymer, minimalist Apple-style studio',
  },
  {
    label: 'CNC Titanium',
    prompt: 'CNC machined titanium part on carbon fiber workbench, 8k',
  },
];

export default function AiRenderPage() {
  const params = useParams<{ locale?: string }>();
  const rawLocale = params?.locale || 'en';
  const locale: Locale = (LOCALES as readonly string[]).includes(rawLocale)
    ? (rawLocale as Locale)
    : 'en';
  const [snapshot, setSnapshot] = useState<string | null>(null);
  const [prompt, setPrompt] = useState(PRESETS[0].prompt);
  const [jobId, setJobId] = useState<string | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [status, setStatus] = useState<'idle' | 'processing' | 'completed'>('idle');
  const [error, setError] = useState<string | null>(null);
  const [gateOpen, setGateOpen] = useState(false);

  useEffect(() => {
    const saved = sessionStorage.getItem('stepcraft_render_snapshot');
    if (saved) setSnapshot(saved);
  }, []);

  useEffect(() => {
    if (!jobId || status !== 'processing') return;
    const timer = setInterval(async () => {
      const res = await fetch(`/api/ai/job-status?jobId=${jobId}`);
      const data = await res.json();
      if (data.job?.status === 'completed') {
        if (data.job?.previewUrl) setPreviewUrl(data.job.previewUrl);
        setStatus('completed');
        clearInterval(timer);
      } else if (data.job?.status === 'failed') {
        setStatus('idle');
        setError('AI render failed, credits have been refunded.');
        clearInterval(timer);
      }
    }, 1000);
    return () => clearInterval(timer);
  }, [jobId, status]);

  async function handleRender() {
    setError(null);
    setPreviewUrl(null);
    setStatus('processing');
    try {
      let inputUrl: string | undefined;
      let inputR2Key: string | undefined;

      if (snapshot) {
        const snapRes = await fetch(snapshot);
        const snapBlob = await snapRes.blob();
        const uploaded = await uploadReferenceAsset(snapBlob, 'cad-viewport.png');
        if (uploaded.unauthorized) {
          window.location.href = `/login?next=${encodeURIComponent('/ai/ai-render')}`;
          return;
        }
        inputUrl = uploaded.inputUrl;
        inputR2Key = uploaded.inputR2Key;
      }

      const res = await fetch('/api/ai/create-job', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          jobType: 'ai_render',
          prompt,
          inputUrl,
          inputR2Key,
          locale,
        }),
      });
      if (res.status === 401) {
        window.location.href = `/login?next=${encodeURIComponent('/ai/ai-render')}`;
        return;
      }
      if (res.status === 402) {
        setStatus('idle');
        setGateOpen(true);
        return;
      }
      const data = await res.json();
      if (!res.ok) {
        setStatus('idle');
        const refSuffix = data.requestId ? ` (Ref: ${data.requestId})` : '';
        setError(`${data.error || 'Failed to start AI render'}${refSuffix}`);
        return;
      }
      setJobId(data.jobId);
    } catch (err) {
      setStatus('idle');
      setError(err instanceof Error ? err.message : 'Failed to start AI render');
    }
  }

  async function handleDownload() {
    if (!jobId) return;
    const res = await fetch(`/api/download?jobId=${jobId}`);
    if (res.status === 401) {
      window.location.href = `/login?next=${encodeURIComponent('/ai/ai-render')}`;
      return;
    }
    if (res.status === 402) {
      setGateOpen(true);
      return;
    }
    if (res.ok) {
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `viewstep3d-render-${jobId}.png`;
      a.click();
      URL.revokeObjectURL(url);
    } else {
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      setError(data.error || 'Download failed');
    }
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      <h1 className="text-3xl font-bold text-slate-900">AI CAD Studio Render</h1>
      <p className="mt-1 text-sm text-slate-600">
        Turn any plain CAD viewport screenshot into photorealistic marketing visuals in seconds.
      </p>

      <div className="mt-8 grid gap-6 md:grid-cols-2">
        <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-600">
            CAD Viewport Input
          </p>
          <div className="flex h-52 items-center justify-center overflow-hidden rounded-xl border border-slate-200 bg-slate-50">
            {snapshot ? (
              <img src={snapshot} alt="CAD Snapshot" className="h-full w-full object-contain" />
            ) : (
              <p className="px-4 text-center text-xs text-slate-500">
                Open a model in STEP Viewer and click &quot;AI Studio Render&quot; to import its viewport, or run with prompt presets below.
              </p>
            )}
          </div>

          <div className="space-y-2">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-600">
              Material &amp; Lighting Preset
            </p>
            <div className="flex flex-wrap gap-2">
              {PRESETS.map((p) => (
                <button
                  key={p.label}
                  onClick={() => setPrompt(p.prompt)}
                  className={`rounded-lg border px-2.5 py-1 text-left text-xs ${
                    prompt === p.prompt
                      ? 'border-indigo-500 bg-indigo-500/20 text-indigo-700'
                      : 'border-slate-200 bg-slate-50 text-slate-600'
                  }`}
                >
                  {p.label}
                </button>
              ))}
            </div>
            <textarea
              rows={3}
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 p-3 text-sm text-slate-900"
            />
          </div>

          <button
            disabled={status === 'processing'}
            onClick={handleRender}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 py-3 text-sm font-semibold text-white hover:bg-indigo-500 disabled:opacity-50"
          >
            {status === 'processing' ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" /> Rendering...
              </>
            ) : (
              <>
                <Sparkles className="h-4 w-4" /> Generate Studio Render (5 Credits)
              </>
            )}
          </button>

          {error && <p className="text-xs text-red-600">{error}</p>}

          <p className="text-[11px] leading-relaxed text-slate-500">
            All prompts are pre-screened for content safety under our{' '}
            <Link
              href="/legal/acceptable-use-policy"
              className="text-indigo-600 underline"
            >
              Acceptable Use Policy
            </Link>
            .{' '}
            <Link href="/contact#report" className="underline">
              Report abuse
            </Link>
            .
          </p>
        </div>

        <div className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6">
          <div className="flex h-72 flex-col items-center justify-center rounded-xl border border-slate-200 bg-slate-50 p-6 text-center">
            {status === 'idle' && (
              <p className="text-xs text-slate-500">
                Studio render preview will appear here.
              </p>
            )}
            {status === 'processing' && (
              <Loader2 className="h-8 w-8 animate-spin text-indigo-600" />
            )}
            {status === 'completed' && (
              previewUrl && (previewUrl.startsWith('data:image/') || previewUrl.startsWith('http') || previewUrl.startsWith('/')) ? (
                <img
                  src={previewUrl}
                  alt="AI Studio Render"
                  className="h-full w-full rounded-lg object-contain"
                />
              ) : (
                <div className="space-y-2">
                  <CheckCircle2 className="mx-auto h-9 w-9 text-emerald-600" />
                  <p className="text-sm font-semibold text-slate-900">
                    4K Studio Render Completed
                  </p>
                  <p className="text-xs text-slate-600">{prompt}</p>
                </div>
              )
            )}
          </div>

          <button
            disabled={status !== 'completed'}
            onClick={handleDownload}
            className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl border border-slate-300 bg-slate-100 py-3 text-sm font-semibold text-slate-900 hover:bg-slate-200 disabled:opacity-40"
          >
            <Download className="h-4 w-4" />
            Download 4K PNG
          </button>
        </div>
      </div>

      <section className="mt-14 grid gap-6 md:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-6">
          <h2 className="text-lg font-bold text-slate-900">
            How to Get Clean Photorealistic CAD Product Renders
          </h2>
          <ol className="mt-3 space-y-2.5 text-sm leading-relaxed text-slate-700">
            <li>
              <strong className="text-slate-900">1. Frame an Isometric View:</strong> Open your
              .STEP, .STL, or .GLB model in our{' '}
              <Link href="/step-viewer" className="font-medium text-indigo-600 underline">
                Online STEP Viewer
              </Link>
              , click ISO or orbit to a 3/4 hero angle with generous margin, then click AI Studio Render.
            </li>
            <li>
              <strong className="text-slate-900">2. Specify Physical Finishes:</strong> Describe
              real manufacturing surfaces—bead-blasted 6061 aluminum, matte SLS nylon PA12, clear
              polycarbonate, or machined titanium—alongside lighting (softbox, rim light, dark studio).
            </li>
            <li>
              <strong className="text-slate-900">3. Export 4K Marketing Visuals:</strong> Download
              high-resolution PNG renders for Kickstarter pages, hardware pitch decks, Shopify listings,
              and client design sign-offs without setting up KeyShot or Blender Cycles scenes.
            </li>
          </ol>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6">
          <h2 className="text-lg font-bold text-slate-900">
            AI CAD Render vs. Traditional Offline Raytracing
          </h2>
          <div className="mt-3 overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-700">
              <thead className="border-b border-slate-200 text-slate-900">
                <tr>
                  <th className="py-2 pr-3">Workflow</th>
                  <th className="py-2 pr-3">Setup Time</th>
                  <th className="py-2">Best Use Case</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                <tr>
                  <td className="py-2 pr-3 font-medium text-slate-900">ViewStep3D AI Render</td>
                  <td className="py-2 pr-3">10–20 seconds</td>
                  <td className="py-2">Concept reviews, pitch decks, CMF finish exploration</td>
                </tr>
                <tr>
                  <td className="py-2 pr-3 font-medium text-slate-900">KeyShot / Blender Cycles</td>
                  <td className="py-2 pr-3">30–120 minutes</td>
                  <td className="py-2">Pixel-exact optical glass, custom UV decals, animations</td>
                </tr>
                <tr>
                  <td className="py-2 pr-3 font-medium text-slate-900">Local WebGL Viewport</td>
                  <td className="py-2 pr-3">Instant (Free)</td>
                  <td className="py-2">NDA engineering checks, section cuts, mm measurements</td>
                </tr>
              </tbody>
            </table>
          </div>
          <p className="mt-3 text-xs leading-relaxed text-slate-600">
            Privacy note: Your CAD file is never uploaded—only the 2D viewport snapshot you explicitly
            send to AI Studio Render is transmitted to the cloud rendering model.
          </p>
        </div>
      </section>

      <DownloadGateModal
        open={gateOpen}
        onClose={() => setGateOpen(false)}
        onUnlocked={() => {}}
      />
    </div>
  );
}

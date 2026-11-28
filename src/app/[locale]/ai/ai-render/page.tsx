'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { Sparkles, Loader2, Download, CheckCircle2 } from 'lucide-react';
import { DownloadGateModal } from '@/components/billing/DownloadGateModal';
import { LOCALES, localePath, type Locale } from '@/config/site';

const PRESETS = [
  'Brushed anodized aluminum, softbox studio lighting, dark slate',
  'Matte white industrial polymer, minimalist Apple-style studio',
  'CNC machined titanium part on carbon fiber workbench, 8k',
];

export default function AiRenderPage() {
  const params = useParams<{ locale?: string }>();
  const rawLocale = params?.locale || 'en';
  const locale: Locale = (LOCALES as readonly string[]).includes(rawLocale)
    ? (rawLocale as Locale)
    : 'en';
  const [snapshot, setSnapshot] = useState<string | null>(null);
  const [prompt, setPrompt] = useState(PRESETS[0]);
  const [jobId, setJobId] = useState<string | null>(null);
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
        setStatus('completed');
        clearInterval(timer);
      }
    }, 1000);
    return () => clearInterval(timer);
  }, [jobId, status]);

  async function handleRender() {
    setError(null);
    setStatus('processing');
    try {
      const res = await fetch('/api/ai/create-job', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          jobType: 'ai_render',
          prompt,
          locale,
        }),
      });
      if (res.status === 401) {
        window.location.href = localePath(locale, '/login');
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
      window.location.href = '/login';
      return;
    }
    if (res.status === 402) {
      setGateOpen(true);
      return;
    }
    if (res.ok) {
      alert('Unlocked! High-resolution 4K studio render download started.');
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
              {PRESETS.map((p, idx) => (
                <button
                  key={idx}
                  onClick={() => setPrompt(p)}
                  className={`rounded-lg border px-2.5 py-1 text-left text-xs ${
                    prompt === p
                      ? 'border-indigo-500 bg-indigo-500/20 text-indigo-700'
                      : 'border-slate-200 bg-slate-50 text-slate-600'
                  }`}
                >
                  Preset {idx + 1}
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
              href={localePath(locale, '/legal/acceptable-use-policy')}
              className="text-indigo-600 underline"
            >
              Acceptable Use Policy
            </Link>
            .{' '}
            <Link href={localePath(locale, '/contact#report')} className="underline">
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
              <div className="space-y-2">
                <CheckCircle2 className="mx-auto h-9 w-9 text-emerald-600" />
                <p className="text-sm font-semibold text-slate-900">
                  4K Studio Render Completed
                </p>
                <p className="text-xs text-slate-600">{prompt}</p>
              </div>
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

      <DownloadGateModal
        open={gateOpen}
        onClose={() => setGateOpen(false)}
        onUnlocked={() => {}}
      />
    </div>
  );
}

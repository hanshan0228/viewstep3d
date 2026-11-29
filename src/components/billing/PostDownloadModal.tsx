'use client';

import React from 'react';
import Link from 'next/link';
import { CheckCircle2, Sparkles, Factory, Crown, X } from 'lucide-react';

interface PostDownloadModalProps {
  open: boolean;
  fileName: string;
  quoteUrl?: string;
  onClose: () => void;
}

export function PostDownloadModal({
  open,
  fileName,
  quoteUrl = 'https://www.pcbway.com/rapid-prototyping/',
  onClose,
}: PostDownloadModalProps) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-sm">
      <div className="relative w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl">
        <button
          onClick={onClose}
          aria-label="Close"
          className="absolute right-4 top-4 rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="flex items-center gap-2 text-emerald-600">
          <CheckCircle2 className="h-5 w-5" />
          <span className="text-xs font-semibold uppercase tracking-wider">
            Download Started
          </span>
        </div>

        <h3 className="mt-2 text-lg font-bold text-slate-900">
          {fileName} is ready!
        </h3>
        <p className="mt-1 text-xs text-slate-600">
          What would you like to do next with your 3D model?
        </p>

        <div className="mt-5 space-y-3">
          <Link
            href="/ai/cad-ai"
            className="flex items-center justify-between rounded-xl border border-indigo-200 bg-indigo-50/80 p-3.5 transition hover:bg-indigo-50"
          >
            <div className="flex items-start gap-2.5">
              <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-indigo-600" />
              <div>
                <p className="text-xs font-bold text-slate-900">
                  Claim 20 Free AI 3D Credits
                </p>
                <p className="text-[11px] text-slate-600">
                  Generate custom parametric brackets or studio product renders.
                </p>
              </div>
            </div>
            <span className="text-xs font-semibold text-indigo-600">Try →</span>
          </Link>

          <a
            href={quoteUrl}
            target="_blank"
            rel="sponsored noopener noreferrer"
            className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 p-3.5 transition hover:border-emerald-400 hover:bg-emerald-50/50"
          >
            <div className="flex items-start gap-2.5">
              <Factory className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
              <div>
                <p className="text-xs font-bold text-slate-900">
                  Order CNC / 3D Print Prototype
                </p>
                <p className="text-[11px] text-slate-600">
                  Upload this file for instant factory manufacturing quotes.
                </p>
              </div>
            </div>
            <span className="text-xs font-semibold text-emerald-600">Quote →</span>
          </a>

          <Link
            href="/pricing"
            className="flex items-center justify-between rounded-xl border border-amber-200 bg-amber-50/60 p-3.5 transition hover:bg-amber-50"
          >
            <div className="flex items-start gap-2.5">
              <Crown className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
              <div>
                <p className="text-xs font-bold text-slate-900">
                  Starter Pack ($4.9) &amp; Pro Studio
                </p>
                <p className="text-[11px] text-slate-600">
                  Unlock 4K watermark-free renders &amp; commercial AI 3D exports.
                </p>
              </div>
            </div>
            <span className="text-xs font-semibold text-amber-700">Plans →</span>
          </Link>
        </div>
      </div>
    </div>
  );
}

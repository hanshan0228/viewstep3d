'use client';

import dynamic from 'next/dynamic';
import type { ComponentProps } from 'react';
import type { ModelViewer as ModelViewerComponent } from './ModelViewer';

const DynamicModelViewer = dynamic(
  () => import('./ModelViewer').then((m) => m.ModelViewer),
  {
    ssr: false,
    loading: () => (
      <div className="flex min-h-[540px] w-full flex-col items-center justify-center gap-2 rounded-2xl border border-slate-200 bg-white px-6 text-center text-sm text-slate-600">
        <span className="font-semibold text-slate-900">
          Initializing Local WebAssembly CAD Engine...
        </span>
        <span className="text-xs text-slate-500">
          100% browser-side Open CASCADE viewer for .step, .stp, .iges, .stl, .obj, and .glb files.
        </span>
      </div>
    ),
  }
);

export function LazyModelViewer(
  props: ComponentProps<typeof ModelViewerComponent>
) {
  return <DynamicModelViewer {...props} />;
}

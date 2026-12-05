'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { STLExporter } from 'three/examples/jsm/exporters/STLExporter.js';
import { Sparkles, Download, Loader2, Sliders } from 'lucide-react';
import { DownloadGateModal } from '@/components/billing/DownloadGateModal';
import { LOCALES, localePath, type Locale } from '@/config/site';

interface ParamDef {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  unit: string;
}

interface ParametricSpec {
  title: string;
  parameters: Record<string, ParamDef>;
  parts: Array<{
    name: string;
    shape: 'box' | 'cylinder' | 'torus';
    sizeExpr: [string, string, string];
    posExpr: [string, string, string];
    color: string;
  }>;
}

/**
 * Safe arithmetic evaluator for parametric CAD expressions (no raw eval).
 */
function evalExpr(expr: string, vars: Record<string, number>): number {
  let resolved = expr;
  const keys = Object.keys(vars).sort((a, b) => b.length - a.length);
  for (const k of keys) {
    resolved = resolved.replaceAll(k, String(vars[k]));
  }
  if (!/^[0-9+\-*/().\s]+$/.test(resolved)) return 10;
  try {
    const fn = new Function(`return (${resolved});`);
    const num = Number(fn());
    return Number.isFinite(num) ? num : 10;
  } catch {
    return 10;
  }
}

export default function CadAiPage() {
  const params = useParams<{ locale?: string }>();
  const rawLocale = params?.locale || 'en';
  const locale: Locale = (LOCALES as readonly string[]).includes(rawLocale)
    ? (rawLocale as Locale)
    : 'en';
  const mountRef = useRef<HTMLDivElement | null>(null);
  const groupRef = useRef<THREE.Group | null>(null);

  const [prompt, setPrompt] = useState('L-shaped mounting bracket 60x45x50mm');
  const [spec, setSpec] = useState<ParametricSpec | null>(null);
  const [paramValues, setParamValues] = useState<Record<string, number>>({});
  const [jobId, setJobId] = useState<string | null>(null);
  const [provider, setProvider] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [gateOpen, setGateOpen] = useState(false);

  // Initialize Three.js viewport
  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#f1f5f9');

    const camera = new THREE.PerspectiveCamera(
      45,
      container.clientWidth / Math.max(container.clientHeight, 1),
      0.1,
      5000
    );
    camera.position.set(110, 85, 130);

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(container.clientWidth, container.clientHeight);
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;

    scene.add(new THREE.HemisphereLight(0xffffff, 0x333344, 1.1));
    const dir = new THREE.DirectionalLight(0xffffff, 1.3);
    dir.position.set(100, 150, 100);
    scene.add(dir);
    scene.add(new THREE.GridHelper(240, 24, 0xcbd5e1, 0xe2e8f0));

    const group = new THREE.Group();
    scene.add(group);
    groupRef.current = group;

    let raf = 0;
    const animate = () => {
      raf = requestAnimationFrame(animate);
      controls.update();
      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(raf);
      controls.dispose();
      renderer.dispose();
    };
  }, []);

  // Rebuild parametric geometry whenever sliders move
  useEffect(() => {
    const group = groupRef.current;
    if (!group || !spec) return;

    while (group.children.length > 0) {
      const child = group.children[0] as THREE.Mesh;
      child.geometry?.dispose();
      (child.material as THREE.Material)?.dispose();
      group.remove(child);
    }

    for (const part of spec.parts) {
      const s0 = Math.max(1, evalExpr(part.sizeExpr[0], paramValues));
      const s1 = Math.max(1, evalExpr(part.sizeExpr[1], paramValues));
      const s2 = Math.max(1, evalExpr(part.sizeExpr[2], paramValues));
      const p0 = evalExpr(part.posExpr[0], paramValues);
      const p1 = evalExpr(part.posExpr[1], paramValues);
      const p2 = evalExpr(part.posExpr[2], paramValues);

      let geom: THREE.BufferGeometry;
      if (part.shape === 'cylinder') {
        geom = new THREE.CylinderGeometry(s0, s1, s2, 48);
      } else if (part.shape === 'torus') {
        geom = new THREE.TorusGeometry(s0, Math.min(s1, s0 * 0.45), 16, 48);
      } else {
        geom = new THREE.BoxGeometry(s0, s1, s2);
      }

      const mat = new THREE.MeshStandardMaterial({
        color: part.color || '#6366f1',
        metalness: 0.35,
        roughness: 0.4,
      });
      const mesh = new THREE.Mesh(geom, mat);
      mesh.position.set(p0, p1, p2);
      mesh.name = part.name;
      group.add(mesh);
    }
  }, [spec, paramValues]);

  async function handleGenerate(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch('/api/ai/cad-parametric', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt, locale }),
      });
      if (res.status === 401) {
        window.location.href = localePath(locale, '/login');
        return;
      }
      if (res.status === 402) {
        setGateOpen(true);
        return;
      }
      const data = await res.json();
      if (!res.ok) {
        const refSuffix = data.requestId ? ` (Ref: ${data.requestId})` : '';
        throw new Error(`${data.error || 'Generation failed'}${refSuffix}`);
      }

      setJobId(data.jobId);
      setProvider(data.provider);
      setSpec(data.spec);
      const initVals: Record<string, number> = {};
      for (const [k, def] of Object.entries(data.spec.parameters as Record<string, ParamDef>)) {
        initVals[k] = def.value;
      }
      setParamValues(initVals);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed');
    } finally {
      setLoading(false);
    }
  }

  async function handleExportStl() {
    if (!groupRef.current || !jobId) return;
    // Verify download permission via Download Gate
    const gateRes = await fetch(`/api/download?jobId=${jobId}`);
    if (gateRes.status === 402) {
      setGateOpen(true);
      return;
    }

    const buffer = new STLExporter().parse(groupRef.current, { binary: true }) as DataView;
    const blob = new Blob([buffer.buffer as ArrayBuffer], { type: 'application/sla' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${(spec?.title || 'parametric-part').toLowerCase().replace(/\s+/g, '-')}.stl`;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">
            Parametric CAD AI (Millimeter-Accurate)
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Describe any mechanical part, tweak live millimeter sliders, and export printable STL.
          </p>
        </div>
        {provider && (
          <span className="rounded-lg border border-slate-200 bg-white px-3 py-1 text-xs text-indigo-700">
            Engine: {provider}
          </span>
        )}
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-3">
        <div className="space-y-5 rounded-2xl border border-slate-200 bg-white p-6">
          <form onSubmit={handleGenerate} className="space-y-3">
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600">
              1. Describe Your CAD Part
            </label>
            <textarea
              rows={3}
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="e.g. Pipe flange 80mm outer diameter with 24mm center hub"
              className="w-full rounded-xl border border-slate-200 bg-slate-50 p-3 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none"
            />
            <button
              type="submit"
              disabled={loading}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 py-2.5 text-sm font-semibold text-white hover:bg-indigo-500 disabled:opacity-50"
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" /> Generating CAD...
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4" /> Generate Parametric CAD (5 Credits)
                </>
              )}
            </button>
          </form>

          {error && <p className="text-xs text-red-600">{error}</p>}

          <p className="text-[11px] leading-relaxed text-slate-500">
            Prompts are pre-screened under our{' '}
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

          {spec && (
            <div className="space-y-4 border-t border-slate-200 pt-4">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-indigo-600">
                <Sliders className="h-3.5 w-3.5" />
                Live Parameter Sliders
              </div>
              {Object.entries(spec.parameters).map(([k, def]) => (
                <div key={k} className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="text-slate-700">{def.label}</span>
                    <span className="font-mono text-indigo-700">
                      {paramValues[k] ?? def.value} {def.unit}
                    </span>
                  </div>
                  <input
                    type="range"
                    min={def.min}
                    max={def.max}
                    step={def.step}
                    value={paramValues[k] ?? def.value}
                    onChange={(e) =>
                      setParamValues((prev) => ({
                        ...prev,
                        [k]: Number(e.target.value),
                      }))
                    }
                    className="w-full accent-indigo-500"
                  />
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-4 lg:col-span-2">
          <div
            ref={mountRef}
            className="h-[440px] w-full overflow-hidden rounded-xl border border-slate-200 bg-slate-50"
          />
          <div className="mt-4 flex items-center justify-between">
            <span className="text-xs text-slate-600">
              {spec ? spec.title : 'Generate a part on the left to preview and tune dimensions.'}
            </span>
            <button
              disabled={!spec}
              onClick={handleExportStl}
              className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-500 disabled:opacity-40"
            >
              <Download className="h-4 w-4" />
              Export Millimeter STL
            </button>
          </div>
        </div>
      </div>

      <DownloadGateModal
        open={gateOpen}
        onClose={() => setGateOpen(false)}
        onUnlocked={() => {}}
      />

      {/* Showcase Examples */}
      <section className="mt-12">
        <h2 className="text-base font-bold text-slate-900">
          Example Parametric CAD Prompts (Click to Try)
        </h2>
        <div className="mt-4 grid gap-4 md:grid-cols-3">
          {[
            {
              title: 'L-Shaped Mounting Bracket',
              prompt: 'L-shaped mounting bracket 60x45x50mm with 6mm wall thickness',
              tag: 'Mechanical',
            },
            {
              title: 'Pipe Flange Hub',
              prompt: 'Circular pipe flange 80mm outer diameter with 40mm center hub',
              tag: 'Piping / CNC',
            },
            {
              title: 'NEMA17 Stepper Mount',
              prompt: 'NEMA17 stepper motor L-bracket 42mm wide with reinforced base',
              tag: '3D Printing',
            },
          ].map((ex) => (
            <button
              key={ex.title}
              type="button"
              onClick={() => setPrompt(ex.prompt)}
              className="rounded-xl border border-slate-200 bg-white p-4 text-left shadow-sm transition hover:border-indigo-400"
            >
              <span className="rounded bg-indigo-50 px-2 py-0.5 text-[10px] font-semibold uppercase text-indigo-600">
                {ex.tag}
              </span>
              <p className="mt-2 text-sm font-semibold text-slate-900">{ex.title}</p>
              <p className="mt-1 text-xs text-slate-600">{ex.prompt}</p>
            </button>
          ))}
        </div>
      </section>

      {/* SEO & Engineering Guide */}
      <section className="mt-12 grid gap-6 border-t border-slate-200 pt-10 md:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-6">
          <h2 className="text-lg font-bold text-slate-900">
            How Millimeter Parametric CAD AI Works
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-slate-600">
            Unlike organic AI mesh generators that guess unscaled polygons, Parametric CAD AI translates your mechanical prompt into explicit geometric primitives and millimeter expressions. Every slider updates the Three.js CSG assembly in real time before exporting binary STL.
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-6">
          <h2 className="text-lg font-bold text-slate-900">
            Best Use Cases &amp; Next Workflow Steps
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-slate-600">
            Ideal for rapid mounting brackets, stepper motor plates, pipe flanges, and simple enclosures. After exporting your STL, inspect manifold dimensions in our{' '}
            <Link href={localePath(locale, '/stl-viewer')} className="font-medium text-indigo-600 underline">
              STL Viewer
            </Link>{' '}
            or estimate filament cost in the{' '}
            <Link href={localePath(locale, '/3d-print-calculator')} className="font-medium text-indigo-600 underline">
              3D Print Calculator
            </Link>
            .
          </p>
        </div>
      </section>
    </div>
  );
}

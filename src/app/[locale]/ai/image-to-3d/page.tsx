'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { Sparkles, Upload, Download, Loader2 } from 'lucide-react';
import { DownloadGateModal } from '@/components/billing/DownloadGateModal';
import { LOCALES, localePath, type Locale } from '@/config/site';
import { uploadReferenceAsset } from '@/lib/upload';

export default function ImageTo3DPage() {
  const params = useParams<{ locale?: string }>();
  const rawLocale = params?.locale || 'en';
  const locale: Locale = (LOCALES as readonly string[]).includes(rawLocale)
    ? (rawLocale as Locale)
    : 'en';
  const previewMountRef = useRef<HTMLDivElement | null>(null);
  const [previewImg, setPreviewImg] = useState<string | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [prompt, setPrompt] = useState('Watertight mechanical bracket for 3D printing');
  const [rightsConfirmed, setRightsConfirmed] = useState(false);
  const [credits, setCredits] = useState<number>(20);
  const [plan, setPlan] = useState<string>('free');
  const [jobId, setJobId] = useState<string | null>(null);
  const [previewModelUrl, setPreviewModelUrl] = useState<string | null>(null);
  const [status, setStatus] = useState<'idle' | 'processing' | 'completed' | 'failed'>('idle');
  const [gateOpen, setGateOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch('/api/ai/job-status')
      .then((r) => r.json())
      .then((d) => {
        if (typeof d.credits === 'number') setCredits(d.credits);
        if (d.plan) setPlan(d.plan);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (!jobId || status !== 'processing') return;
    const timer = setInterval(async () => {
      const res = await fetch(`/api/ai/job-status?jobId=${jobId}`);
      const data = await res.json();
      if (data.job?.status === 'completed') {
        setStatus('completed');
        if (data.job?.previewUrl) setPreviewModelUrl(data.job.previewUrl);
        if (typeof data.credits === 'number') setCredits(data.credits);
        clearInterval(timer);
      } else if (data.job?.status === 'failed') {
        setStatus('failed');
        setError('Generation failed, credits refunded.');
        clearInterval(timer);
      }
    }, 1000);
    return () => clearInterval(timer);
  }, [jobId, status]);

  // Mount interactive 360-degree Three.js preview when completed
  useEffect(() => {
    if (status !== 'completed') return;
    const container = previewMountRef.current;
    if (!container) return;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#f1f5f9');
    const camera = new THREE.PerspectiveCamera(
      45,
      container.clientWidth / Math.max(container.clientHeight, 1),
      0.1,
      100
    );
    camera.position.set(3.2, 2.4, 3.6);

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(container.clientWidth, container.clientHeight);
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.autoRotate = true;
    controls.autoRotateSpeed = 3.0;

    scene.add(new THREE.HemisphereLight(0xffffff, 0x333344, 1.2));
    const dir = new THREE.DirectionalLight(0xffffff, 1.3);
    dir.position.set(5, 8, 5);
    scene.add(dir);

    const fallbackMesh = new THREE.Mesh(
      new THREE.TorusKnotGeometry(0.9, 0.28, 128, 24),
      new THREE.MeshStandardMaterial({
        color: 0x818cf8,
        metalness: 0.4,
        roughness: 0.3,
      })
    );

    if (previewModelUrl && previewModelUrl.startsWith('http')) {
      new GLTFLoader().load(
        previewModelUrl,
        (gltf) => {
          scene.add(gltf.scene);
        },
        undefined,
        () => {
          scene.add(fallbackMesh);
        }
      );
    } else {
      scene.add(fallbackMesh);
    }

    let raf = 0;
    const loop = () => {
      raf = requestAnimationFrame(loop);
      controls.update();
      renderer.render(scene, camera);
    };
    loop();

    return () => {
      cancelAnimationFrame(raf);
      fallbackMesh.geometry.dispose();
      (fallbackMesh.material as THREE.Material).dispose();
      controls.dispose();
      renderer.dispose();
    };
  }, [status, previewModelUrl]);

  async function handleGenerate() {
    if (!selectedFile) {
      setError('Please upload a reference image (PNG, JPG, or WebP) first.');
      return;
    }
    if (!rightsConfirmed) {
      setError('Please confirm image ownership/authorization and Acceptable Use Policy compliance.');
      return;
    }
    setError(null);
    setStatus('processing');
    try {
      let inputUrl: string | undefined;
      let inputR2Key: string | undefined;

      if (selectedFile) {
        const uploaded = await uploadReferenceAsset(selectedFile, selectedFile.name || 'image.png');
        if (uploaded.unauthorized) {
          window.location.href = localePath(locale, '/login');
          return;
        }
        inputUrl = uploaded.inputUrl;
        inputR2Key = uploaded.inputR2Key;
      }

      const res = await fetch('/api/ai/create-job', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          jobType: 'image_to_3d',
          prompt,
          inputUrl,
          inputR2Key,
          rightsConfirmed,
          locale,
        }),
      });
      if (res.status === 401) {
        window.location.href = localePath(locale, '/login');
        return;
      }
      const data = await res.json();
      if (res.status === 402) {
        setStatus('idle');
        setGateOpen(true);
        return;
      }
      if (!res.ok) {
        const refSuffix = data.requestId ? ` (Ref: ${data.requestId})` : '';
        throw new Error(`${data.error || 'Failed'}${refSuffix}`);
      }
      setJobId(data.jobId);
      setCredits(data.remainingCredits);
    } catch (err) {
      setStatus('failed');
      setError(err instanceof Error ? err.message : 'Error');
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
      const blob = await res.blob();
      const disp = res.headers.get('content-disposition') || '';
      const nameMatch = disp.match(/filename="([^"]+)"/i);
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = nameMatch?.[1] || `viewstep3d-${jobId}.glb`;
      a.click();
      URL.revokeObjectURL(url);
    }
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Image to 3D AI Generator</h1>
          <p className="mt-1 text-sm text-slate-600">
            Turn any 2D photo, logo, or sketch into a printable STL or textured GLB model.
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs">
          <span className="text-slate-600">Credits: </span>
          <span className="font-bold text-indigo-600">{credits}</span>
          <span className="ml-2 rounded bg-slate-100 px-1.5 py-0.5 uppercase text-slate-700">
            {plan}
          </span>
        </div>
      </div>

      <div className="mt-8 grid gap-6 md:grid-cols-2">
        <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6">
          <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600">
            1. Reference Image (PNG / JPG)
          </label>
          <label className="flex h-48 cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-slate-50 hover:border-indigo-500">
            {previewImg ? (
              <img
                src={previewImg}
                alt="Preview"
                className="h-full w-full rounded-xl object-contain p-2"
              />
            ) : (
              <>
                <Upload className="h-7 w-7 text-indigo-600" />
                <span className="mt-2 text-xs text-slate-600">
                  Click to upload image (or generate with prompt only)
                </span>
              </>
            )}
            <input
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) {
                  setSelectedFile(f);
                  setPreviewImg(URL.createObjectURL(f));
                }
              }}
            />
          </label>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600">
              2. Mesh Guidance Prompt
            </label>
            <textarea
              rows={3}
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              className="mt-2 w-full rounded-xl border border-slate-200 bg-slate-50 p-3 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none"
            />
          </div>

          <label className="flex items-start gap-2 rounded-xl border border-slate-200 bg-slate-50 p-3 text-[11px] leading-relaxed text-slate-600">
            <input
              type="checkbox"
              checked={rightsConfirmed}
              onChange={(e) => setRightsConfirmed(e.target.checked)}
              className="mt-0.5 accent-indigo-600"
            />
            <span>
              I confirm that any uploaded photo/image is my own or I hold explicit consent from the
              copyright owner and depicted person(s), and I comply with the{' '}
              <Link
                href={localePath(locale, '/legal/acceptable-use-policy')}
                className="font-medium text-indigo-600 underline"
              >
                Acceptable Use Policy
              </Link>{' '}
              (no unauthorized third-party portraits, NSFW, deepfakes, or NCII).{' '}
              <Link
                href={localePath(locale, '/contact#report')}
                className="underline hover:text-slate-800"
              >
                Report abuse
              </Link>
              .
            </span>
          </label>

          <button
            disabled={status === 'processing'}
            onClick={handleGenerate}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 py-3 text-sm font-semibold text-white hover:bg-indigo-500 disabled:opacity-50"
          >
            {status === 'processing' ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" /> Generating 3D Mesh...
              </>
            ) : (
              <>
                <Sparkles className="h-4 w-4" /> Generate 3D Model (10 Credits)
              </>
            )}
          </button>

          <p className="text-[11px] text-slate-500">
            20 free signup credits cover 360° interactive web previews. Downloading high-resolution
            STL/GLB print files requires Starter Pack ($4.9 one-time) or Pro.
          </p>

          {error && <p className="text-xs text-red-600">{error}</p>}
        </div>

        <div className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-600">
              3D Interactive Preview (Free) &amp; Export
            </p>
            <div className="mt-4 flex h-64 flex-col items-center justify-center overflow-hidden rounded-xl border border-slate-200 bg-slate-50 text-center">
              {status === 'idle' && (
                <p className="px-4 text-xs text-slate-500">
                  Your AI-reconstructed 3D mesh preview will appear here.
                </p>
              )}
              {status === 'processing' && (
                <div className="space-y-2 text-indigo-700">
                  <Loader2 className="mx-auto h-8 w-8 animate-spin" />
                  <p className="text-xs">Running neural 3D reconstruction...</p>
                </div>
              )}
              {status === 'completed' && (
                <div ref={previewMountRef} className="h-full w-full" />
              )}
            </div>
          </div>

          <button
            disabled={status !== 'completed'}
            onClick={handleDownload}
            className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl border border-slate-300 bg-slate-100 py-3 text-sm font-semibold text-slate-900 hover:bg-slate-200 disabled:opacity-40"
          >
            <Download className="h-4 w-4" />
            Download High-Res STL
          </button>
        </div>
      </div>

      <DownloadGateModal
        open={gateOpen}
        onClose={() => setGateOpen(false)}
        onUnlocked={() => {
          setPlan('pro');
          setCredits((c) => c + 500);
        }}
      />

      {/* SEO & Engineering Guidance */}
      <section className="mt-14 space-y-8 border-t border-slate-200 pt-10">
        <div className="grid gap-6 md:grid-cols-2">
          <div className="rounded-2xl border border-slate-200 bg-white p-6">
            <h2 className="text-lg font-bold text-slate-900">
              How to Convert a 2D Photo or Logo into a 3D-Printable STL
            </h2>
            <ol className="mt-3 space-y-2 text-sm text-slate-700">
              <li>1. Upload a clear front-facing PNG or JPG image with even lighting and clean edges.</li>
              <li>2. Describe thickness, base support, or watertight print requirements in the guidance prompt.</li>
              <li>3. Inspect the reconstructed 3D mesh in the interactive WebGL viewport before exporting to STL or GLB.</li>
              <li>4. Verify millimeter scale inside our free STL Viewer or 3D Print Cost Calculator before slicing.</li>
            </ol>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-6">
            <h2 className="text-lg font-bold text-slate-900">
              AI Image-to-3D vs. Lithophane vs. SVG Extrusion
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-slate-600">
              Neural Image-to-3D is ideal for sculpted figurines, tabletop props, and organic shapes.
              For backlit family photos, use our local{' '}
              <Link href={localePath(locale, '/lithophane-maker')} className="font-medium text-indigo-600 underline">
                Lithophane Maker
              </Link>{' '}
              for zero-cost instant STL output. For crisp flat logos, badges, or keychains, use our{' '}
              <Link href={localePath(locale, '/svg-to-stl')} className="font-medium text-indigo-600 underline">
                SVG to STL Extruder
              </Link>
              .
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}

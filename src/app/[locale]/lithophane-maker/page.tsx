'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { STLExporter } from 'three/examples/jsm/exporters/STLExporter.js';
import { Upload, Download, Image as ImageIcon, Sparkles } from 'lucide-react';
import { PostDownloadModal } from '@/components/billing/PostDownloadModal';
import { LOCALES, localePath, type Locale } from '@/config/site';

export default function LithophaneMakerPage() {
  const params = useParams<{ locale?: string }>();
  const rawLocale = params?.locale || 'en';
  const locale: Locale = (LOCALES as readonly string[]).includes(rawLocale)
    ? (rawLocale as Locale)
    : 'en';
  const mountRef = useRef<HTMLDivElement | null>(null);
  const meshRef = useRef<THREE.Mesh | null>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);

  const [imgSrc, setImgSrc] = useState<string | null>(null);
  const [rightsConfirmed, setRightsConfirmed] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [widthMm, setWidthMm] = useState(100);
  const [minThick, setMinThick] = useState(0.8);
  const [maxThick, setMaxThick] = useState(3.2);
  const [resolution, setResolution] = useState(120);
  const [ready, setReady] = useState(false);
  const [downloaded, setDownloaded] = useState(false);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#f1f5f9');
    sceneRef.current = scene;

    const camera = new THREE.PerspectiveCamera(
      45,
      container.clientWidth / Math.max(container.clientHeight, 1),
      0.1,
      2000
    );
    camera.position.set(0, -100, 140);

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(container.clientWidth, container.clientHeight);
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;

    scene.add(new THREE.HemisphereLight(0xffffff, 0xcbd5e1, 1.1));
    const dir = new THREE.DirectionalLight(0xffffff, 1.2);
    dir.position.set(60, 80, 120);
    scene.add(dir);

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

  function buildLithophaneFromCanvas(canvas: HTMLCanvasElement) {
    const scene = sceneRef.current;
    if (!scene) return;

    const w = canvas.width;
    const h = canvas.height;
    const ctx = canvas.getContext('2d')!;
    const imgData = ctx.getImageData(0, 0, w, h).data;

    const heightMm = (widthMm * h) / Math.max(w, 1);
    const halfW = widthMm / 2;
    const halfH = heightMm / 2;
    const n = w * h;

    // Build watertight solid BufferGeometry: front relief surface + flat back (z=0) + 4 side walls
    const positions = new Float32Array(n * 2 * 3);
    for (let iy = 0; iy < h; iy++) {
      const y = halfH - (iy / Math.max(h - 1, 1)) * heightMm;
      for (let ix = 0; ix < w; ix++) {
        const x = -halfW + (ix / Math.max(w - 1, 1)) * widthMm;
        const idx = iy * w + ix;
        const p = idx * 4;
        const lum = (0.299 * (imgData[p] || 0) + 0.587 * (imgData[p + 1] || 0) + 0.114 * (imgData[p + 2] || 0)) / 255;
        const z = maxThick - lum * (maxThick - minThick);

        // Front vertex [0 .. n-1]
        positions[idx * 3] = x;
        positions[idx * 3 + 1] = y;
        positions[idx * 3 + 2] = z;

        // Back vertex [n .. 2n-1] at z = 0
        const bIdx = n + idx;
        positions[bIdx * 3] = x;
        positions[bIdx * 3 + 1] = y;
        positions[bIdx * 3 + 2] = 0;
      }
    }

    const indices: number[] = [];
    // Front & back faces
    for (let iy = 0; iy < h - 1; iy++) {
      for (let ix = 0; ix < w - 1; ix++) {
        const a = iy * w + ix;
        const b = a + 1;
        const c = a + w;
        const d = c + 1;
        // Front (+Z outward)
        indices.push(a, c, b, b, c, d);
        // Back (-Z outward)
        const ba = n + a, bb = n + b, bc = n + c, bd = n + d;
        indices.push(ba, bb, bc, bb, bd, bc);
      }
    }
    // Top wall (iy = 0, +Y outward) & Bottom wall (iy = h-1, -Y outward)
    for (let ix = 0; ix < w - 1; ix++) {
      const t0 = ix, t1 = ix + 1;
      indices.push(t0, t1, n + t0, t1, n + t1, n + t0);
      const b0 = (h - 1) * w + ix, b1 = b0 + 1;
      indices.push(b0, n + b0, b1, b1, n + b0, n + b1);
    }
    // Left wall (ix = 0, -X outward) & Right wall (ix = w-1, +X outward)
    for (let iy = 0; iy < h - 1; iy++) {
      const l0 = iy * w, l1 = (iy + 1) * w;
      indices.push(l0, n + l0, l1, l1, n + l0, n + l1);
      const r0 = iy * w + (w - 1), r1 = (iy + 1) * w + (w - 1);
      indices.push(r0, r1, n + r0, r1, n + r1, n + r0);
    }

    const geom = new THREE.BufferGeometry();
    geom.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geom.setIndex(indices);
    geom.computeVertexNormals();

    if (meshRef.current) {
      scene.remove(meshRef.current);
      meshRef.current.geometry.dispose();
      (meshRef.current.material as THREE.Material).dispose();
    }

    const mat = new THREE.MeshStandardMaterial({
      color: 0xf8fafc,
      roughness: 0.45,
      metalness: 0.05,
    });
    const mesh = new THREE.Mesh(geom, mat);
    scene.add(mesh);
    meshRef.current = mesh;
    setReady(true);
  }

  useEffect(() => {
    if (!imgSrc) return;
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      const canvas = document.createElement('canvas');
      const cols = resolution;
      const rows = Math.max(10, Math.round((cols * img.height) / Math.max(img.width, 1)));
      canvas.width = cols;
      canvas.height = rows;
      const ctx = canvas.getContext('2d')!;
      ctx.drawImage(img, 0, 0, cols, rows);
      buildLithophaneFromCanvas(canvas);
    };
    img.src = imgSrc;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [imgSrc, widthMm, minThick, maxThick, resolution]);

  function loadSamplePattern() {
    const canvas = document.createElement('canvas');
    canvas.width = 120;
    canvas.height = 90;
    const ctx = canvas.getContext('2d')!;
    const grad = ctx.createRadialGradient(60, 45, 5, 60, 45, 55);
    grad.addColorStop(0, '#ffffff');
    grad.addColorStop(0.5, '#64748b');
    grad.addColorStop(1, '#0f172a');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 120, 90);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 16px sans-serif';
    ctx.fillText('VIEWSTEP3D', 16, 50);
    setImgSrc(canvas.toDataURL('image/png'));
  }

  function exportStl() {
    if (!meshRef.current) return;
    const buffer = new STLExporter().parse(meshRef.current, { binary: true }) as DataView;
    const blob = new Blob([buffer.buffer as ArrayBuffer], { type: 'application/sla' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'lithophane.stl';
    a.click();
    URL.revokeObjectURL(url);
    setDownloaded(true);
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <div className="mx-auto max-w-2xl text-center">
        <div className="inline-flex items-center gap-2 rounded-full border border-indigo-500/30 bg-indigo-500/10 px-3 py-1 text-xs font-medium text-indigo-700">
          <ImageIcon className="h-3.5 w-3.5" />
          100% Browser-Based · Instant STL Export
        </div>
        <h1 className="mt-4 text-3xl font-bold text-slate-900 sm:text-4xl">
          Free Online Lithophane Maker (Image to STL)
        </h1>
        <p className="mt-2 text-sm text-slate-600">
          Convert any photo into a 3D-printable lithophane STL locally in your browser. Tune thickness in millimeters and download immediately.
        </p>
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-3">
        <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <label className="flex h-36 cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-slate-50 hover:border-indigo-500">
            <Upload className="h-6 w-6 text-indigo-600" />
            <span className="mt-2 text-xs font-medium text-slate-700">
              Upload Photo (PNG / JPG)
            </span>
            <input
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (!f) return;
                if (!rightsConfirmed) {
                  setUploadError(
                    'Please confirm ownership or explicit consent for the uploaded photo before processing.'
                  );
                  e.target.value = '';
                  return;
                }
                setUploadError(null);
                setImgSrc(URL.createObjectURL(f));
              }}
            />
          </label>

          <label className="flex items-start gap-2 rounded-xl border border-slate-200 bg-slate-50 p-3 text-[11px] leading-relaxed text-slate-600">
            <input
              type="checkbox"
              checked={rightsConfirmed}
              onChange={(e) => {
                setRightsConfirmed(e.target.checked);
                if (e.target.checked) setUploadError(null);
              }}
              className="mt-0.5 accent-indigo-600"
            />
            <span>
              I confirm any photo I upload is my own or I have explicit authorization from the rights
              holder and depicted person(s) per our{' '}
              <Link
                href="/legal/acceptable-use-policy"
                className="font-medium text-indigo-600 underline"
              >
                Acceptable Use Policy
              </Link>{' '}
              &amp;{' '}
              <Link
                href="/legal/terms-of-service"
                className="font-medium text-indigo-600 underline"
              >
                Terms
              </Link>
              .
            </span>
          </label>

          {uploadError && <p className="text-xs text-red-600">{uploadError}</p>}

          <button
            type="button"
            onClick={loadSamplePattern}
            className="w-full rounded-xl border border-slate-300 bg-slate-50 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100"
          >
            Load Sample Test Pattern
          </button>

          <div className="space-y-3 border-t border-slate-200 pt-4 text-xs">
            <div>
              <div className="flex justify-between">
                <span className="text-slate-700">Width</span>
                <span className="font-mono text-indigo-600">{widthMm} mm</span>
              </div>
              <input
                type="range"
                min={40}
                max={200}
                value={widthMm}
                onChange={(e) => setWidthMm(Number(e.target.value))}
                className="w-full accent-indigo-600"
              />
            </div>

            <div>
              <div className="flex justify-between">
                <span className="text-slate-700">Min Thickness (Bright)</span>
                <span className="font-mono text-indigo-600">{minThick} mm</span>
              </div>
              <input
                type="range"
                min={0.4}
                max={1.6}
                step={0.1}
                value={minThick}
                onChange={(e) => setMinThick(Number(e.target.value))}
                className="w-full accent-indigo-600"
              />
            </div>

            <div>
              <div className="flex justify-between">
                <span className="text-slate-700">Max Thickness (Dark)</span>
                <span className="font-mono text-indigo-600">{maxThick} mm</span>
              </div>
              <input
                type="range"
                min={2.0}
                max={5.0}
                step={0.2}
                value={maxThick}
                onChange={(e) => setMaxThick(Number(e.target.value))}
                className="w-full accent-indigo-600"
              />
            </div>

            <div>
              <div className="flex justify-between">
                <span className="text-slate-700">Mesh Resolution</span>
                <span className="font-mono text-indigo-600">{resolution} px</span>
              </div>
              <input
                type="range"
                min={60}
                max={200}
                step={20}
                value={resolution}
                onChange={(e) => setResolution(Number(e.target.value))}
                className="w-full accent-indigo-600"
              />
            </div>
          </div>

          <button
            disabled={!ready}
            onClick={exportStl}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 py-2.5 text-xs font-semibold text-white hover:bg-indigo-500 disabled:opacity-40"
          >
            <Download className="h-4 w-4" />
            Download Lithophane STL
          </button>
        </div>

        <div className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-4 shadow-sm lg:col-span-2">
          <div
            ref={mountRef}
            className="h-[440px] w-full overflow-hidden rounded-xl border border-slate-200 bg-slate-100"
          />
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
            <span>Print vertically (standing up) with 100% infill for sharpest detail.</span>
            <Link
              href="/ai/image-to-3d"
              className="inline-flex items-center gap-1 font-semibold text-indigo-600 hover:text-indigo-500"
            >
              <Sparkles className="h-3.5 w-3.5" />
              Want a full 3D figurine instead? Try Image to 3D AI →
            </Link>
          </div>
        </div>
      </div>

      <PostDownloadModal
        open={downloaded}
        fileName="lithophane.stl"
        onClose={() => setDownloaded(false)}
      />

      {/* SEO & 3D Printing Lithophane Guide */}
      <section className="mt-16 space-y-10 border-t border-slate-200 pt-12">
        <div className="grid gap-8 md:grid-cols-2">
          <div className="rounded-2xl border border-slate-200 bg-white p-6">
            <h2 className="text-xl font-bold text-slate-900">
              How to Make a 3D Printed Lithophane That Looks Sharp
            </h2>
            <ol className="mt-4 space-y-2.5 text-sm leading-relaxed text-slate-700">
              <li>
                <strong className="text-slate-900">1. Choose high-contrast photos:</strong>{' '}
                Portraits and landscapes with distinct foreground/background separation produce dramatic depth under a backlight.
              </li>
              <li>
                <strong className="text-slate-900">2. Tune Min &amp; Max Thickness:</strong>{' '}
                Keep bright areas between 0.6–0.8 mm so warm LEDs shine through cleanly, and dark shadows at 2.8–3.2 mm to block light.
              </li>
              <li>
                <strong className="text-slate-900">3. Slice standing vertically:</strong>{' '}
                Never print a lithophane flat on the bed. Orient it upright along the Y-axis with 100% infill (or 999 walls) and 0.12 mm layer height.
              </li>
            </ol>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6">
            <h2 className="text-xl font-bold text-slate-900">
              Recommended Slicer Settings (Bambu Studio / PrusaSlicer / Cura)
            </h2>
            <div className="mt-4 overflow-x-auto rounded-xl border border-slate-200">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 uppercase text-slate-600">
                  <tr>
                    <th className="px-3 py-2">Parameter</th>
                    <th className="px-3 py-2">Recommended Value</th>
                    <th className="px-3 py-2">Why It Matters</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 text-slate-700">
                  <tr>
                    <td className="px-3 py-2 font-medium text-slate-900">Filament Color</td>
                    <td className="px-3 py-2">Matte White / Ivory PLA</td>
                    <td className="px-3 py-2">Neutral warm light diffusion</td>
                  </tr>
                  <tr>
                    <td className="px-3 py-2 font-medium text-slate-900">Layer Height</td>
                    <td className="px-3 py-2">0.10 – 0.12 mm</td>
                    <td className="px-3 py-2">Maximizes vertical shading detail</td>
                  </tr>
                  <tr>
                    <td className="px-3 py-2 font-medium text-slate-900">Infill / Walls</td>
                    <td className="px-3 py-2">100% Rectilinear (or 6+ Walls)</td>
                    <td className="px-3 py-2">Eliminates visible grid patterns</td>
                  </tr>
                  <tr>
                    <td className="px-3 py-2 font-medium text-slate-900">Bed Adhesion</td>
                    <td className="px-3 py-2">8–10 mm Outer Brim</td>
                    <td className="px-3 py-2">Prevents tall thin prints tipping</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6">
          <h2 className="text-xl font-bold text-slate-900">Lithophane Maker FAQ</h2>
          <div className="mt-4 grid gap-4 md:grid-cols-2">
            <div>
              <h3 className="text-sm font-semibold text-slate-900">
                Are my personal photos uploaded to your server?
              </h3>
              <p className="mt-1 text-sm text-slate-600">
                No. Pixel luminance sampling and 3D heightmap mesh generation run 100% locally in your browser using HTML5 Canvas and Three.js. Your images stay on your device.
              </p>
            </div>
            <div>
              <h3 className="text-sm font-semibold text-slate-900">
                How can I check dimensions or calculate filament cost before printing?
              </h3>
              <p className="mt-1 text-sm text-slate-600">
                Drop your exported `.stl` into our{' '}
                <Link href={localePath(locale, '/stl-viewer')} className="font-medium text-indigo-600 underline">
                  Free STL Viewer
                </Link>{' '}
                or upload it to the{' '}
                <Link href={localePath(locale, '/3d-print-calculator')} className="font-medium text-indigo-600 underline">
                  3D Print Cost Calculator
                </Link>{' '}
                to check exact gram weight and electricity cost.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

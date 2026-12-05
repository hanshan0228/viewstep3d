'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { SVGLoader } from 'three/examples/jsm/loaders/SVGLoader.js';
import { STLExporter } from 'three/examples/jsm/exporters/STLExporter.js';
import { Upload, Download, Shapes, Sparkles } from 'lucide-react';
import { PostDownloadModal } from '@/components/billing/PostDownloadModal';

const SAMPLE_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">
  <path d="M50 5 L63 35 L95 38 L70 59 L78 92 L50 74 L22 92 L30 59 L5 38 L37 35 Z" fill="#6366f1"/>
</svg>`;

export default function SvgToStlPage() {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const groupRef = useRef<THREE.Group | null>(null);

  const [svgText, setSvgText] = useState<string>(SAMPLE_SVG);
  const [depthMm, setDepthMm] = useState<number>(6);
  const [scalePct, setScalePct] = useState<number>(100);
  const [bevel, setBevel] = useState<boolean>(true);
  const [downloaded, setDownloaded] = useState<boolean>(false);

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
    camera.position.set(0, -90, 120);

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
    scene.add(new THREE.GridHelper(200, 20, 0xcbd5e1, 0xe2e8f0));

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

  useEffect(() => {
    const scene = sceneRef.current;
    if (!scene || !svgText) return;

    if (groupRef.current) {
      scene.remove(groupRef.current);
      groupRef.current.traverse((c) => {
        if ((c as THREE.Mesh).isMesh) {
          (c as THREE.Mesh).geometry.dispose();
          ((c as THREE.Mesh).material as THREE.Material).dispose();
        }
      });
    }

    const loader = new SVGLoader();
    const parsed = loader.parse(svgText);
    const group = new THREE.Group();

    const scale = scalePct / 100;
    for (const path of parsed.paths) {
      const shapes = SVGLoader.createShapes(path);
      for (const shape of shapes) {
        const geom = new THREE.ExtrudeGeometry(shape, {
          depth: depthMm,
          bevelEnabled: bevel,
          bevelThickness: bevel ? 0.5 : 0,
          bevelSize: bevel ? 0.4 : 0,
          bevelSegments: 2,
        });
        const mat = new THREE.MeshStandardMaterial({
          color: 0x6366f1,
          metalness: 0.25,
          roughness: 0.4,
        });
        const mesh = new THREE.Mesh(geom, mat);
        group.add(mesh);
      }
    }

    group.scale.set(scale, -scale, 1);
    const box = new THREE.Box3().setFromObject(group);
    const center = new THREE.Vector3();
    box.getCenter(center);
    group.position.sub(center);

    scene.add(group);
    groupRef.current = group;
  }, [svgText, depthMm, scalePct, bevel]);

  function exportStl() {
    if (!groupRef.current) return;
    const buffer = new STLExporter().parse(groupRef.current, { binary: true }) as DataView;
    const blob = new Blob([buffer.buffer as ArrayBuffer], { type: 'application/sla' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'extruded-svg.stl';
    a.click();
    URL.revokeObjectURL(url);
    setDownloaded(true);
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <div className="mx-auto max-w-2xl text-center">
        <div className="inline-flex items-center gap-2 rounded-full border border-indigo-500/30 bg-indigo-500/10 px-3 py-1 text-xs font-medium text-indigo-700">
          <Shapes className="h-3.5 w-3.5" />
          100% Local Vector Extrusion · Zero Uploads
        </div>
        <h1 className="mt-4 text-3xl font-bold text-slate-900 sm:text-4xl">
          Free Online SVG to STL Converter
        </h1>
        <p className="mt-2 text-sm text-slate-600">
          Extrude any 2D .svg logo, icon, or badge into a 3D-printable .stl file directly in your browser.
        </p>
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-3">
        <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <label className="flex h-32 cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-slate-50 hover:border-indigo-500">
            <Upload className="h-6 w-6 text-indigo-600" />
            <span className="mt-2 text-xs font-medium text-slate-700">
              Upload .SVG Vector File
            </span>
            <input
              type="file"
              accept=".svg"
              className="hidden"
              onChange={async (e) => {
                const f = e.target.files?.[0];
                if (f) setSvgText(await f.text());
              }}
            />
          </label>

          <div className="space-y-3 border-t border-slate-200 pt-4 text-xs">
            <div>
              <div className="flex justify-between">
                <span className="text-slate-700">Extrusion Thickness</span>
                <span className="font-mono text-indigo-600">{depthMm} mm</span>
              </div>
              <input
                type="range"
                min={1}
                max={40}
                step={0.5}
                value={depthMm}
                onChange={(e) => setDepthMm(Number(e.target.value))}
                className="w-full accent-indigo-600"
              />
            </div>

            <div>
              <div className="flex justify-between">
                <span className="text-slate-700">Scale</span>
                <span className="font-mono text-indigo-600">{scalePct}%</span>
              </div>
              <input
                type="range"
                min={20}
                max={300}
                step={10}
                value={scalePct}
                onChange={(e) => setScalePct(Number(e.target.value))}
                className="w-full accent-indigo-600"
              />
            </div>

            <label className="flex items-center gap-2 text-slate-700">
              <input
                type="checkbox"
                checked={bevel}
                onChange={(e) => setBevel(e.target.checked)}
                className="accent-indigo-600"
              />
              Smooth Beveled Edges
            </label>
          </div>

          <button
            onClick={exportStl}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 py-2.5 text-xs font-semibold text-white hover:bg-indigo-500"
          >
            <Download className="h-4 w-4" />
            Download 3D STL
          </button>
        </div>

        <div className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-4 shadow-sm lg:col-span-2">
          <div
            ref={mountRef}
            className="h-[420px] w-full overflow-hidden rounded-xl border border-slate-200 bg-slate-100"
          />
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
            <span>Ready for Bambu Studio, PrusaSlicer, and Cura.</span>
            <Link
              href="/ai/cad-ai"
              className="inline-flex items-center gap-1 font-semibold text-indigo-600 hover:text-indigo-500"
            >
              <Sparkles className="h-3.5 w-3.5" />
              Need mechanical parts from text? Try Parametric CAD AI →
            </Link>
          </div>
        </div>
      </div>

      <PostDownloadModal
        open={downloaded}
        fileName="extruded-svg.stl"
        onClose={() => setDownloaded(false)}
      />

      {/* SEO & Engineering Guide Section */}
      <section className="mt-16 space-y-10 border-t border-slate-200 pt-12">
        <div className="grid gap-8 md:grid-cols-2">
          <div className="rounded-2xl border border-slate-200 bg-white p-6">
            <h2 className="text-xl font-bold text-slate-900">
              How to Convert SVG to 3D Printable STL Online
            </h2>
            <ol className="mt-4 space-y-2.5 text-sm leading-relaxed text-slate-700">
              <li>
                <strong className="text-slate-900">1. Prepare clean closed vector paths:</strong>{' '}
                Convert any strokes or live text in Illustrator, Figma, or Inkscape into filled compound paths (Object → Path → Outline Stroke) before saving as `.svg`.
              </li>
              <li>
                <strong className="text-slate-900">2. Set millimeter extrusion depth &amp; bevel:</strong>{' '}
                Use 2–4 mm for flat keychains or magnets, 6–12 mm for desk logos, and enable Smooth Beveled Edges to eliminate sharp 90° slicer overhangs.
              </li>
              <li>
                <strong className="text-slate-900">3. Verify scale and export binary STL:</strong>{' '}
                Check the 3D preview with orbit controls and click Download 3D STL. Import directly into Bambu Studio, PrusaSlicer, or Cura.
              </li>
            </ol>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6">
            <h2 className="text-xl font-bold text-slate-900">
              Recommended Extrusion Thickness &amp; Print Settings
            </h2>
            <div className="mt-4 overflow-x-auto rounded-xl border border-slate-200">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 uppercase text-slate-600">
                  <tr>
                    <th className="px-3 py-2">Project Type</th>
                    <th className="px-3 py-2">Thickness (Z)</th>
                    <th className="px-3 py-2">Layer Height</th>
                    <th className="px-3 py-2">Infill</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 text-slate-700">
                  <tr>
                    <td className="px-3 py-2 font-medium text-slate-900">Keychain / Tag</td>
                    <td className="px-3 py-2">3.0 – 4.5 mm</td>
                    <td className="px-3 py-2">0.16 mm</td>
                    <td className="px-3 py-2">25% Gyroid</td>
                  </tr>
                  <tr>
                    <td className="px-3 py-2 font-medium text-slate-900">Cookie Cutter / Stamp</td>
                    <td className="px-3 py-2">12.0 – 15.0 mm</td>
                    <td className="px-3 py-2">0.20 mm</td>
                    <td className="px-3 py-2">100% Walls</td>
                  </tr>
                  <tr>
                    <td className="px-3 py-2 font-medium text-slate-900">Wall Logo / Sign</td>
                    <td className="px-3 py-2">6.0 – 10.0 mm</td>
                    <td className="px-3 py-2">0.20 mm</td>
                    <td className="px-3 py-2">15% Grid</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6">
          <h2 className="text-xl font-bold text-slate-900">SVG to STL Frequently Asked Questions</h2>
          <div className="mt-4 grid gap-4 md:grid-cols-2">
            <div>
              <h3 className="text-sm font-semibold text-slate-900">
                Why are parts of my SVG missing or inverted after extruding?
              </h3>
              <p className="mt-1 text-sm text-slate-600">
                SVG files containing un-expanded strokes, embedded raster PNGs, or overlapping sub-paths cannot form closed 2D polygons. Expand strokes to paths and merge overlapping shapes using Union in Inkscape or Illustrator.
              </p>
            </div>
            <div>
              <h3 className="text-sm font-semibold text-slate-900">
                Are my brand logos uploaded to a cloud server?
              </h3>
              <p className="mt-1 text-sm text-slate-600">
                Never. Vector parsing, shape triangulation, and binary STL export happen 100% locally inside your browser using Three.js. Need to check the final file dimensions? Open it in our{' '}
                <Link href="/stl-viewer" className="font-medium text-indigo-600 underline">
                  Free STL Viewer
                </Link>{' '}
                or estimate print cost in the{' '}
                <Link href="/3d-print-calculator" className="font-medium text-indigo-600 underline">
                  3D Print Calculator
                </Link>
                .
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

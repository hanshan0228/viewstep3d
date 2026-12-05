'use client';

import React, { useRef, useState } from 'react';
import Link from 'next/link';
import * as THREE from 'three';
import { STLLoader } from 'three/examples/jsm/loaders/STLLoader.js';
import { Calculator, Sparkles, Upload } from 'lucide-react';

const MATERIALS = [
  { name: 'PLA', density: 1.24, defaultPrice: 20 },
  { name: 'PETG', density: 1.27, defaultPrice: 22 },
  { name: 'ABS / ASA', density: 1.04, defaultPrice: 24 },
  { name: 'TPU', density: 1.21, defaultPrice: 30 },
  { name: 'Resin (SLA)', density: 1.15, defaultPrice: 35 },
];

function computeStlVolumeCm3(geom: THREE.BufferGeometry): number {
  const pos = geom.attributes.position;
  if (!pos) return 0;
  const index = geom.index;
  const triCount = index ? index.count / 3 : pos.count / 3;
  const vA = new THREE.Vector3();
  const vB = new THREE.Vector3();
  const vC = new THREE.Vector3();
  let volumeMm3 = 0;

  for (let i = 0; i < Math.min(triCount, 200000); i++) {
    const a = index ? index.getX(i * 3) : i * 3;
    const b = index ? index.getX(i * 3 + 1) : i * 3 + 1;
    const c = index ? index.getX(i * 3 + 2) : i * 3 + 2;
    vA.fromBufferAttribute(pos, a);
    vB.fromBufferAttribute(pos, b);
    vC.fromBufferAttribute(pos, c);
    volumeMm3 += vA.dot(vB.clone().cross(vC)) / 6.0;
  }
  return Math.max(0.1, Math.abs(volumeMm3) / 1000);
}

export default function PrintCalculatorPage() {
  const fileRef = useRef<HTMLInputElement | null>(null);
  const [loadedFile, setLoadedFile] = useState<string | null>(null);
  const [materialIdx, setMaterialIdx] = useState(0);
  const [volumeCm3, setVolumeCm3] = useState(45);
  const [filamentPricePerKg, setFilamentPricePerKg] = useState(20);
  const [printHours, setPrintHours] = useState(3.5);
  const [printerWatts, setPrinterWatts] = useState(120);
  const [electricityRate, setElectricityRate] = useState(0.15);
  const [markupPercent, setMarkupPercent] = useState(150);

  async function handleStlUpload(file: File) {
    const buf = await file.arrayBuffer();
    const geom = new STLLoader().parse(buf);
    const cm3 = computeStlVolumeCm3(geom);
    geom.dispose();
    setVolumeCm3(Number(cm3.toFixed(2)));
    setLoadedFile(file.name);
  }

  const mat = MATERIALS[materialIdx];
  const weightGrams = volumeCm3 * mat.density;
  const materialCost = (weightGrams / 1000) * filamentPricePerKg;
  const electricityCost = (printerWatts / 1000) * printHours * electricityRate;
  const wearCost = printHours * 0.25;
  const totalCost = materialCost + electricityCost + wearCost;
  const suggestedPrice = totalCost * (1 + markupPercent / 100);

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      <div className="mx-auto max-w-2xl text-center">
        <div className="inline-flex items-center gap-2 rounded-full border border-indigo-500/30 bg-indigo-500/10 px-3 py-1 text-xs font-medium text-indigo-700">
          <Calculator className="h-3.5 w-3.5" />
          3D Printing Pricing &amp; Filament Tool
        </div>
        <h1 className="mt-4 text-3xl font-bold text-slate-900 sm:text-4xl">
          3D Print Cost &amp; Filament Calculator
        </h1>
        <p className="mt-2 text-sm text-slate-600">
          Drop an .STL file to auto-extract volume or enter dimensions manually to calculate filament weight and quote price.
        </p>
      </div>

      <div className="mt-8 grid gap-6 md:grid-cols-2">
        <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          {/* Auto-extract STL volume */}
          <div
            onClick={() => fileRef.current?.click()}
            className="flex cursor-pointer items-center justify-between rounded-xl border border-dashed border-indigo-300 bg-indigo-50/60 px-4 py-3 text-xs hover:bg-indigo-50"
          >
            <div className="flex items-center gap-2 text-indigo-700">
              <Upload className="h-4 w-4" />
              <span className="font-semibold">
                {loadedFile
                  ? `Loaded: ${loadedFile} (${volumeCm3} cm³)`
                  : 'Optional: Upload .STL to Auto-Calculate Volume'}
              </span>
            </div>
            <span className="rounded bg-indigo-600 px-2 py-0.5 text-[10px] font-semibold text-white">
              Select STL
            </span>
            <input
              ref={fileRef}
              type="file"
              accept=".stl"
              className="hidden"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) handleStlUpload(f);
              }}
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700">Material</label>
            <select
              value={materialIdx}
              onChange={(e) => {
                const idx = Number(e.target.value);
                setMaterialIdx(idx);
                setFilamentPricePerKg(MATERIALS[idx].defaultPrice);
              }}
              className="mt-1 w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-sm text-slate-900"
            >
              {MATERIALS.map((m, i) => (
                <option key={m.name} value={i}>
                  {m.name} ({m.density} g/cm³)
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700">
                Model Volume (cm³)
              </label>
              <input
                type="number"
                min={0.1}
                step={0.1}
                value={volumeCm3}
                onChange={(e) => setVolumeCm3(Number(e.target.value) || 0)}
                className="mt-1 w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-sm text-slate-900"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700">
                Filament ($ / kg)
              </label>
              <input
                type="number"
                min={1}
                value={filamentPricePerKg}
                onChange={(e) => setFilamentPricePerKg(Number(e.target.value) || 0)}
                className="mt-1 w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-sm text-slate-900"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700">
                Print Time (Hours)
              </label>
              <input
                type="number"
                step={0.5}
                min={0.1}
                value={printHours}
                onChange={(e) => setPrintHours(Number(e.target.value) || 0)}
                className="mt-1 w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-sm text-slate-900"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700">
                Power (Watts)
              </label>
              <input
                type="number"
                min={10}
                value={printerWatts}
                onChange={(e) => setPrinterWatts(Number(e.target.value) || 0)}
                className="mt-1 w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-sm text-slate-900"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700">
                Electricity ($ / kWh)
              </label>
              <input
                type="number"
                step={0.01}
                value={electricityRate}
                onChange={(e) => setElectricityRate(Number(e.target.value) || 0)}
                className="mt-1 w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-sm text-slate-900"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700">
                Profit Markup (%)
              </label>
              <input
                type="number"
                value={markupPercent}
                onChange={(e) => setMarkupPercent(Number(e.target.value) || 0)}
                className="mt-1 w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-sm text-slate-900"
              />
            </div>
          </div>
        </div>

        <div className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div>
            <h2 className="text-base font-bold text-slate-900">Cost Breakdown</h2>
            <div className="mt-4 space-y-3 text-sm">
              <div className="flex justify-between border-b border-slate-100 pb-2">
                <span className="text-slate-600">Estimated Filament Weight</span>
                <span className="font-mono font-semibold text-slate-900">
                  {weightGrams.toFixed(1)} g
                </span>
              </div>
              <div className="flex justify-between border-b border-slate-100 pb-2">
                <span className="text-slate-600">Material Cost</span>
                <span className="font-mono text-slate-900">${materialCost.toFixed(2)}</span>
              </div>
              <div className="flex justify-between border-b border-slate-100 pb-2">
                <span className="text-slate-600">Electricity Cost</span>
                <span className="font-mono text-slate-900">${electricityCost.toFixed(2)}</span>
              </div>
              <div className="flex justify-between border-b border-slate-100 pb-2">
                <span className="text-slate-600">Machine Wear ($0.25/hr)</span>
                <span className="font-mono text-slate-900">${wearCost.toFixed(2)}</span>
              </div>
              <div className="flex justify-between pt-1 text-base font-bold">
                <span className="text-slate-900">Total Production Cost</span>
                <span className="font-mono text-indigo-600">${totalCost.toFixed(2)}</span>
              </div>
            </div>
          </div>

          <div className="mt-6 rounded-xl border border-emerald-200 bg-emerald-50 p-4">
            <p className="text-xs font-semibold uppercase tracking-wider text-emerald-700">
              Suggested Customer Quote ({markupPercent}% Markup)
            </p>
            <p className="mt-1 text-3xl font-bold text-emerald-700">
              ${suggestedPrice.toFixed(2)}
            </p>
            <Link
              href="/ai/image-to-3d"
              className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:text-indigo-500"
            >
              <Sparkles className="h-3.5 w-3.5" />
              Need a custom 3D model? Generate from a photo with AI →
            </Link>
          </div>
        </div>
      </div>

      {/* SEO & 3D Printing Pricing Formula Guide */}
      <section className="mt-16 space-y-10 border-t border-slate-200 pt-12">
        <div className="grid gap-8 md:grid-cols-2">
          <div className="rounded-2xl border border-slate-200 bg-white p-6">
            <h2 className="text-xl font-bold text-slate-900">
              How 3D Printing Cost &amp; Filament Weight Are Calculated
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-slate-600">
              Drop any `.stl` mesh above and our local Three.js geometry parser computes its closed volume in cubic centimeters (cm³) without uploading your client files. Weight is derived from material density (`Mass = Volume × Density`).
            </p>
            <ul className="mt-4 space-y-2 text-sm text-slate-700">
              <li>
                <strong className="text-slate-900">Material Cost:</strong>{' '}
                `(Grams / 1000) × Spool Price ($/kg)` — always add 5–10% buffer in your markup for purge lines, brims, and failed prints.
              </li>
              <li>
                <strong className="text-slate-900">Electricity &amp; Wear:</strong>{' '}
                `(Watts / 1000) × Print Hours × $/kWh + $0.25/hr` covers heated bed power draw, nozzle wear, PEI sheets, and belt maintenance.
              </li>
              <li>
                <strong className="text-slate-900">Customer Quote Formula:</strong>{' '}
                For Etsy, Shopify, or local B2B prototyping, a 150%–300% markup leaves healthy margin after marketplace fees and packaging.
              </li>
            </ul>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6">
            <h2 className="text-xl font-bold text-slate-900">
              Filament &amp; Resin Density Reference Table
            </h2>
            <div className="mt-4 overflow-x-auto rounded-xl border border-slate-200">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 uppercase text-slate-600">
                  <tr>
                    <th className="px-3 py-2">Material</th>
                    <th className="px-3 py-2">Density</th>
                    <th className="px-3 py-2">Avg Spool Cost</th>
                    <th className="px-3 py-2">Best Application</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 text-slate-700">
                  <tr>
                    <td className="px-3 py-2 font-medium text-slate-900">PLA / PLA+</td>
                    <td className="px-3 py-2">1.24 g/cm³</td>
                    <td className="px-3 py-2">$18 – $24 / kg</td>
                    <td className="px-3 py-2">Prototypes, figurines, enclosures</td>
                  </tr>
                  <tr>
                    <td className="px-3 py-2 font-medium text-slate-900">PETG</td>
                    <td className="px-3 py-2">1.27 g/cm³</td>
                    <td className="px-3 py-2">$20 – $26 / kg</td>
                    <td className="px-3 py-2">Functional brackets, outdoor parts</td>
                  </tr>
                  <tr>
                    <td className="px-3 py-2 font-medium text-slate-900">ABS / ASA</td>
                    <td className="px-3 py-2">1.04 g/cm³</td>
                    <td className="px-3 py-2">$22 – $30 / kg</td>
                    <td className="px-3 py-2">Heat-resistant &amp; UV automotive parts</td>
                  </tr>
                  <tr>
                    <td className="px-3 py-2 font-medium text-slate-900">TPU (95A)</td>
                    <td className="px-3 py-2">1.21 g/cm³</td>
                    <td className="px-3 py-2">$28 – $38 / kg</td>
                    <td className="px-3 py-2">Flexible gaskets, bumpers, grippers</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6">
          <h2 className="text-xl font-bold text-slate-900">3D Print Pricing FAQ</h2>
          <div className="mt-4 grid gap-4 md:grid-cols-2">
            <div>
              <h3 className="text-sm font-semibold text-slate-900">
                Does the STL auto-volume calculation account for sparse infill?
              </h3>
              <p className="mt-1 text-sm text-slate-600">
                Uploading an `.stl` reads the exact 100% solid shell volume. Because typical FDM prints use 15%–25% infill with 2–3 perimeters, actual filament weight is usually 35%–55% of solid weight—compare with your slicer estimate or check raw dimensions in our{' '}
                <Link href="/stl-viewer" className="font-medium text-indigo-600 underline">
                  Online STL Viewer
                </Link>
                .
              </p>
            </div>
            <div>
              <h3 className="text-sm font-semibold text-slate-900">
                How can I quote STEP files instead of STL?
              </h3>
              <p className="mt-1 text-sm text-slate-600">
                Drop your `.step` or `.stp` assembly into our{' '}
                <Link href="/step-to-stl" className="font-medium text-indigo-600 underline">
                  STEP to STL Converter
                </Link>{' '}
                to inspect exact millimeter bounding boxes, convert to binary STL locally, and estimate material weight here.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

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
    </div>
  );
}

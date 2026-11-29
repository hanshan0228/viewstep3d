'use client';

import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { STLLoader } from 'three/examples/jsm/loaders/STLLoader.js';
import { OBJLoader } from 'three/examples/jsm/loaders/OBJLoader.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { ThreeMFLoader } from 'three/examples/jsm/loaders/3MFLoader.js';
import { FBXLoader } from 'three/examples/jsm/loaders/FBXLoader.js';
import { GCodeLoader } from 'three/examples/jsm/loaders/GCodeLoader.js';
import { PLYLoader } from 'three/examples/jsm/loaders/PLYLoader.js';
import { STLExporter } from 'three/examples/jsm/exporters/STLExporter.js';
import { OBJExporter } from 'three/examples/jsm/exporters/OBJExporter.js';
import { GLTFExporter } from 'three/examples/jsm/exporters/GLTFExporter.js';
import {
  Upload,
  RotateCw,
  Grid3X3,
  Maximize2,
  Download,
  Sparkles,
  Eye,
  EyeOff,
  Box,
  Scissors,
  Camera,
  Link2,
} from 'lucide-react';
import type { Dictionary } from '@/config/i18n';
import { localePath, type Locale } from '@/config/site';
import { PostDownloadModal } from '@/components/billing/PostDownloadModal';

interface PartItem {
  id: string;
  name: string;
  visible: boolean;
}

interface ModelMetrics {
  width: number;
  height: number;
  depth: number;
  triangles: number;
  volume: number;
  surfaceArea: number;
}

interface ModelViewerProps {
  locale: Locale;
  dict: Dictionary;
  acceptFormats?: string[];
  defaultExport?: 'stl' | 'obj' | 'glb';
}

function disposeObject(obj: THREE.Object3D) {
  obj.traverse((child) => {
    if ((child as THREE.Mesh).isMesh) {
      const mesh = child as THREE.Mesh;
      mesh.geometry?.dispose();
      const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
      mats.forEach((m) => m?.dispose());
    }
  });
}

function computeMetrics(root: THREE.Object3D): ModelMetrics {
  const box = new THREE.Box3().setFromObject(root);
  const size = new THREE.Vector3();
  box.getSize(size);

  let triangles = 0;
  let volume = 0;
  let surfaceArea = 0;
  const vA = new THREE.Vector3();
  const vB = new THREE.Vector3();
  const vC = new THREE.Vector3();
  const cb = new THREE.Vector3();
  const ab = new THREE.Vector3();

  root.traverse((child) => {
    if ((child as THREE.Mesh).isMesh) {
      const geom = (child as THREE.Mesh).geometry;
      const pos = geom.attributes.position;
      if (!pos) return;

      const index = geom.index;
      const triCount = index ? index.count / 3 : pos.count / 3;
      triangles += Math.floor(triCount);

      const limit = Math.min(triCount, 120000);
      for (let i = 0; i < limit; i++) {
        const a = index ? index.getX(i * 3) : i * 3;
        const b = index ? index.getX(i * 3 + 1) : i * 3 + 1;
        const c = index ? index.getX(i * 3 + 2) : i * 3 + 2;
        vA.fromBufferAttribute(pos, a);
        vB.fromBufferAttribute(pos, b);
        vC.fromBufferAttribute(pos, c);

        cb.subVectors(vC, vB);
        ab.subVectors(vA, vB);
        cb.cross(ab);
        surfaceArea += cb.length() * 0.5;
        volume += vA.dot(vB.clone().cross(vC)) / 6.0;
      }
    }
  });

  return {
    width: size.x,
    height: size.y,
    depth: size.z,
    triangles,
    volume: Math.abs(volume),
    surfaceArea,
  };
}

export function ModelViewer({
  locale,
  dict,
  acceptFormats = ['.step', '.stp', '.igs', '.iges', '.stl', '.obj', '.glb', '.gltf', '.3mf'],
  defaultExport = 'stl',
}: ModelViewerProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const controlsRef = useRef<OrbitControls | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const modelGroupRef = useRef<THREE.Group | null>(null);
  const clipPlaneRef = useRef<THREE.Plane>(new THREE.Plane(new THREE.Vector3(0, -1, 0), 9999));

  const [fileName, setFileName] = useState<string | null>(null);
  const [remoteUrl, setRemoteUrl] = useState('');
  const [showUrlBar, setShowUrlBar] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [wireframe, setWireframe] = useState(false);
  const [autoRotate, setAutoRotate] = useState(false);
  const [sectionEnabled, setSectionEnabled] = useState(false);
  const [sectionPercent, setSectionPercent] = useState(100);
  const [unit, setUnit] = useState<'mm' | 'cm' | 'in'>('mm');
  const [parts, setParts] = useState<PartItem[]>([]);
  const [metrics, setMetrics] = useState<ModelMetrics | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [downloadedFile, setDownloadedFile] = useState<string | null>(null);
  const [quoteUrl, setQuoteUrl] = useState<string>('https://www.pcbway.com/rapid-prototyping/');

  useEffect(() => {
    fetch('/api/config/public')
      .then((r) => r.json())
      .then((d) => {
        if (d.affiliateQuoteUrl) setQuoteUrl(d.affiliateQuoteUrl);
      })
      .catch(() => {});
  }, []);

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
      10000
    );
    camera.position.set(120, 90, 140);
    cameraRef.current = camera;

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      preserveDrawingBuffer: true,
    });
    renderer.localClippingEnabled = true;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(container.clientWidth, container.clientHeight);
    container.appendChild(renderer.domElement);
    rendererRef.current = renderer;

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controlsRef.current = controls;

    const hemi = new THREE.HemisphereLight(0xffffff, 0x333344, 1.1);
    scene.add(hemi);
    const dir1 = new THREE.DirectionalLight(0xffffff, 1.2);
    dir1.position.set(100, 150, 120);
    scene.add(dir1);
    const dir2 = new THREE.DirectionalLight(0x99bbff, 0.6);
    dir2.position.set(-100, -80, -100);
    scene.add(dir2);

    const grid = new THREE.GridHelper(300, 30, 0xcbd5e1, 0xe2e8f0);
    scene.add(grid);

    let rafId = 0;
    const animate = () => {
      rafId = requestAnimationFrame(animate);
      controls.update();
      renderer.render(scene, camera);
    };
    animate();

    const onResize = () => {
      if (!container) return;
      camera.aspect = container.clientWidth / Math.max(container.clientHeight, 1);
      camera.updateProjectionMatrix();
      renderer.setSize(container.clientWidth, container.clientHeight);
    };
    window.addEventListener('resize', onResize);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', onResize);
      if (modelGroupRef.current) {
        disposeObject(modelGroupRef.current);
      }
      controls.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  useEffect(() => {
    if (controlsRef.current) {
      controlsRef.current.autoRotate = autoRotate;
      controlsRef.current.autoRotateSpeed = 2.5;
    }
  }, [autoRotate]);

  useEffect(() => {
    if (!modelGroupRef.current) return;
    const maxY = metrics ? metrics.height : 100;
    clipPlaneRef.current.constant = sectionEnabled
      ? (sectionPercent / 100) * Math.max(maxY, 1)
      : 99999;

    modelGroupRef.current.traverse((child) => {
      if ((child as THREE.Mesh).isMesh) {
        const rawMat = (child as THREE.Mesh).material;
        const mats: THREE.Material[] = Array.isArray(rawMat) ? rawMat : [rawMat];
        mats.forEach((m) => {
          if ('wireframe' in m) {
            (m as THREE.MeshStandardMaterial).wireframe = wireframe;
          }
          m.clippingPlanes = sectionEnabled ? [clipPlaneRef.current] : [];
          m.side = sectionEnabled ? THREE.DoubleSide : THREE.FrontSide;
          m.needsUpdate = true;
        });
      }
    });
  }, [wireframe, sectionEnabled, sectionPercent, metrics]);

  function mountModelGroup(group: THREE.Group, name: string) {
    const scene = sceneRef.current;
    if (!scene) return;

    if (modelGroupRef.current) {
      scene.remove(modelGroupRef.current);
      disposeObject(modelGroupRef.current);
    }

    const box = new THREE.Box3().setFromObject(group);
    const center = new THREE.Vector3();
    box.getCenter(center);
    group.position.sub(center);
    const size = new THREE.Vector3();
    box.getSize(size);
    group.position.y += size.y / 2;

    scene.add(group);
    modelGroupRef.current = group;
    setFileName(name);
    setSectionEnabled(false);
    setSectionPercent(100);
    setMetrics(computeMetrics(group));

    const partList: PartItem[] = [];
    group.traverse((child) => {
      if ((child as THREE.Mesh).isMesh && child.uuid) {
        partList.push({
          id: child.uuid,
          name: child.name || `Part_${partList.length + 1}`,
          visible: child.visible,
        });
      }
    });
    setParts(partList);
    setCameraPreset('iso', group);
  }

  function setCameraPreset(
    preset: 'iso' | 'front' | 'top',
    targetObj?: THREE.Object3D | null
  ) {
    const obj = targetObj || modelGroupRef.current;
    const camera = cameraRef.current;
    const controls = controlsRef.current;
    if (!obj || !camera || !controls) return;

    const box = new THREE.Box3().setFromObject(obj);
    const size = new THREE.Vector3();
    const center = new THREE.Vector3();
    box.getSize(size);
    box.getCenter(center);

    const maxDim = Math.max(size.x, size.y, size.z, 1);
    const dist = maxDim * 1.9;

    if (preset === 'front') {
      camera.position.set(center.x, center.y, center.z + dist);
    } else if (preset === 'top') {
      camera.position.set(center.x, center.y + dist, center.z + 0.01);
    } else {
      camera.position.set(
        center.x + dist * 0.7,
        center.y + dist * 0.5,
        center.z + dist * 0.8
      );
    }

    camera.near = Math.max(maxDim / 1000, 0.01);
    camera.far = maxDim * 100;
    camera.updateProjectionMatrix();
    controls.target.copy(center);
    controls.update();
  }

  function loadSampleCadPart() {
    setError(null);
    const group = new THREE.Group();
    const housingMat = new THREE.MeshStandardMaterial({
      color: 0x6366f1,
      metalness: 0.35,
      roughness: 0.35,
      wireframe,
    });
    const flange = new THREE.Mesh(new THREE.CylinderGeometry(35, 35, 10, 48), housingMat);
    flange.name = 'Base_Flange';
    group.add(flange);

    const shaftMat = new THREE.MeshStandardMaterial({
      color: 0xa1a1aa,
      metalness: 0.65,
      roughness: 0.25,
      wireframe,
    });
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(16, 18, 36, 40), shaftMat);
    hub.position.y = 18;
    hub.name = 'Bearing_Hub';
    group.add(hub);

    const collar = new THREE.Mesh(new THREE.TorusGeometry(24, 3.2, 16, 48), shaftMat);
    collar.rotation.x = Math.PI / 2;
    collar.position.y = 6;
    collar.name = 'Seal_Ring';
    group.add(collar);

    mountModelGroup(group, 'Sample_Flange_Assembly.stp');
  }

  async function handleRemoteLoad(e: React.FormEvent) {
    e.preventDefault();
    if (!remoteUrl.trim()) return;
    setError(null);
    setLoading(true);
    try {
      const res = await fetch(remoteUrl.trim());
      if (!res.ok) throw new Error(`HTTP ${res.status} loading remote model`);
      const blob = await res.blob();
      const name = remoteUrl.split('/').pop()?.split('?')[0] || 'remote-model.step';
      await handleFile(new File([blob], name));
      setShowUrlBar(false);
    } catch (err) {
      setError(
        err instanceof Error
          ? `${err.message} (Ensure the URL allows CORS)`
          : 'Failed to fetch remote URL'
      );
      setLoading(false);
    }
  }

  async function handleFile(file: File) {
    setError(null);
    setLoading(true);
    const ext = file.name.split('.').pop()?.toLowerCase() || '';

    try {
      const buffer = await file.arrayBuffer();

      if (['step', 'stp', 'igs', 'iges', 'brep'].includes(ext)) {
        const meshes = await new Promise<
          Array<{
            name: string;
            color: [number, number, number] | null;
            position: Float32Array;
            normal: Float32Array | null;
            index: Uint32Array | null;
          }>
        >((resolve, reject) => {
          const worker = new Worker('/workers/occt.worker.js');
          const id = Date.now();
          worker.onmessage = (e) => {
            worker.terminate();
            if (e.data.success) resolve(e.data.meshes);
            else reject(new Error(e.data.error));
          };
          worker.onerror = (err) => {
            worker.terminate();
            reject(new Error(err.message || 'Worker failed'));
          };
          worker.postMessage({ id, buffer, extension: ext }, [buffer]);
        });

        const group = new THREE.Group();
        for (const m of meshes) {
          const geom = new THREE.BufferGeometry();
          geom.setAttribute('position', new THREE.BufferAttribute(m.position, 3));
          if (m.normal) {
            geom.setAttribute('normal', new THREE.BufferAttribute(m.normal, 3));
          } else {
            geom.computeVertexNormals();
          }
          if (m.index) {
            geom.setIndex(new THREE.BufferAttribute(m.index, 1));
          }
          const color = m.color
            ? new THREE.Color(m.color[0], m.color[1], m.color[2])
            : new THREE.Color(0x9ca3af);
          const mat = new THREE.MeshStandardMaterial({
            color,
            metalness: 0.3,
            roughness: 0.45,
            wireframe,
          });
          const mesh = new THREE.Mesh(geom, mat);
          mesh.name = m.name;
          group.add(mesh);
        }
        mountModelGroup(group, file.name);
      } else if (ext === 'stl') {
        const geom = new STLLoader().parse(buffer);
        geom.computeVertexNormals();
        const mat = new THREE.MeshStandardMaterial({
          color: 0x60a5fa,
          metalness: 0.25,
          roughness: 0.45,
          wireframe,
        });
        const mesh = new THREE.Mesh(geom, mat);
        mesh.name = file.name;
        const group = new THREE.Group();
        group.add(mesh);
        mountModelGroup(group, file.name);
      } else if (ext === 'obj') {
        const text = new TextDecoder().decode(buffer);
        const group = new OBJLoader().parse(text);
        mountModelGroup(group, file.name);
      } else if (ext === 'glb' || ext === 'gltf') {
        const gltf = await new GLTFLoader().parseAsync(buffer, '');
        const group = new THREE.Group();
        group.add(gltf.scene);
        mountModelGroup(group, file.name);
      } else if (ext === '3mf') {
        const group = new ThreeMFLoader().parse(buffer);
        mountModelGroup(group, file.name);
      } else if (ext === 'fbx') {
        const group = new FBXLoader().parse(buffer, '');
        mountModelGroup(group, file.name);
      } else if (ext === 'gcode' || ext === 'gco' || ext === 'g') {
        const text = new TextDecoder().decode(buffer);
        const group = new GCodeLoader().parse(text);
        mountModelGroup(group, file.name);
      } else if (ext === 'ply') {
        const geom = new PLYLoader().parse(buffer);
        geom.computeVertexNormals();
        const mat = new THREE.MeshStandardMaterial({
          color: 0x60a5fa,
          metalness: 0.2,
          roughness: 0.5,
          wireframe,
        });
        const mesh = new THREE.Mesh(geom, mat);
        mesh.name = file.name;
        const group = new THREE.Group();
        group.add(mesh);
        mountModelGroup(group, file.name);
      } else {
        throw new Error(`Unsupported file extension: .${ext}`);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load 3D file');
    } finally {
      setLoading(false);
    }
  }

  function exportModel(format: 'stl' | 'obj' | 'glb') {
    const group = modelGroupRef.current;
    if (!group) return;

    const baseName = (fileName || 'model').replace(/\.[^.]+$/, '');
    if (format === 'stl') {
      const buffer = new STLExporter().parse(group, { binary: true }) as DataView;
      triggerDownload(
        new Blob([buffer.buffer as ArrayBuffer], { type: 'application/sla' }),
        `${baseName}.stl`
      );
    } else if (format === 'obj') {
      const text = new OBJExporter().parse(group);
      triggerDownload(new Blob([text], { type: 'text/plain' }), `${baseName}.obj`);
    } else {
      new GLTFExporter().parse(
        group,
        (result) => {
          const blob =
            result instanceof ArrayBuffer
              ? new Blob([result], { type: 'model/gltf-binary' })
              : new Blob([JSON.stringify(result)], { type: 'application/json' });
          triggerDownload(blob, `${baseName}.glb`);
        },
        (err) => setError(String(err)),
        { binary: true }
      );
    }
  }

  function handleScreenshot() {
    if (!rendererRef.current) return;
    const dataUrl = rendererRef.current.domElement.toDataURL('image/png');
    const a = document.createElement('a');
    a.href = dataUrl;
    a.download = `${(fileName || 'cad-snapshot').replace(/\.[^.]+$/, '')}.png`;
    a.click();
  }

  function handleExportSpecSheet() {
    if (!rendererRef.current || !metrics) return;
    const glCanvas = rendererRef.current.domElement;
    const sheet = document.createElement('canvas');
    sheet.width = 1200;
    sheet.height = 760;
    const ctx = sheet.getContext('2d');
    if (!ctx) return;

    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, 1200, 760);

    // Header bar
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(0, 0, 1200, 72);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 24px system-ui, sans-serif';
    ctx.fillText('CAD Engineering Spec Sheet', 32, 44);
    ctx.fillStyle = '#a5b4fc';
    ctx.font = '15px system-ui, sans-serif';
    ctx.fillText('Generated locally by ViewStep3D.com (Open CASCADE WASM)', 720, 43);

    // 3D Preview frame
    ctx.fillStyle = '#f1f5f9';
    ctx.fillRect(32, 96, 740, 620);
    const scale = Math.min(740 / glCanvas.width, 620 / glCanvas.height);
    const dw = glCanvas.width * scale;
    const dh = glCanvas.height * scale;
    ctx.drawImage(glCanvas, 32 + (740 - dw) / 2, 96 + (620 - dh) / 2, dw, dh);
    ctx.strokeStyle = '#cbd5e1';
    ctx.lineWidth = 2;
    ctx.strokeRect(32, 96, 740, 620);

    // Spec table on right
    const sx = 804;
    ctx.fillStyle = '#0f172a';
    ctx.font = 'bold 20px system-ui, sans-serif';
    ctx.fillText((fileName || 'model').slice(0, 28), sx, 132);
    ctx.fillStyle = '#64748b';
    ctx.font = '14px system-ui, sans-serif';
    ctx.fillText(`Date: ${new Date().toISOString().slice(0, 10)}`, sx, 160);

    const factor = unit === 'mm' ? 1 : unit === 'cm' ? 0.1 : 1 / 25.4;
    const rows: Array<[string, string]> = [
      ['Width (X)', `${(metrics.width * factor).toFixed(2)} ${unit}`],
      ['Height (Y)', `${(metrics.height * factor).toFixed(2)} ${unit}`],
      ['Depth (Z)', `${(metrics.depth * factor).toFixed(2)} ${unit}`],
      ['Triangles', metrics.triangles.toLocaleString()],
      ['Surface Area', `${metrics.surfaceArea.toFixed(1)} mm²`],
      ['Est. Volume', `${metrics.volume.toFixed(1)} mm³`],
      ['Parts / Bodies', String(parts.length || 1)],
    ];

    let ry = 210;
    for (const [label, val] of rows) {
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(sx, ry - 24, 364, 48);
      ctx.strokeStyle = '#e2e8f0';
      ctx.strokeRect(sx, ry - 24, 364, 48);
      ctx.fillStyle = '#475569';
      ctx.font = '14px system-ui, sans-serif';
      ctx.fillText(label, sx + 14, ry + 5);
      ctx.fillStyle = '#0f172a';
      ctx.font = 'bold 15px system-ui, sans-serif';
      ctx.fillText(val, sx + 190, ry + 5);
      ry += 62;
    }

    sheet.toBlob((blob) => {
      if (blob) {
        triggerDownload(blob, `${(fileName || 'cad-model').replace(/\.[^.]+$/, '')}-spec-sheet.png`);
      }
    }, 'image/png');
  }

  function triggerDownload(blob: Blob, name: string) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = name;
    a.click();
    URL.revokeObjectURL(url);
    setDownloadedFile(name);
  }

  function togglePartVisibility(uuid: string) {
    if (!modelGroupRef.current) return;
    modelGroupRef.current.traverse((child) => {
      if (child.uuid === uuid) {
        child.visible = !child.visible;
      }
    });
    setParts((prev) =>
      prev.map((p) => (p.id === uuid ? { ...p, visible: !p.visible } : p))
    );
  }

  function handleSendToAiRender() {
    if (rendererRef.current) {
      const dataUrl = rendererRef.current.domElement.toDataURL('image/png');
      sessionStorage.setItem('stepcraft_render_snapshot', dataUrl);
    }
    window.location.href = localePath(locale, '/ai/ai-render');
  }

  const unitFactor = unit === 'mm' ? 1 : unit === 'cm' ? 0.1 : 1 / 25.4;

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-slate-50 px-4 py-2.5">
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => fileInputRef.current?.click()}
            className="flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-indigo-500"
          >
            <Upload className="h-3.5 w-3.5" />
            Open File
          </button>
          <button
            onClick={() => setShowUrlBar((s) => !s)}
            className="flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-800 hover:bg-slate-100"
          >
            <Link2 className="h-3.5 w-3.5 text-indigo-600" />
            URL
          </button>
          <button
            onClick={loadSampleCadPart}
            className="flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-800 hover:bg-slate-100"
          >
            <Box className="h-3.5 w-3.5 text-indigo-600" />
            {dict.viewer.loadSample}
          </button>
          {fileName && (
            <span className="ml-1 max-w-[180px] truncate text-xs text-slate-600">
              {fileName}
            </span>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {(['iso', 'front', 'top'] as const).map((preset) => (
            <button
              key={preset}
              onClick={() => setCameraPreset(preset)}
              className="rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-[11px] font-medium uppercase text-slate-700 hover:bg-slate-100"
            >
              {preset}
            </button>
          ))}
          <button
            onClick={() => setSectionEnabled((s) => !s)}
            className={`flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs ${
              sectionEnabled
                ? 'border-indigo-500 bg-indigo-500/20 text-indigo-700'
                : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-100'
            }`}
          >
            <Scissors className="h-3.5 w-3.5" />
            Section
          </button>
          <button
            onClick={() => setWireframe((w) => !w)}
            className={`flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs ${
              wireframe
                ? 'border-indigo-500 bg-indigo-500/20 text-indigo-700'
                : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-100'
            }`}
          >
            <Grid3X3 className="h-3.5 w-3.5" />
            {dict.viewer.wireframe}
          </button>
          <button
            onClick={() => setAutoRotate((r) => !r)}
            className={`flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs ${
              autoRotate
                ? 'border-indigo-500 bg-indigo-500/20 text-indigo-700'
                : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-100'
            }`}
          >
            <RotateCw className="h-3.5 w-3.5" />
          </button>
          <button
            onClick={handleScreenshot}
            title="Save PNG Snapshot"
            className="flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-700 hover:bg-slate-100"
          >
            <Camera className="h-3.5 w-3.5" />
          </button>
          <button
            onClick={() => setCameraPreset('iso')}
            title={dict.viewer.resetView}
            className="flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-700 hover:bg-slate-100"
          >
            <Maximize2 className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Remote URL Loader Bar */}
      {showUrlBar && (
        <form
          onSubmit={handleRemoteLoad}
          className="flex items-center gap-2 border-b border-slate-200 bg-white px-4 py-2"
        >
          <input
            type="url"
            placeholder="https://raw.githubusercontent.com/.../part.step"
            value={remoteUrl}
            onChange={(e) => setRemoteUrl(e.target.value)}
            className="flex-1 rounded-lg border border-slate-300 bg-slate-50 px-3 py-1.5 text-xs text-slate-900 focus:border-indigo-500 focus:outline-none"
          />
          <button
            type="submit"
            className="rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-indigo-500"
          >
            Load URL
          </button>
        </form>
      )}

      {/* Cross-Section Slider Bar */}
      {sectionEnabled && (
        <div className="flex items-center gap-3 border-b border-slate-200 bg-white/90 px-4 py-2 text-xs">
          <span className="font-medium text-indigo-700">Y-Axis Cut Plane:</span>
          <input
            type="range"
            min={5}
            max={100}
            value={sectionPercent}
            onChange={(e) => setSectionPercent(Number(e.target.value))}
            className="w-48 accent-indigo-500"
          />
          <span className="font-mono text-slate-600">{sectionPercent}%</span>
        </div>
      )}

      {/* Main Viewport + Inspector Sidebar */}
      <div className="grid lg:grid-cols-4">
        <div
          className={`relative h-[460px] lg:col-span-3 ${
            isDragging ? 'ring-2 ring-inset ring-indigo-500' : ''
          }`}
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setIsDragging(false);
            const f = e.dataTransfer.files?.[0];
            if (f) handleFile(f);
          }}
        >
          <div ref={mountRef} className="h-full w-full" />

          <input
            ref={fileInputRef}
            type="file"
            accept={acceptFormats.join(',')}
            className="hidden"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) handleFile(f);
            }}
          />

          {!fileName && !loading && (
            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center p-6 text-center">
              <div className="pointer-events-auto max-w-md rounded-2xl border border-dashed border-slate-300 bg-white/90 p-6 backdrop-blur">
                <Upload className="mx-auto h-8 w-8 text-indigo-600" />
                <p className="mt-3 text-sm font-semibold text-slate-900">
                  {dict.viewer.dropTitle}
                </p>
                <p className="mt-1 text-xs text-slate-600">
                  {dict.viewer.dropSub}
                </p>
                <div className="mt-4 flex flex-wrap justify-center gap-2">
                  <button
                    onClick={() => fileInputRef.current?.click()}
                    className="rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-500"
                  >
                    Select CAD File
                  </button>
                  <button
                    onClick={loadSampleCadPart}
                    className="rounded-lg border border-slate-300 px-4 py-2 text-xs font-medium text-slate-800 hover:bg-slate-100"
                  >
                    {dict.viewer.loadSample}
                  </button>
                </div>
              </div>
            </div>
          )}

          {loading && (
            <div className="absolute inset-0 flex items-center justify-center bg-white/80 backdrop-blur-sm">
              <div className="rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm text-indigo-700">
                {dict.viewer.parsing}
              </div>
            </div>
          )}

          {error && (
            <div className="absolute bottom-4 left-4 right-4 rounded-lg border border-red-500/40 bg-red-50 px-4 py-2 text-xs text-red-700">
              {error}
            </div>
          )}
        </div>

        {/* Engineering Inspector & Conversion Panel */}
        <aside className="flex flex-col justify-between border-t border-slate-200 bg-slate-50 p-4 lg:border-l lg:border-t-0">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-600">
                Inspector
              </span>
              <select
                value={unit}
                onChange={(e) => setUnit(e.target.value as 'mm' | 'cm' | 'in')}
                className="rounded border border-slate-200 bg-white px-2 py-0.5 text-xs text-slate-800"
              >
                <option value="mm">mm</option>
                <option value="cm">cm</option>
                <option value="in">inch</option>
              </select>
            </div>

            {metrics ? (
              <div className="grid grid-cols-2 gap-2 text-xs">
                <div className="rounded-lg border border-slate-200 bg-white p-2.5">
                  <p className="text-slate-600">{dict.viewer.dimensions}</p>
                  <p className="mt-1 font-mono text-slate-900">
                    {(metrics.width * unitFactor).toFixed(1)} ×{' '}
                    {(metrics.height * unitFactor).toFixed(1)} ×{' '}
                    {(metrics.depth * unitFactor).toFixed(1)} {unit}
                  </p>
                </div>
                <div className="rounded-lg border border-slate-200 bg-white p-2.5">
                  <p className="text-slate-600">{dict.viewer.triangles}</p>
                  <p className="mt-1 font-mono text-slate-900">
                    {metrics.triangles.toLocaleString()}
                  </p>
                </div>
                <div className="rounded-lg border border-slate-200 bg-white p-2.5">
                  <p className="text-slate-600">{dict.viewer.volume}</p>
                  <p className="mt-1 font-mono text-slate-900">
                    {(metrics.volume * Math.pow(unitFactor, 3)).toFixed(1)} {unit}³
                  </p>
                </div>
                <div className="rounded-lg border border-slate-200 bg-white p-2.5">
                  <p className="text-slate-600">{dict.viewer.surfaceArea}</p>
                  <p className="mt-1 font-mono text-slate-900">
                    {(metrics.surfaceArea * Math.pow(unitFactor, 2)).toFixed(1)} {unit}²
                  </p>
                </div>
              </div>
            ) : (
              <p className="rounded-lg border border-slate-200 bg-white p-3 text-xs text-slate-500">
                Load a CAD model to inspect dimensions, triangles, cross-sections, and assembly parts.
              </p>
            )}

            {parts.length > 0 && (
              <div>
                <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-600">
                  {dict.viewer.parts} ({parts.length})
                </p>
                <div className="max-h-36 space-y-1 overflow-y-auto pr-1">
                  {parts.map((p) => (
                    <button
                      key={p.id}
                      onClick={() => togglePartVisibility(p.id)}
                      className="flex w-full items-center justify-between rounded px-2 py-1 text-left text-xs text-slate-700 hover:bg-white"
                    >
                      <span className="truncate">{p.name}</span>
                      {p.visible ? (
                        <Eye className="h-3.5 w-3.5 shrink-0 text-slate-600" />
                      ) : (
                        <EyeOff className="h-3.5 w-3.5 shrink-0 text-zinc-600" />
                      )}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Export & AI Upsell */}
          <div className="mt-4 space-y-2 border-t border-slate-200 pt-4">
            <p className="text-xs font-medium text-slate-600">
              {dict.viewer.exportAs} (Local)
            </p>
            <div className="grid grid-cols-3 gap-1.5">
              {(['stl', 'obj', 'glb'] as const).map((fmt) => (
                <button
                  key={fmt}
                  disabled={!fileName}
                  onClick={() => exportModel(fmt)}
                  className={`flex items-center justify-center gap-1 rounded-lg border py-1.5 text-xs font-semibold uppercase transition disabled:opacity-40 ${
                    defaultExport === fmt
                      ? 'border-indigo-500 bg-indigo-600/20 text-indigo-700 hover:bg-indigo-600/30'
                      : 'border-slate-300 bg-white text-slate-800 hover:bg-slate-100'
                  }`}
                >
                  <Download className="h-3 w-3" />
                  {fmt}
                </button>
              ))}
            </div>

            <button
              disabled={!fileName || !metrics}
              onClick={handleExportSpecSheet}
              className="mt-1.5 flex w-full items-center justify-center gap-1.5 rounded-lg border border-slate-300 bg-white py-1.5 text-xs font-semibold text-slate-800 hover:bg-slate-100 disabled:opacity-40"
            >
              <Download className="h-3.5 w-3.5" />
              Export Spec Sheet (PNG)
            </button>

            <button
              onClick={handleSendToAiRender}
              className="mt-2 flex w-full items-center justify-center gap-1.5 rounded-lg bg-gradient-to-r from-indigo-600 to-violet-600 py-2 text-xs font-semibold text-white hover:from-indigo-500 hover:to-violet-500"
            >
              <Sparkles className="h-3.5 w-3.5" />
              {dict.viewer.aiRenderBtn}
            </button>

            <a
              href={quoteUrl}
              target="_blank"
              rel="sponsored noopener noreferrer"
              className="mt-1.5 flex w-full items-center justify-center rounded-lg border border-emerald-200 bg-emerald-50 py-1.5 text-[11px] font-semibold text-emerald-700 hover:bg-emerald-100"
            >
              Order CNC / 3D Print Quote →
            </a>
          </div>
        </aside>
      </div>

      {/* Contextual AI Funnel Banner */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 bg-slate-50 px-4 py-2.5 text-xs">
        <span className="text-slate-600">{dict.viewer.noModelPrompt}</span>
        <a
          href={localePath(locale, '/ai/image-to-3d')}
          className="font-medium text-indigo-600 hover:text-indigo-700"
        >
          {dict.viewer.noModelCta} →
        </a>
      </div>

      <PostDownloadModal
        open={Boolean(downloadedFile)}
        fileName={downloadedFile || 'model.stl'}
        quoteUrl={quoteUrl}
        onClose={() => setDownloadedFile(null)}
      />
    </div>
  );
}

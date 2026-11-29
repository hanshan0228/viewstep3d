export interface FaqItem {
  q: string;
  a: string;
}

export interface ToolConfig {
  slug: string;
  mode: 'viewer' | 'converter';
  acceptFormats: string[];
  defaultExport?: 'stl' | 'obj' | 'glb';
  title: string;
  description: string;
  h1: string;
  subtitle: string;
  keywords: string[];
  howToSteps: string[];
  technicalHighlights: string[];
  faqs: FaqItem[];
  relatedSlugs: string[];
}

const COMMON_CAD_FAQS: FaqItem[] = [
  {
    q: 'Is my CAD file uploaded to a remote server?',
    a: 'No. ViewStep3D runs the Open CASCADE geometry kernel compiled to WebAssembly directly inside a local browser Web Worker. Your .step, .stp, and .stl files never leave your computer.',
  },
  {
    q: 'What is the difference between .STEP and .STP files?',
    a: 'There is no structural difference. Both .step and .stp are standard extensions for ISO 10303 (Standard for the Exchange of Product Model Data), and our viewer opens AP203, AP214, and AP242 schemas seamlessly.',
  },
  {
    q: 'Why does my STEP assembly show no colors or only one merged body?',
    a: 'When exporting from SolidWorks, Fusion 360, or Creo, choose STEP AP214 or AP242 instead of AP203. AP203 strips color attributes and sometimes flattens assembly hierarchies.',
  },
  {
    q: 'Can I measure dimensions and volume accurately?',
    a: 'Yes. The inspector panel computes exact bounding box dimensions (width, depth, height in mm, cm, m, or inches), triangle count, surface area, and estimated closed-solid volume.',
  },
  {
    q: 'How do I open STEP files on a Mac, iPad, or iPhone?',
    a: 'macOS Preview and iOS Quick Look do not support STEP files natively. Simply open this page in Safari or Chrome and drop your file to inspect it locally without installing desktop CAD suites.',
  },
];

export const TOOLS: ToolConfig[] = [
  {
    slug: 'step-viewer',
    mode: 'viewer',
    acceptFormats: ['.step', '.stp', '.iges', '.igs', '.stl', '.obj', '.glb', '.3mf'],
    title: 'STEP File Viewer Online: Open .STEP & .STP Free | ViewStep3D',
    description:
      'Free online STEP & STP 3D viewer. Open CAD assemblies in browser via WebAssembly, measure in mm, and convert to STL/OBJ with zero uploads.',
    h1: 'Online STEP & STP File Viewer',
    subtitle:
      'Open ISO 10303 (.step, .stp) CAD assemblies in your browser. Inspect part hierarchies, measure bounding boxes in mm, and convert locally without installing SolidWorks or AutoCAD.',
    keywords: ['step viewer', 'step file viewer online', 'open step file', 'stp viewer'],
    howToSteps: [
      'Drag and drop your .step or .stp file onto the canvas above (up to 100 MB).',
      'Wait 1–3 seconds while the local WebAssembly worker tessellates B-Rep solids into 3D meshes.',
      'Orbit, zoom, toggle wireframe, inspect individual parts in the Assembly Tree, or export directly to STL/OBJ/GLB.',
    ],
    technicalHighlights: [
      'Powered by Open CASCADE (OCCT) compiled to WebAssembly in an isolated Web Worker.',
      'Supports AP203, AP214, and AP242 STEP schemas including per-part colors and assembly names.',
      'Zero server upload: NDA-safe for proprietary mechanical engineering and CNC manufacturing drawings.',
    ],
    faqs: COMMON_CAD_FAQS,
    relatedSlugs: ['stp-viewer', 'step-to-stl', 'step-to-obj', 'mac-step-viewer'],
  },
  {
    slug: 'stp-viewer',
    mode: 'viewer',
    acceptFormats: ['.stp', '.step', '.iges', '.igs', '.stl'],
    title: 'STP File Viewer Free Online — Open .STP CAD Models in Browser',
    description:
      'View and measure .stp (STEP) 3D CAD files instantly in Chrome, Safari, or Edge. 100% client-side privacy, no registration, supports assemblies up to 100 MB.',
    h1: 'Free Online STP File Viewer',
    subtitle:
      'Inspect .stp engineering drawings right in your browser tab. Orbit, section, check part dimensions, and export printable STL meshes with zero cloud uploads.',
    keywords: ['stp viewer', 'stp file viewer online', 'open stp file free'],
    howToSteps: [
      'Drop your .stp CAD file into the viewer zone.',
      'Use left-drag to orbit, scroll to zoom, and right-drag to pan.',
      'Read exact X/Y/Z dimensions in millimeters and export to STL or OBJ if needed.',
    ],
    technicalHighlights: [
      'Full ISO 10303 B-Rep solid parsing inside your browser.',
      'Preserves assembly part names and AP214/AP242 face colors.',
      'Works on Windows, macOS, Linux, and mobile browsers without plugins.',
    ],
    faqs: COMMON_CAD_FAQS,
    relatedSlugs: ['step-viewer', 'step-to-stl', 'step-to-glb', 'iges-viewer'],
  },
  {
    slug: 'stl-viewer',
    mode: 'viewer',
    acceptFormats: ['.stl', '.3mf', '.obj', '.step', '.stp'],
    title: 'Online STL Viewer Free — Inspect & Measure 3D Meshes | ViewStep3D',
    description:
      'Free online STL viewer for 3D printing. Check dimensions in mm, triangle count, cross-sections, and convert STL locally.',
    h1: 'Free Online STL Viewer',
    subtitle:
      'Fast browser STL file viewer for Bambu Studio, PrusaSlicer, and Cura. Measure meshes in mm with zero uploads.',
    keywords: ['stl viewer', 'online stl viewer', 'free stl viewer', 'stl viewer online'],
    howToSteps: [
      'Drop your .stl file onto the viewport.',
      'Toggle Wireframe mode to inspect mesh density and triangle distribution.',
      'Check X/Y/Z bounding box in mm to confirm print bed fit.',
    ],
    technicalHighlights: [
      'Supports both ASCII and Binary STL files instantaneously.',
      'Calculates triangle count, surface area, and estimated volume locally.',
      'One-click bridge to AI Product Studio for portfolio-grade 3D renders.',
    ],
    faqs: COMMON_CAD_FAQS,
    relatedSlugs: ['3mf-viewer', 'step-to-stl', 'obj-to-stl', 'png-to-stl'],
  },
  {
    slug: 'glb-viewer',
    mode: 'viewer',
    acceptFormats: ['.glb', '.gltf', '.obj', '.stl'],
    title: 'Online GLB & glTF 3D Viewer — Inspect PBR Models Free',
    description:
      'Preview .glb and .gltf 3D assets directly in your browser. Inspect mesh hierarchy, triangle budget, and generate AI studio renders.',
    h1: 'Online GLB & glTF 3D Viewer',
    subtitle:
      'Inspect web-ready .glb and .gltf assets with PBR lighting, wireframe overlay, and instant bounding-box metrics.',
    keywords: ['glb viewer', 'gltf viewer online', '3d model viewer'],
    howToSteps: [
      'Drag a .glb or .gltf file into the canvas.',
      'Inspect mesh nodes in the part tree and verify polygon count.',
      'Export to OBJ/STL or launch AI Studio Render for marketing visuals.',
    ],
    technicalHighlights: [
      'Hardware-accelerated WebGL PBR rendering via Three.js.',
      'Zero server upload; ideal for game dev and e-commerce asset QA.',
      'Direct export to 3D-printable STL format.',
    ],
    faqs: COMMON_CAD_FAQS,
    relatedSlugs: ['step-to-glb', 'stl-viewer', 'obj-to-stl'],
  },
  {
    slug: '3mf-viewer',
    mode: 'viewer',
    acceptFormats: ['.3mf', '.stl', '.step', '.stp'],
    title: '3MF File Viewer Online — View Multi-Part 3D Print Files Free',
    description:
      'Open .3mf 3D Manufacturing Format files online without installing slicer software. Inspect dimensions, parts, and convert to STL or OBJ.',
    h1: 'Online 3MF File Viewer',
    subtitle:
      'Preview modern .3mf 3D printing archives directly in your browser. Check dimensions, part structure, and export standard STL.',
    keywords: ['3mf viewer', 'open 3mf file online', '3mf to stl'],
    howToSteps: [
      'Drop any .3mf file onto the viewer.',
      'Review part hierarchy and overall dimensions in mm.',
      'Export to .stl or .obj locally in one click.',
    ],
    technicalHighlights: [
      'Parses compressed 3MF XML/mesh packages client-side.',
      'Zero cloud uploads; fast inspection on Chromebooks and Macs.',
      'Converts 3MF models to legacy STL/OBJ formats.',
    ],
    faqs: COMMON_CAD_FAQS,
    relatedSlugs: ['stl-viewer', 'step-to-stl', 'obj-to-stl'],
  },
  {
    slug: 'iges-viewer',
    mode: 'viewer',
    acceptFormats: ['.iges', '.igs', '.step', '.stp'],
    title: 'IGES File Viewer Online — Open .IGS and .IGES CAD Files Free',
    description:
      'View legacy .igs and .iges surface/solid CAD models in your browser using Open CASCADE WebAssembly. Convert IGES to STL, OBJ, or GLB locally.',
    h1: 'Free Online IGES (.igs) Viewer',
    subtitle:
      'Open legacy IGES CAD exchange files without expensive desktop software. Measure geometry and convert to modern mesh formats.',
    keywords: ['iges viewer', 'igs file viewer online', 'open iges file'],
    howToSteps: [
      'Upload your .igs or .iges file into the local browser canvas.',
      'Inspect surfaces and solids with orbit/wireframe controls.',
      'Convert IGES to STL, OBJ, or GLB directly on your device.',
    ],
    technicalHighlights: [
      'Uses Open CASCADE IGES translator compiled to WebAssembly.',
      'Handles NURBS surfaces and trimmed CAD geometry.',
      '100% client-side privacy for industrial tooling and mold files.',
    ],
    faqs: COMMON_CAD_FAQS,
    relatedSlugs: ['step-viewer', 'stp-viewer', 'step-to-stl'],
  },
  {
    slug: 'step-to-stl',
    mode: 'converter',
    acceptFormats: ['.step', '.stp'],
    defaultExport: 'stl',
    title: 'STEP to STL File Converter Online Free — Convert .STP to .STL Locally',
    description:
      'Free STEP to STL file converter in your browser. Convert .step and .stp CAD assemblies to 3D-printable STL meshes via WebAssembly with zero uploads.',
    h1: 'Free Online STEP to STL File Converter',
    subtitle:
      'Turn precision ISO 10303 (.step / .stp) engineering solids into watertight binary .stl meshes ready for Bambu Studio, PrusaSlicer, and Cura.',
    keywords: ['step to stl', 'step to stl file converter', 'stp to stl converter online', 'convert step to stl', 'how to convert step to stl'],
    howToSteps: [
      'Drop your .step or .stp file onto the converter above.',
      'Preview the tessellated 3D mesh and verify dimensions in millimeters.',
      'Click "Convert & Export -> STL" to download your binary .stl file instantly.',
    ],
    technicalHighlights: [
      'B-Rep to triangle mesh tessellation powered by Open CASCADE WebAssembly.',
      'Outputs compact binary STL files preserving millimeter scale.',
      'Lossy notice: STEP is parametric B-Rep while STL is a triangle mesh—keep your original STEP for future CAD edits.',
    ],
    faqs: COMMON_CAD_FAQS,
    relatedSlugs: ['step-viewer', 'step-to-obj', 'step-to-glb', 'stl-viewer'],
  },
  {
    slug: 'step-to-obj',
    mode: 'converter',
    acceptFormats: ['.step', '.stp'],
    defaultExport: 'obj',
    title: 'STEP to OBJ Converter Online Free — Convert CAD to Wavefront OBJ',
    description:
      'Convert .step and .stp CAD assemblies into Wavefront .obj meshes locally in your browser. Ideal for Blender, Maya, Cinema 4D, and KeyShot.',
    h1: 'Online STEP to OBJ Converter',
    subtitle:
      'Convert industrial STEP CAD models into clean .obj meshes for Blender, Unreal Engine, and 3D rendering pipelines—zero server uploads.',
    keywords: ['step to obj', 'stp to obj online', 'convert step to obj'],
    howToSteps: [
      'Drop your .step or .stp file onto the viewer.',
      'Verify part orientation and mesh quality in the 3D viewport.',
      'Click "Convert & Export -> OBJ" to save the Wavefront .obj file.',
    ],
    technicalHighlights: [
      'Client-side OCCT tessellation preserves part groupings.',
      'Ready for import into Blender, Cinema 4D, Unity, and Unreal.',
      'Can be combined with AI Product Studio for instant photoreal renders.',
    ],
    faqs: COMMON_CAD_FAQS,
    relatedSlugs: ['step-to-glb', 'step-to-stl', 'step-viewer'],
  },
  {
    slug: 'step-to-glb',
    mode: 'converter',
    acceptFormats: ['.step', '.stp'],
    defaultExport: 'glb',
    title: 'STEP to GLB Converter Online Free — CAD to Web 3D (glTF)',
    description:
      'Convert .step and .stp CAD files to compact .glb (binary glTF) for web AR, Three.js, Shopify 3D, and presentations. Runs locally in browser.',
    h1: 'Online STEP to GLB (glTF) Converter',
    subtitle:
      'Transform heavy engineering STEP assemblies into lightweight .glb files optimized for web viewers, AR Quick Look, and e-commerce.',
    keywords: ['step to glb', 'step to gltf online', 'convert stp to glb'],
    howToSteps: [
      'Select or drop a .step / .stp file into the browser workspace.',
      'Inspect the 3D model and part colors in real time.',
      'Click "Convert & Export -> GLB" to download a single self-contained .glb file.',
    ],
    technicalHighlights: [
      'Produces standard glTF 2.0 binary (.glb) packages.',
      'Preserves material colors from STEP AP214/AP242 assemblies.',
      '100% browser-based with no file-size queue or email wall.',
    ],
    faqs: COMMON_CAD_FAQS,
    relatedSlugs: ['glb-viewer', 'step-to-obj', 'step-to-stl'],
  },
  {
    slug: 'obj-to-stl',
    mode: 'converter',
    acceptFormats: ['.obj', '.glb', '.gltf'],
    defaultExport: 'stl',
    title: 'OBJ to STL Converter Online Free — Fast OBJ to STL Conversion',
    description:
      'Free OBJ to STL conversion in your browser. Convert Wavefront .obj files to binary .stl meshes and verify mm scale.',
    h1: 'Free Online OBJ to STL Converter',
    subtitle:
      'Fast browser OBJ to STL conversion for Blender, ZBrush, or AI 3D meshes—ready for slicing in seconds.',
    keywords: ['obj to stl', 'obj to stl converter', 'obj to stl conversion'],
    howToSteps: [
      'Drop your .obj file onto the converter.',
      'Verify bounding box size in mm to prevent tiny-scale imports.',
      'Download the converted binary .stl file immediately.',
    ],
    technicalHighlights: [
      'Instant client-side parsing and binary STL serialization.',
      'No upload limits or server queues.',
      'Seamless handoff to 3D printing slicers.',
    ],
    faqs: COMMON_CAD_FAQS,
    relatedSlugs: ['stl-viewer', 'step-to-stl', 'png-to-stl'],
  },
  {
    slug: 'png-to-stl',
    mode: 'converter',
    acceptFormats: ['.stl', '.obj', '.glb'],
    defaultExport: 'stl',
    title: 'PNG & JPG to STL (3D Model) AI Converter — Turn Photos into 3D Prints',
    description:
      'Convert 2D PNG/JPG photos, logos, and sketches into 3D-printable STL models using AI. Preview in 3D right in your browser.',
    h1: 'PNG & Photo to 3D STL Converter (AI)',
    subtitle:
      'Turn any 2D product photo, character sketch, or logo into a watertight 3D mesh ready for STL export.',
    keywords: ['png to stl', 'jpg to stl', 'image to stl ai', 'photo to 3d print'],
    howToSteps: [
      'Use our Image-to-3D AI Studio to upload your PNG or JPG.',
      'Preview the generated 3D geometry in the interactive WebGL viewer.',
      'Export to .stl or .glb for 3D printing and rendering.',
    ],
    technicalHighlights: [
      'Combines neural 3D reconstruction with local Three.js inspection.',
      'Outputs standard STL and textured GLB formats.',
      '20 free starter credits on sign-up.',
    ],
    faqs: COMMON_CAD_FAQS,
    relatedSlugs: ['stl-viewer', 'obj-to-stl', 'step-to-stl'],
  },
  {
    slug: 'mac-step-viewer',
    mode: 'viewer',
    acceptFormats: ['.step', '.stp', '.iges', '.igs', '.stl'],
    title: 'STEP Viewer Mac & iPad Free — Open STEP Files on macOS',
    description:
      'Free STEP viewer Mac solution. Open .step and .stp CAD files on MacBook and iPad in Safari or Chrome with zero uploads.',
    h1: 'STEP Viewer for Mac & iPad (Free Online)',
    subtitle:
      'macOS Preview and Quick Look cannot open ISO 10303 STEP files. View, measure, and convert .step CAD assemblies natively inside Safari or Chrome on Apple Silicon.',
    keywords: ['step viewer mac', 'open step file on mac', 'stp viewer macos'],
    howToSteps: [
      'Open this page in Safari or Chrome on your MacBook, iMac, or iPad.',
      'Drag your .step or .stp attachment directly from Mail or Finder into the viewport.',
      'Inspect parts, measure dimensions in mm, or convert to STL/OBJ.',
    ],
    technicalHighlights: [
      'Zero Parallels, Boot Camp, or heavy Fusion 360 installation required.',
      'Runs smoothly on M1/M2/M3/M4 Apple Silicon via WebAssembly & WebGL.',
      'Files stay 100% local on your Mac.',
    ],
    faqs: COMMON_CAD_FAQS,
    relatedSlugs: ['step-viewer', 'stp-viewer', 'step-to-stl'],
  },
  {
    slug: 'stp-to-stl',
    mode: 'converter',
    acceptFormats: ['.stp', '.step'],
    defaultExport: 'stl',
    title: 'STP to STL Converter Online Free — Convert .STP locally',
    description:
      'Convert .stp CAD files into 3D-printable binary .stl meshes directly in your browser. Zero uploads, millimeter precision, free.',
    h1: 'Free Online STP to STL Converter',
    subtitle:
      'Turn .stp engineering solids into watertight .stl files ready for Bambu Studio, PrusaSlicer, and Cura.',
    keywords: ['stp to stl', 'convert stp to stl online', 'stp to stl free'],
    howToSteps: [
      'Drop your .stp file into the browser converter.',
      'Verify bounding box size in mm and inspect surfaces.',
      'Click Export STL to save your binary .stl mesh.',
    ],
    technicalHighlights: [
      'Local Open CASCADE WebAssembly B-Rep tessellation.',
      'Outputs compact binary STL preserving millimeter units.',
      'NDA-safe: files never leave your computer.',
    ],
    faqs: COMMON_CAD_FAQS,
    relatedSlugs: ['stp-viewer', 'step-to-stl', 'stp-to-obj'],
  },
  {
    slug: 'stp-to-obj',
    mode: 'converter',
    acceptFormats: ['.stp', '.step'],
    defaultExport: 'obj',
    title: 'STP to OBJ Converter Online Free | ViewStep3D',
    description:
      'Convert .stp CAD assemblies into Wavefront .obj meshes locally in your browser for Blender, Maya, and Cinema 4D.',
    h1: 'Online STP to OBJ Converter',
    subtitle:
      'Transform .stp engineering models into clean .obj meshes in your browser with zero server uploads.',
    keywords: ['stp to obj', 'convert stp to obj online'],
    howToSteps: [
      'Drop your .stp file onto the canvas.',
      'Inspect mesh parts in the 3D viewport.',
      'Click Export OBJ to download.',
    ],
    technicalHighlights: [
      'Client-side OCCT tessellation.',
      'Compatible with Blender, Unity, and Unreal Engine.',
      'No account or email required.',
    ],
    faqs: COMMON_CAD_FAQS,
    relatedSlugs: ['stp-viewer', 'step-to-obj', 'stp-to-stl'],
  },
  {
    slug: 'stp-to-glb',
    mode: 'converter',
    acceptFormats: ['.stp', '.step'],
    defaultExport: 'glb',
    title: 'STP to GLB Converter Online Free — CAD to glTF | ViewStep3D',
    description:
      'Convert .stp CAD models into lightweight .glb (glTF 2.0) files for Web 3D, AR, and Shopify locally in your browser.',
    h1: 'Online STP to GLB Converter',
    subtitle:
      'Convert industrial .stp assemblies into web-ready .glb files preserving AP214/AP242 colors.',
    keywords: ['stp to glb', 'stp to gltf converter'],
    howToSteps: [
      'Load your .stp CAD file.',
      'Preview colors and part hierarchy.',
      'Export to binary .glb instantly.',
    ],
    technicalHighlights: [
      'Standard glTF 2.0 binary (.glb) output.',
      'Retains part colors from AP214/AP242 STEP.',
      '100% browser-side processing.',
    ],
    faqs: COMMON_CAD_FAQS,
    relatedSlugs: ['glb-viewer', 'step-to-glb', 'stp-to-stl'],
  },
  {
    slug: 'iges-to-stl',
    mode: 'converter',
    acceptFormats: ['.iges', '.igs'],
    defaultExport: 'stl',
    title: 'IGES to STL Converter Online Free — .IGS to .STL',
    description:
      'Convert legacy .igs and .iges CAD files into 3D-printable .stl meshes directly in your browser without uploads.',
    h1: 'Free Online IGES to STL Converter',
    subtitle:
      'Turn legacy .igs / .iges surface and solid models into binary .stl meshes for 3D printing.',
    keywords: ['iges to stl', 'igs to stl converter online'],
    howToSteps: [
      'Drop your .igs or .iges file above.',
      'Inspect tessellated surfaces and dimensions.',
      'Export binary .stl locally.',
    ],
    technicalHighlights: [
      'Open CASCADE IGES WebAssembly translator.',
      'Handles trimmed NURBS surfaces.',
      'Zero cloud uploads.',
    ],
    faqs: COMMON_CAD_FAQS,
    relatedSlugs: ['iges-viewer', 'step-to-stl', 'stl-viewer'],
  },
  {
    slug: '3mf-to-stl',
    mode: 'converter',
    acceptFormats: ['.3mf'],
    defaultExport: 'stl',
    title: '3MF to STL Converter Online Free — Convert .3MF to .STL | ViewStep3D',
    description:
      'Converting 3MF to STL in seconds? Convert .3mf 3D printing packages to universal binary .stl meshes locally in your browser—fast, private, and free.',
    h1: 'Free Online 3MF to STL Converter',
    subtitle:
      'Converting 3MF to STL for Cura, PrusaSlicer, or older CAD tools? Unpack .3mf archives into watertight binary .stl meshes directly in your browser.',
    keywords: ['3mf to stl', 'converting 3mf to stl', 'how to convert 3mf to stl', 'convert 3mf to stl online'],
    howToSteps: [
      'Drop your .3mf archive.',
      'Verify dimensions in mm.',
      'Click Export STL to download.',
    ],
    technicalHighlights: [
      'Client-side 3MF unpacking and binary STL export.',
      'Preserves multi-part assemblies.',
      'No file size queue.',
    ],
    faqs: COMMON_CAD_FAQS,
    relatedSlugs: ['3mf-viewer', 'stl-viewer', 'obj-to-stl'],
  },
  {
    slug: 'glb-to-stl',
    mode: 'converter',
    acceptFormats: ['.glb', '.gltf'],
    defaultExport: 'stl',
    title: 'GLB to STL Converter Online Free — glTF to 3D Print',
    description:
      'Convert .glb and .gltf 3D models to printable .stl meshes locally in your browser. Ideal for AI 3D outputs.',
    h1: 'Free Online GLB to STL Converter',
    subtitle:
      'Convert web .glb and .gltf models into binary .stl files ready for 3D printing.',
    keywords: ['glb to stl', 'gltf to stl converter online'],
    howToSteps: [
      'Drop a .glb or .gltf file.',
      'Check triangle count and dimensions.',
      'Download binary .stl.',
    ],
    technicalHighlights: [
      'Instant client-side GLTF parsing.',
      'Great for preparing AI-generated GLB models for slicers.',
      'Zero server uploads.',
    ],
    faqs: COMMON_CAD_FAQS,
    relatedSlugs: ['glb-viewer', 'stl-viewer', 'obj-to-stl'],
  },
  {
    slug: 'stl-to-obj',
    mode: 'converter',
    acceptFormats: ['.stl'],
    defaultExport: 'obj',
    title: 'STL to OBJ Converter Online Free | ViewStep3D',
    description:
      'Convert binary or ASCII .stl meshes to Wavefront .obj files in your browser for Blender, ZBrush, and Maya.',
    h1: 'Free Online STL to OBJ Converter',
    subtitle:
      'Convert .stl 3D print meshes into .obj format locally for editing in Blender or game engines.',
    keywords: ['stl to obj', 'convert stl to obj online'],
    howToSteps: [
      'Drop your .stl file.',
      'Preview mesh wireframe and size.',
      'Export to .obj instantly.',
    ],
    technicalHighlights: [
      'Supports both ASCII and Binary STL.',
      'Zero cloud uploads.',
      'Instant download.',
    ],
    faqs: COMMON_CAD_FAQS,
    relatedSlugs: ['stl-viewer', 'obj-to-stl', 'stl-to-glb'],
  },
  {
    slug: 'stl-to-glb',
    mode: 'converter',
    acceptFormats: ['.stl'],
    defaultExport: 'glb',
    title: 'STL to GLB Converter Online Free — Share 3D on Web',
    description:
      'Convert .stl meshes into compact .glb (glTF) files directly in your browser for web viewers and AR.',
    h1: 'Free Online STL to GLB Converter',
    subtitle:
      'Turn heavy .stl meshes into compact .glb files for web embedding and AR.',
    keywords: ['stl to glb', 'stl to gltf online'],
    howToSteps: [
      'Load your .stl file.',
      'Inspect mesh geometry.',
      'Click Export GLB.',
    ],
    technicalHighlights: [
      'Compact binary glTF 2.0 export.',
      'Client-side conversion.',
      'No registration required.',
    ],
    faqs: COMMON_CAD_FAQS,
    relatedSlugs: ['stl-viewer', 'glb-viewer', 'stl-to-obj'],
  },
  {
    slug: 'obj-viewer',
    mode: 'viewer',
    acceptFormats: ['.obj', '.stl', '.glb'],
    title: 'Free Online OBJ 3D File Viewer | ViewStep3D',
    description:
      'Open and inspect Wavefront .obj 3D models in your browser. Check dimensions, wireframe, and convert to STL or GLB.',
    h1: 'Online OBJ 3D File Viewer',
    subtitle:
      'Inspect .obj meshes with orbit controls, cross-section slicing, and instant STL/GLB export.',
    keywords: ['obj viewer', 'obj file viewer online'],
    howToSteps: [
      'Drop your .obj file.',
      'Inspect wireframe and dimensions.',
      'Export to STL or GLB if needed.',
    ],
    technicalHighlights: [
      'Runs 100% locally in WebGL.',
      'Supports cross-section slicing and PNG snapshots.',
      'Free and private.',
    ],
    faqs: COMMON_CAD_FAQS,
    relatedSlugs: ['obj-to-stl', 'stl-viewer', 'glb-viewer'],
  },
  {
    slug: 'cad-viewer',
    mode: 'viewer',
    acceptFormats: ['.step', '.stp', '.iges', '.igs', '.stl', '.obj', '.glb', '.3mf'],
    title: 'CAD Viewer Online Free — Open STEP, IGES & STL | ViewStep3D',
    description:
      'CAD viewer online free for STEP, STP, IGES, STL, OBJ, and GLB files. Measure parts and section assemblies locally.',
    h1: 'CAD Viewer Online Free',
    subtitle:
      'Universal CAD viewer online free powered by Open CASCADE WebAssembly—inspect assemblies without plugins or uploads.',
    keywords: ['cad viewer online free', 'cad viewer online', 'free cad file viewer'],
    howToSteps: [
      'Drop any STEP, IGES, or STL CAD file.',
      'Use Section plane, Part Tree, and Inspector.',
      'Convert locally to STL, OBJ, or GLB.',
    ],
    technicalHighlights: [
      'Supports both B-Rep CAD and polygon meshes.',
      'NDA-safe zero-upload architecture.',
      'Works on Windows, Mac, and Linux.',
    ],
    faqs: COMMON_CAD_FAQS,
    relatedSlugs: ['step-viewer', 'stp-viewer', 'iges-viewer'],
  },
  {
    slug: 'online-3d-viewer',
    mode: 'viewer',
    acceptFormats: ['.step', '.stp', '.iges', '.igs', '.stl', '.obj', '.glb', '.3mf'],
    title: 'Online 3D Viewer — View STEP, STL, OBJ & GLB Free | ViewStep3D',
    description:
      'Fast, private online 3D model viewer for STEP, STL, OBJ, GLB, and 3MF files. Inspect meshes and render with AI.',
    h1: 'Free Online 3D Model Viewer',
    subtitle:
      'Inspect engineering CAD assemblies and 3D print meshes in your browser with zero uploads.',
    keywords: ['online 3d viewer', '3d model viewer online', 'free 3d viewer'],
    howToSteps: [
      'Drop your 3D file or paste a remote URL.',
      'Inspect dimensions, parts, and cross-sections.',
      'Export to STL/OBJ/GLB or launch AI Studio Render.',
    ],
    technicalHighlights: [
      'Unified Three.js + Open CASCADE WebAssembly engine.',
      'Zero ads, zero registration.',
      'Built-in AI Studio Render bridge.',
    ],
    faqs: COMMON_CAD_FAQS,
    relatedSlugs: ['step-viewer', 'stl-viewer', 'glb-viewer'],
  },
  {
    slug: 'stl-repair',
    mode: 'converter',
    acceptFormats: ['.stl', '.obj', '.3mf'],
    defaultExport: 'stl',
    title: 'STL Repair Online Free — Fix & Inspect STL Meshes | ViewStep3D',
    description:
      'Free STL repair online tool. Inspect triangle topology, recompute surface normals, verify mm scale, and export clean binary STL.',
    h1: 'Free Online STL Repair & Mesh Inspector',
    subtitle:
      'Check triangle integrity, inspect wireframe topology, recompute vertex normals, and re-export clean binary .stl files in your browser.',
    keywords: ['stl repair', 'stl repair online', 'free stl repair', 'stl repair tool'],
    howToSteps: [
      'Drop your .stl file into the browser mesh inspector.',
      'Toggle Wireframe and Section view to locate inverted faces or holes.',
      'Export a freshly serialized binary .stl with normalized face winding.',
    ],
    technicalHighlights: [
      '100% browser-based STL parsing and binary re-serialization.',
      'Instant triangle count, surface area, and closed-volume diagnostics.',
      'Zero uploads or file size queues.',
    ],
    faqs: COMMON_CAD_FAQS,
    relatedSlugs: ['stl-viewer', 'obj-to-stl', 'step-to-stl'],
  },
  {
    slug: 'fbx-viewer',
    mode: 'viewer',
    acceptFormats: ['.fbx', '.glb', '.obj', '.stl'],
    title: 'FBX Viewer Online Free — Open .FBX 3D Models | ViewStep3D',
    description:
      'Free online FBX viewer. Open Autodesk .fbx 3D models in your browser without Maya or Blender, inspect meshes, and export GLB/STL.',
    h1: 'Free Online FBX 3D Viewer',
    subtitle:
      'Inspect .fbx game assets, characters, and props directly in your browser with orbit controls, wireframe mode, and instant STL/GLB export.',
    keywords: ['fbx viewer', 'fbx viewer online', 'online fbx viewer'],
    howToSteps: [
      'Drop your .fbx file onto the viewport.',
      'Inspect mesh parts in the hierarchy panel and verify triangle count.',
      'Export to .glb, .obj, or .stl directly on your device.',
    ],
    technicalHighlights: [
      'Client-side Three.js FBX parser with zero server uploads.',
      'Supports bounding box checks, cross-sections, and PNG snapshots.',
      'One-click bridge to AI Studio Render.',
    ],
    faqs: COMMON_CAD_FAQS,
    relatedSlugs: ['glb-viewer', 'obj-viewer', 'online-3d-viewer'],
  },
  {
    slug: 'igs-viewer',
    mode: 'viewer',
    acceptFormats: ['.igs', '.iges', '.step', '.stp'],
    title: 'IGS File Viewer Online Free — Open .IGS CAD Files | ViewStep3D',
    description:
      'Free online IGS viewer. Open .igs and .iges CAD models in your browser via Open CASCADE WebAssembly and convert to STL/OBJ.',
    h1: 'Free Online IGS File Viewer',
    subtitle:
      'View legacy .igs and .iges industrial CAD drawings in your browser tab and convert them locally to STL or OBJ.',
    keywords: ['igs viewer', 'online igs viewer', 'file igs viewer'],
    howToSteps: [
      'Drop your .igs CAD file into the viewer.',
      'Orbit, section, and measure dimensions in millimeters.',
      'Export to binary .stl or .obj locally.',
    ],
    technicalHighlights: [
      'Powered by Open CASCADE WebAssembly IGES kernel.',
      'Zero uploads: ideal for proprietary tooling and molds.',
      'Works on Windows, macOS, and Linux.',
    ],
    faqs: COMMON_CAD_FAQS,
    relatedSlugs: ['iges-viewer', 'step-viewer', 'iges-to-stl'],
  },
  {
    slug: 'image-to-stl',
    mode: 'converter',
    acceptFormats: ['.stl', '.obj', '.glb'],
    defaultExport: 'stl',
    title: 'Image to STL AI Converter — Photo to 3D Print File | ViewStep3D',
    description:
      'Convert 2D images and photos into 3D-printable STL files with AI. Inspect dimensions in mm and slice in Bambu Studio or Cura.',
    h1: 'Free Image to STL AI Converter',
    subtitle:
      'Turn photos, sketches, and logos into watertight .stl files for 3D printing—then verify scale right in your browser.',
    keywords: ['image to stl', 'image to 3d print', '2d image to 3d model'],
    howToSteps: [
      'Launch our Image-to-3D AI Generator to upload your photo.',
      'Preview the generated 3D model and check millimeter dimensions.',
      'Export a binary .stl file ready for 3D printing.',
    ],
    technicalHighlights: [
      'Combines neural 3D reconstruction with local Three.js inspection.',
      'Outputs standard watertight STL and GLB meshes.',
      'Includes 20 free starter credits on signup.',
    ],
    faqs: COMMON_CAD_FAQS,
    relatedSlugs: ['png-to-stl', 'stl-viewer', 'stl-repair'],
  },
  {
    slug: 'gcode-viewer',
    mode: 'viewer',
    acceptFormats: ['.gcode', '.gco', '.g', '.stl', '.3mf'],
    title: 'G-Code Viewer Online Free — Preview 3D Print Toolpaths | ViewStep3D',
    description:
      'Free online G-code viewer. Inspect 3D printer .gcode layers and toolpaths from Cura, PrusaSlicer, and Bambu Studio in your browser.',
    h1: 'Free Online G-Code 3D Viewer',
    subtitle:
      'Preview .gcode extrusion paths and travel moves right in your browser before sending files to your 3D printer—zero uploads.',
    keywords: ['gcode viewer', 'gcode viewer online', '3d print gcode preview'],
    howToSteps: [
      'Drop your .gcode or .gco file onto the viewer.',
      'Orbit, zoom, and use Section slicing to inspect layer toolpaths.',
      'Verify bounding dimensions in millimeters before printing.',
    ],
    technicalHighlights: [
      'Client-side Three.js GCodeLoader parses layers locally.',
      'Compatible with Marlin, Klipper, PrusaSlicer, Cura, and Bambu Studio.',
      'Zero server uploads.',
    ],
    faqs: COMMON_CAD_FAQS,
    relatedSlugs: ['stl-viewer', '3mf-viewer', 'stl-repair'],
  },
  {
    slug: 'stl-to-step',
    mode: 'converter',
    acceptFormats: ['.stl', '.step', '.stp'],
    defaultExport: 'glb',
    title: 'STL to STEP File Converter Guide & Online Inspector | ViewStep3D',
    description:
      'Inspect .stl meshes in mm, prepare clean topology for STEP conversion, and export GLB/OBJ/STL locally in your browser.',
    h1: 'STL to STEP & CAD Mesh Converter',
    subtitle:
      'Verify STL mesh integrity, inspect dimensions in mm, and convert meshes locally for SolidWorks, Fusion 360, and FreeCAD workflows.',
    keywords: ['stl to step', 'stl to step file converter', 'convert stl to step'],
    howToSteps: [
      'Drop your .stl file to verify mesh closure and dimensions in mm.',
      'Check triangle count and toggle Wireframe to inspect facet density.',
      'Export clean binary STL/OBJ/GLB for downstream CAD import.',
    ],
    technicalHighlights: [
      'Instant client-side mesh inspection and triangle count check.',
      'Helps prevent heavy-mesh crashes before importing into SolidWorks or Fusion 360.',
      'Zero cloud uploads.',
    ],
    faqs: COMMON_CAD_FAQS,
    relatedSlugs: ['step-to-stl', 'stl-repair', 'stl-viewer'],
  },
  {
    slug: 'ply-viewer',
    mode: 'viewer',
    acceptFormats: ['.ply', '.stl', '.obj', '.glb'],
    title: 'PLY Viewer Online Free — Open .PLY 3D Scans & Meshes | ViewStep3D',
    description:
      'Free online PLY viewer. Open Polygon File Format (.ply) 3D scans and point clouds in your browser and export STL or GLB locally.',
    h1: 'Free Online PLY 3D Viewer',
    subtitle:
      'Inspect .ply 3D scanner meshes and geometry right in your browser with orbit controls, section slicing, and instant STL export.',
    keywords: ['ply viewer', 'online ply viewer', 'open ply file'],
    howToSteps: [
      'Drop your .ply file onto the browser viewport.',
      'Check mesh dimensions in mm and toggle Wireframe mode.',
      'Export directly to .stl, .obj, or .glb locally.',
    ],
    technicalHighlights: [
      'Client-side Three.js PLYLoader.',
      'Zero uploads or file size limits.',
      'Instant conversion to 3D-printable STL.',
    ],
    faqs: COMMON_CAD_FAQS,
    relatedSlugs: ['stl-viewer', 'obj-viewer', 'online-3d-viewer'],
  },
  {
    slug: 'stl-editor',
    mode: 'converter',
    acceptFormats: ['.stl', '.obj', '.3mf'],
    defaultExport: 'stl',
    title: 'STL Editor Online Free — Inspect, Section & Export STL | ViewStep3D',
    description:
      'Free STL editor online. Inspect triangle topology, slice cross-sections, check dimensions in mm, and re-export clean binary STL.',
    h1: 'Free Online STL Editor & Inspector',
    subtitle:
      'Analyze .stl 3D print files, inspect internal cross-sections, verify dimensions in millimeters, and convert to OBJ or GLB.',
    keywords: ['stl editor online', 'free stl editor', 'edit stl online'],
    howToSteps: [
      'Drop your .stl file into the editor canvas.',
      'Use Wireframe, Section plane, and Part Inspector to verify geometry.',
      'Export clean binary STL, OBJ, or GLB.',
    ],
    technicalHighlights: [
      '100% browser-based WebGL editing & inspection.',
      'Zero uploads, NDA-safe for prototypes.',
      'Bridges directly to 3D Print Cost Calculator.',
    ],
    faqs: COMMON_CAD_FAQS,
    relatedSlugs: ['stl-repair', 'stl-viewer', 'obj-to-stl'],
  },
  {
    slug: 'text-to-stl',
    mode: 'converter',
    acceptFormats: ['.stl', '.obj', '.glb'],
    defaultExport: 'stl',
    title: 'Text to STL Converter Online — Generate 3D Models from Text | ViewStep3D',
    description:
      'Generate 3D-printable STL models from text prompts using Parametric CAD AI, or inspect and export STL meshes locally.',
    h1: 'Free Text to STL 3D Generator',
    subtitle:
      'Describe any mechanical bracket, enclosure, or custom part in plain English and export millimeter-accurate STL files.',
    keywords: ['text to stl', 'text to 3d stl', 'generate stl from text'],
    howToSteps: [
      'Launch Parametric CAD AI to describe your part in millimeters.',
      'Adjust live dimension sliders in the browser.',
      'Export standard binary .stl for your 3D printer.',
    ],
    technicalHighlights: [
      'Combines LLM parametric modeling with local Three.js STL export.',
      'Includes 20 free credits on signup.',
      'Compatible with Bambu Studio and Cura.',
    ],
    faqs: COMMON_CAD_FAQS,
    relatedSlugs: ['image-to-stl', 'stl-viewer', 'stl-repair'],
  },
  {
    slug: 'obj-to-glb',
    mode: 'converter',
    acceptFormats: ['.obj', '.stl'],
    defaultExport: 'glb',
    title: 'OBJ to GLB Converter Online Free — 3D Mesh to glTF | ViewStep3D',
    description:
      'Convert .obj 3D models to binary .glb (glTF 2.0) directly in your browser. Fast WebAssembly processing with zero server uploads.',
    h1: 'Free Online OBJ to GLB Converter',
    subtitle:
      'Transform Wavefront .obj meshes into compact web-ready .glb files for Three.js, AR/VR, and product previews.',
    keywords: ['obj to glb', 'obj to glb converter', 'convert obj to glb online'],
    howToSteps: [
      'Drop your .obj file into the browser converter.',
      'Inspect mesh geometry, wireframe, and dimensions in mm.',
      'Click Export GLB to download your binary glTF 2.0 asset.',
    ],
    technicalHighlights: [
      '100% client-side conversion with zero cloud uploads.',
      'Exports compact binary .glb ready for web and AR viewers.',
      'Supports instant dimension inspection before export.',
    ],
    faqs: COMMON_CAD_FAQS,
    relatedSlugs: ['glb-viewer', 'obj-viewer', 'step-to-glb'],
  },
  {
    slug: 'measure-step-file',
    mode: 'viewer',
    acceptFormats: ['.step', '.stp', '.iges', '.igs'],
    defaultExport: 'stl',
    title: 'Measure STEP File Online Free — CAD Dimension Tool | ViewStep3D',
    description:
      'Measure .step and .stp CAD files online in millimeters. Inspect bounding box dimensions, part structures, and cross-sections locally.',
    h1: 'Measure STEP & STP CAD Files Online',
    subtitle:
      'Check exact width, depth, height, and cross-sections of ISO 10303 STEP assemblies right in your browser without CAD software.',
    keywords: ['measure step file online', 'step file measurement tool', 'check step file dimensions'],
    howToSteps: [
      'Open your .step or .stp file in the local WebAssembly viewer.',
      'Use the Inspector panel and Section Plane to measure bounding boxes and clearances in mm.',
      'Export to STL, OBJ, or GLB if needed for prototyping.',
    ],
    technicalHighlights: [
      'Open CASCADE geometry kernel compiled to WebAssembly.',
      'Millimeter-accurate bounding box and section inspection.',
      'Zero file uploads — safe for proprietary engineering drawings.',
    ],
    faqs: COMMON_CAD_FAQS,
    relatedSlugs: ['step-viewer', 'stp-viewer', 'step-to-stl'],
  },
  {
    slug: 'view-step-without-cad',
    mode: 'viewer',
    acceptFormats: ['.step', '.stp', '.iges', '.igs'],
    defaultExport: 'stl',
    title: 'View STEP File Without CAD Software — Free Browser Viewer | ViewStep3D',
    description:
      'Open and inspect .step and .stp files without SolidWorks, AutoCAD, or Fusion 360. Runs 100% locally in Chrome, Safari, or Edge.',
    h1: 'Open STEP Files Without CAD Software',
    subtitle:
      'No SolidWorks or Fusion 360 license required. Drag and drop any .step or .stp assembly to orbit, zoom, and measure in your browser.',
    keywords: ['view step file without cad', 'open step file without solidworks', 'open stp file free'],
    howToSteps: [
      'Drag your .step or .stp file into the browser window.',
      'Rotate, pan, and inspect the 3D CAD assembly immediately.',
      'Convert to STL, OBJ, or GLB for sharing or 3D printing.',
    ],
    technicalHighlights: [
      'Works on Windows, macOS (Apple Silicon), Linux, and Chromebook.',
      'Zero installation and zero cloud uploads.',
      'Supports STEP AP203, AP214, and AP242.',
    ],
    faqs: COMMON_CAD_FAQS,
    relatedSlugs: ['step-viewer', 'mac-step-viewer', 'cad-viewer'],
  },
  {
    slug: 'view-step-file-online',
    mode: 'viewer',
    acceptFormats: ['.step', '.stp', '.iges', '.igs', '.stl', '.obj', '.glb', '.3mf'],
    defaultExport: 'stl',
    title: 'View STEP File Online Free — Open .STEP & .STP in Browser | ViewStep3D',
    description:
      'View STEP file online with zero uploads or CAD software. Open .step and .stp assemblies in Chrome, Safari, or Edge, measure in mm, and export to STL/GLB.',
    h1: 'View STEP File Online Free',
    subtitle:
      'Instantly view STEP (.step, .stp) 3D CAD models in your browser tab using Open CASCADE WebAssembly—100% private and NDA-safe.',
    keywords: ['view step file online', 'open step file online', 'free step file viewer online', 'step file viewer'],
    howToSteps: [
      'Drop your .step or .stp file onto the viewer canvas.',
      'Orbit, zoom, inspect the assembly tree, and check dimensions in millimeters.',
      'Optionally export to binary STL, OBJ, or GLB directly from your browser.',
    ],
    technicalHighlights: [
      'Zero server upload: all B-Rep tessellation happens locally in a Web Worker.',
      'Supports AP203, AP214, and AP242 STEP assemblies up to 100 MB.',
      'Instant cross-section slicing and millimeter bounding-box inspection.',
    ],
    faqs: COMMON_CAD_FAQS,
    relatedSlugs: ['step-viewer', 'view-step-without-cad', 'measure-step-file', 'step-to-stl'],
  },
  {
    slug: 'windows-step-viewer',
    mode: 'viewer',
    acceptFormats: ['.step', '.stp', '.stl', '.iges', '.igs', '.3mf'],
    defaultExport: 'stl',
    title: 'STEP & STL Viewer for Windows — Open CAD Files in Browser | ViewStep3D',
    description:
      'Free STEP and STL viewer for Windows 10 & Windows 11 with no software install. Open .step, .stp, and .stl 3D models in Edge or Chrome locally.',
    h1: 'Free STEP & STL Viewer for Windows (No Install)',
    subtitle:
      'Open .step, .stp, and .stl CAD files on Windows 10/11 directly in Chrome or Edge without installing heavy desktop CAD suites.',
    keywords: ['stl viewer for windows', 'step viewer for windows', 'step file viewer windows 11', 'open step file windows'],
    howToSteps: [
      'Open this page in Microsoft Edge, Chrome, or Firefox on Windows.',
      'Drag your .step, .stp, or .stl file onto the 3D viewport.',
      'Measure dimensions in mm, inspect meshes, or convert to STL/OBJ/GLB.',
    ],
    technicalHighlights: [
      'Zero .exe installer or administrator privileges required—ideal for locked-down enterprise PCs.',
      'Runs Open CASCADE WebAssembly locally on Windows CPU/GPU.',
      'Supports STEP, STP, STL, IGES, OBJ, GLB, and 3MF.',
    ],
    faqs: COMMON_CAD_FAQS,
    relatedSlugs: ['step-viewer', 'stl-viewer', 'mac-step-viewer', 'view-step-file-online'],
  },
  {
    slug: 'blender-step-converter',
    mode: 'converter',
    acceptFormats: ['.step', '.stp', '.iges', '.igs'],
    defaultExport: 'glb',
    title: 'STEP File for Blender — Convert .STEP to .GLB / .OBJ Free | ViewStep3D',
    description:
      'Import STEP files into Blender easily. Convert .step and .stp CAD assemblies to clean .glb or .obj meshes in your browser without paid Blender addons.',
    h1: 'Convert STEP Files for Blender (.GLB & .OBJ)',
    subtitle:
      'Blender cannot import .step or .stp files natively. Convert your CAD assembly to .glb or .obj locally in seconds and import straight into Blender.',
    keywords: ['step file blender', 'step file blender import', 'convert step to glb', 'step to obj'],
    howToSteps: [
      'Drop your .step or .stp CAD file into the converter above.',
      'Inspect the tessellated assembly and part hierarchy in the 3D viewport.',
      'Export as .glb (preserves materials & hierarchy) or .obj and import into Blender via File -> Import.',
    ],
    technicalHighlights: [
      'No paid Blender STEPper addon needed—works on Windows, macOS, and Linux.',
      'Exports clean GLB/glTF 2.0 or Wavefront OBJ meshes ready for Cycles & Eevee.',
      '100% browser-based WebAssembly conversion with zero cloud uploads.',
    ],
    faqs: COMMON_CAD_FAQS,
    relatedSlugs: ['step-to-glb', 'step-to-obj', 'step-viewer', 'glb-viewer'],
  },
  {
    slug: 'jpeg-to-stl',
    mode: 'converter',
    acceptFormats: ['.jpg', '.jpeg', '.png', '.webp'],
    defaultExport: 'stl',
    title: 'JPEG to STL Converter Online Free — Turn JPG Photos into 3D STL',
    description:
      'Convert JPEG and JPG photos into 3D printable STL models online. Create lithophanes, relief plaques, or AI 3D meshes in your browser.',
    h1: 'JPEG to STL 3D Converter',
    subtitle:
      'Turn any .jpeg or .jpg image into a watertight .stl 3D model for FDM or resin 3D printing—no CAD skills required.',
    keywords: ['jpeg to stl', 'convert jpeg to stl', 'jpg to stl converter', 'jpeg to stl free'],
    howToSteps: [
      'Upload your .jpeg or .jpg image (high contrast logos or portraits work best).',
      'Choose AI Image-to-3D generation or Lithophane relief mode to build the mesh.',
      'Preview dimensions in mm and download your binary .stl file ready for slicing.',
    ],
    technicalHighlights: [
      'Supports .jpeg, .jpg, .png, and .webp images directly in your browser.',
      'Exports watertight binary .stl compatible with Cura, PrusaSlicer, and Bambu Studio.',
      'Includes instant dimension inspection in millimeters before slicing.',
    ],
    faqs: COMMON_CAD_FAQS,
    relatedSlugs: ['png-to-stl', 'image-to-stl', 'stl-viewer', 'stl-repair'],
  },
  {
    slug: 'glb-to-obj',
    mode: 'converter',
    acceptFormats: ['.glb', '.gltf'],
    defaultExport: 'obj',
    title: 'GLB to OBJ Converter Online Free — Convert glTF to Wavefront OBJ',
    description:
      'Convert .glb and .gltf 3D models to .obj locally in your browser. Zero server uploads, fast mesh export for Blender, Maya, and 3ds Max.',
    h1: 'Free Online GLB to OBJ Converter',
    subtitle:
      'Extract clean Wavefront .obj geometry from .glb or .gltf files right in your browser without installing Blender or desktop converters.',
    keywords: ['glb to obj', 'convert glb to obj', 'gltf to obj online', 'glb to obj converter'],
    howToSteps: [
      'Drag and drop your .glb or .gltf file into the 3D viewport.',
      'Inspect the mesh, triangle count, and bounding box dimensions.',
      'Click Export OBJ to download the converted Wavefront .obj file immediately.',
    ],
    technicalHighlights: [
      '100% client-side Three.js & WebGL conversion with zero file uploads.',
      'Preserves scene geometry for seamless import into legacy CAD or DCC tools.',
      'Instant measurement in mm, cm, m, or inches before exporting.',
    ],
    faqs: COMMON_CAD_FAQS,
    relatedSlugs: ['glb-viewer', 'glb-to-stl', 'obj-to-glb', 'obj-viewer'],
  },
  {
    slug: '3mf-to-obj',
    mode: 'converter',
    acceptFormats: ['.3mf'],
    defaultExport: 'obj',
    title: '3MF to OBJ Converter Online Free — Convert 3MF to Wavefront OBJ',
    description:
      'Convert .3mf 3D printing packages to .obj meshes locally in your browser. Free, instant, and private with zero cloud uploads.',
    h1: 'Free Online 3MF to OBJ Converter',
    subtitle:
      'Unpack .3mf slicer files from Bambu Studio or PrusaSlicer and export clean .obj meshes in seconds.',
    keywords: ['3mf to obj', 'convert 3mf to obj', '3mf to obj converter', '3mf to obj online'],
    howToSteps: [
      'Drop your .3mf file into the browser viewer.',
      'Verify multi-part meshes and overall dimensions in the inspector.',
      'Click Export OBJ to download your Wavefront .obj file.',
    ],
    technicalHighlights: [
      'Parses zipped 3MF XML & mesh payloads locally in browser memory.',
      'Ideal for bringing 3D print models into Blender, ZBrush, or Maya.',
      'No registration or file size queue required.',
    ],
    faqs: COMMON_CAD_FAQS,
    relatedSlugs: ['3mf-viewer', '3mf-to-stl', 'obj-viewer', 'obj-to-stl'],
  },
  {
    slug: 'iges-to-obj',
    mode: 'converter',
    acceptFormats: ['.igs', '.iges'],
    defaultExport: 'obj',
    title: 'IGES to OBJ Converter Online Free — Convert .IGS CAD to .OBJ',
    description:
      'Convert .igs and .iges NURBS CAD files to .obj meshes directly in your browser using WebAssembly. Private, NDA-safe, and free.',
    h1: 'Free Online IGES (.IGS) to OBJ Converter',
    subtitle:
      'Tessellate .iges and .igs CAD surfaces into clean Wavefront .obj meshes locally without SolidWorks or Rhino.',
    keywords: ['iges to obj', 'igs to obj', 'convert iges to obj', 'iges to obj online'],
    howToSteps: [
      'Drop your .igs or .iges file onto the canvas.',
      'Wait 1–3 seconds while the local Open CASCADE WebAssembly kernel tessellates NURBS surfaces.',
      'Click Export OBJ to save the converted mesh to your computer.',
    ],
    technicalHighlights: [
      'Uses Open CASCADE (OCCT) WebAssembly inside an isolated Web Worker.',
      'Zero server upload: safe for proprietary mechanical and industrial designs.',
      'Supports both .igs and .iges extensions.',
    ],
    faqs: COMMON_CAD_FAQS,
    relatedSlugs: ['iges-viewer', 'igs-viewer', 'iges-to-stl', 'iges-to-glb'],
  },
  {
    slug: 'iges-to-glb',
    mode: 'converter',
    acceptFormats: ['.igs', '.iges'],
    defaultExport: 'glb',
    title: 'IGES to GLB Converter Online Free — Convert .IGS CAD to glTF',
    description:
      'Convert .igs and .iges CAD files to lightweight .glb (glTF 2.0) for web, AR, and Blender locally in your browser.',
    h1: 'Free Online IGES (.IGS) to GLB Converter',
    subtitle:
      'Turn heavy .iges/.igs engineering files into compact .glb web 3D assets locally via WebAssembly.',
    keywords: ['iges to glb', 'igs to glb', 'convert iges to gltf', 'iges to glb online'],
    howToSteps: [
      'Upload your .igs or .iges file into the local browser viewer.',
      'Inspect the tessellated 3D model and dimensions.',
      'Click Export GLB to download a ready-to-use glTF 2.0 binary file.',
    ],
    technicalHighlights: [
      'Client-side Open CASCADE tessellation with zero server uploads.',
      'Exports compact .glb ready for Three.js, Shopify 3D, AR Quick Look, and Blender.',
      'Includes bounding box & surface area inspection.',
    ],
    faqs: COMMON_CAD_FAQS,
    relatedSlugs: ['iges-viewer', 'iges-to-obj', 'step-to-glb', 'glb-viewer'],
  },
  {
    slug: '3d-visualizer',
    mode: 'viewer',
    acceptFormats: ['.step', '.stp', '.iges', '.igs', '.stl', '.obj', '.glb', '.gltf', '.3mf'],
    title: 'Online 3D Visualizer Free — Interactive CAD & Mesh Inspector | ViewStep3D',
    description:
      'Free browser-based 3D visualizer for STEP, STP, STL, OBJ, GLB, 3MF, and IGES files. Orbit, wireframe, sectioning, mm measurements, and spec sheet export.',
    h1: 'Free Online 3D Visualizer & CAD Inspector',
    subtitle:
      'Visualize 3D CAD assemblies and print meshes directly in your browser. Inspect dimensions, toggle wireframe, and export high-resolution PNG engineering spec sheets.',
    keywords: ['3d visualizer', 'online 3d visualizer', '3d model visualizer', 'cad visualizer online'],
    howToSteps: [
      'Drag and drop any .step, .stp, .stl, .obj, .glb, or .3mf file into the 3D visualizer.',
      'Use studio lighting, wireframe overlay, and assembly tree toggles to inspect geometry.',
      'Export a 1200×760 PNG Spec Sheet or convert to STL, OBJ, or GLB.',
    ],
    technicalHighlights: [
      'Supports both engineering B-Rep CAD (STEP/IGES) and polygon meshes (STL/OBJ/GLB/3MF).',
      'Built-in 1200×760 PNG Spec Sheet export with dimensions, volume, and triangle count.',
      '100% client-side WebGL + WebAssembly privacy with zero uploads.',
    ],
    faqs: COMMON_CAD_FAQS,
    relatedSlugs: ['online-3d-viewer', 'cad-viewer', 'step-viewer', 'stl-viewer'],
  },
];

export function getToolBySlug(slug: string): ToolConfig | undefined {
  return TOOLS.find((t) => t.slug === slug);
}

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
    faqs: [
      {
        q: 'What is the difference between .STEP and .STP file extensions?',
        a: 'There is no structural difference. Both .step and .stp refer to ISO 10303 CAD exchange files, and this viewer parses AP203, AP214, and AP242 schemas identically.',
      },
      {
        q: 'Why does my STEP assembly open in gray or as one merged body?',
        a: 'STEP AP203 omits face color attributes and often flattens sub-assemblies. Re-export from SolidWorks, Fusion 360, or Creo using STEP AP214 or AP242 to keep part colors and hierarchy intact.',
      },
      {
        q: 'Does this online STEP viewer upload my CAD drawings to a server?',
        a: 'No. The Open CASCADE WebAssembly kernel executes locally inside a browser Web Worker, so proprietary assemblies remain on your computer—even if you disconnect from the internet after loading the page.',
      },
      {
        q: 'Can I hide outer covers and measure individual sub-parts inside a STEP assembly?',
        a: 'Yes. Open the Assembly Tree to toggle visibility per part, drag the Section Plane slider to slice through enclosures, and check exact bounding-box dimensions in mm or inches.',
      },
    ],
    relatedSlugs: ['step-to-stl', 'step-to-obj', 'step-to-glb', 'mac-step-viewer'],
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
    faqs: [
      {
        q: 'Can this STL viewer open both Binary and ASCII .stl files?',
        a: 'Yes. The browser parser automatically detects whether your STL file is compact Binary or plain-text ASCII and renders it immediately via WebGL without uploading to a server.',
      },
      {
        q: 'Why do STL files sometimes appear 25.4x too small in 3D print slicers?',
        a: 'The STL format does not store unit metadata (millimeters vs. inches). Check the X/Y/Z bounding box in millimeters here first so you know whether a part exported in inches needs 2540% scaling in Cura or Bambu Studio.',
      },
      {
        q: 'How can I inspect wall thickness and hollow interiors inside an STL model?',
        a: 'Enable the Section Plane tool to slice through the mesh along X, Y, or Z axes, and toggle Wireframe overlay to verify triangle density on curved surfaces.',
      },
      {
        q: 'Does viewing an STL file preserve colors or textures?',
        a: 'Standard STL stores raw triangle geometry without color or UV textures. If your multi-color 3D print model uses embedded colors, open it as a .3MF or .GLB file instead.',
      },
    ],
    relatedSlugs: ['3mf-viewer', 'step-to-stl', 'obj-to-stl', 'image-to-stl'],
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
    faqs: [
      {
        q: 'What is the difference between .GLB and .glTF files?',
        a: 'A .glb file packs JSON scene metadata, binary mesh buffers, and PBR textures into a single portable binary container, whereas .gltf often references external .bin and texture images.',
      },
      {
        q: 'Can I inspect polygon count and mesh hierarchy for Three.js or Shopify 3D?',
        a: 'Yes. The Inspector reports total triangle count, bounding-box dimensions, and individual scene nodes so you can QA asset budgets before publishing to web or AR Quick Look.',
      },
      {
        q: 'Why does my GLB model look rotated or scaled differently from CAD?',
        a: 'glTF 2.0 defines Y-up coordinates in meters, while CAD tools usually export Z-up in millimeters. Check the dimension readout here to verify orientation and scale before embedding.',
      },
      {
        q: 'Can I convert a .GLB asset to 3D-printable STL directly in this viewer?',
        a: 'Yes. Once your .glb loads in the viewport, click Export STL to serialize the mesh into a binary .stl file locally without uploading your asset.',
      },
    ],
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
    faqs: [
      {
        q: 'Why are MakerWorld and Bambu Studio models distributed as .3MF instead of .STL?',
        a: '3MF (3D Manufacturing Format) is a compressed XML zip package that stores exact millimeter units, multi-part plates, and material groups—avoiding the scale guesswork and huge file sizes of STL.',
      },
      {
        q: 'Can I inspect a .3MF file without installing Bambu Studio or PrusaSlicer?',
        a: 'Yes. Drag your .3mf archive directly into this browser page to preview every object in the package, check bounding dimensions, and slice cross-sections locally.',
      },
      {
        q: 'Are slicer print profiles inside a .3MF file uploaded anywhere?',
        a: 'No. The 3MF archive is unpacked entirely in browser memory on your device, keeping private print setups and custom parts offline.',
      },
      {
        q: 'Can I extract a standard .STL mesh from a .3MF file?',
        a: 'Yes. Click Export STL after loading your .3mf to save a universal binary STL compatible with legacy slicers, CNC CAM tools, and mesh editors.',
      },
    ],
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
    faqs: [
      {
        q: 'What is the difference between .IGS and .IGES files?',
        a: 'There is no format difference—.igs is simply the 3-character extension for IGES (Initial Graphics Exchange Specification). Both open natively in this browser viewer via Open CASCADE WebAssembly.',
      },
      {
        q: 'Why does an IGES model sometimes have open surfaces instead of a closed solid?',
        a: 'Unlike STEP (ISO 10303), legacy IGES exports primarily store trimmed NURBS surfaces rather than full B-Rep topology. Inspect gaps in Wireframe mode or export to STL/OBJ for mesh workflows.',
      },
      {
        q: 'Can I convert an .igs / .iges CAD file to STL for 3D printing here?',
        a: 'Yes. Drop your .igs or .iges file into the viewport, verify dimensions in millimeters, and click Export STL to generate a local binary STL mesh without uploading to any server.',
      },
      {
        q: 'Are proprietary tooling and mold IGES files uploaded to the cloud?',
        a: 'Never. All IGES parsing and tessellation run locally in an isolated WebAssembly worker inside your browser tab.',
      },
    ],
    relatedSlugs: ['step-viewer', 'iges-to-stl', 'step-to-stl'],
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
    faqs: [
      {
        q: 'Does converting STEP to STL keep exact millimeter dimensions for 3D printing?',
        a: 'Yes. Open CASCADE reads the native ISO 10303 units in your .step or .stp file and outputs a millimeter-scaled binary STL ready for Bambu Studio, PrusaSlicer, OrcaSlicer, or Cura.',
      },
      {
        q: 'Can I convert multi-part STEP assemblies into a single printable STL?',
        a: 'Yes. All visible solids in the assembly are tessellated into one clean binary STL mesh. You can also hide fasteners or covers in the Assembly Tree before exporting.',
      },
      {
        q: 'Why should I keep the original .STEP file after converting to .STL?',
        a: 'STEP stores exact mathematical NURBS curves and parametric solids, whereas STL approximates surfaces with flat triangles. Always retain the .step source for CNC machining or future CAD edits.',
      },
      {
        q: 'Is there a file-size queue or server upload during STEP-to-STL conversion?',
        a: 'No. Tessellation runs locally inside a WebAssembly worker in your browser tab, so conversion finishes in seconds with zero cloud upload.',
      },
    ],
    relatedSlugs: ['step-viewer', 'step-to-obj', 'step-to-glb', 'stl-viewer'],
  },
  {
    slug: 'step-to-obj',
    mode: 'converter',
    acceptFormats: ['.step', '.stp'],
    defaultExport: 'obj',
    title: 'STEP / STP to OBJ Converter Online Free — CAD to Wavefront OBJ',
    description:
      'Convert .step and .stp CAD assemblies into Wavefront .obj meshes locally in your browser. Ideal for Blender, Maya, Cinema 4D, and KeyShot.',
    h1: 'Online STEP & STP to OBJ Converter',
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
    faqs: [
      {
        q: 'When should I convert STEP to OBJ instead of STL?',
        a: 'Use OBJ when importing CAD geometry into DCC suites like Blender, Cinema 4D, Maya, or KeyShot. Unlike STL, Wavefront OBJ supports named object groups and vertex normals for smoother shading.',
      },
      {
        q: 'Does STEP to OBJ preserve separate parts in a CAD assembly?',
        a: 'Yes. Each tessellated solid from your STEP AP214/AP242 assembly is exported as a distinct mesh group so you can assign different materials in Blender or KeyShot.',
      },
      {
        q: 'Why are units sometimes 1000x off when importing OBJ into Blender or Unreal?',
        a: 'MCAD STEP files use millimeters while Blender and Unreal often expect meters or centimeters. Scale the imported OBJ by 0.001 (meters) or 0.1 (cm) on import.',
      },
      {
        q: 'Are confidential STEP models uploaded to a remote converter server?',
        a: 'Never. Open CASCADE WebAssembly tessellates your .step / .stp file entirely in local browser memory and writes the .obj straight to your Downloads folder.',
      },
    ],
    relatedSlugs: ['step-to-glb', 'step-to-stl', 'step-viewer'],
  },
  {
    slug: 'step-to-glb',
    mode: 'converter',
    acceptFormats: ['.step', '.stp'],
    defaultExport: 'glb',
    title: 'STEP / STP to GLB Converter Online Free — CAD to Web 3D (glTF)',
    description:
      'Convert .step and .stp CAD files to compact .glb (binary glTF) for web AR, Three.js, Shopify 3D, and presentations. Runs locally in browser.',
    h1: 'Online STEP & STP to GLB (glTF) Converter',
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
    faqs: [
      {
        q: 'Why is GLB better than OBJ or STL for web 3D and Shopify product viewers?',
        a: 'GLB (binary glTF 2.0) bundles mesh geometry, scene hierarchy, and PBR colors into one compact GPU-ready binary file that loads natively in Three.js, model-viewer, and Shopify 3D.',
      },
      {
        q: 'Does converting STEP to GLB keep AP214 and AP242 part colors?',
        a: 'Yes. Face and part color metadata from STEP AP214/AP242 exports is mapped to glTF PBR materials during local WebAssembly tessellation.',
      },
      {
        q: 'Can I import the exported .GLB file directly into Blender, Unity, or PowerPoint?',
        a: 'Yes. Standard glTF 2.0 binary (.glb) imports natively into Blender 4.x, Unity, Unreal Engine, and Microsoft PowerPoint 3D slides without extra plugins.',
      },
      {
        q: 'Is my STEP assembly uploaded to convert it to GLB?',
        a: 'No. Both B-Rep tessellation and binary GLB serialization happen locally inside your browser tab.',
      },
    ],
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
    faqs: [
      {
        q: 'Does converting OBJ to STL triangulate quads and n-gons automatically?',
        a: 'Yes. Wavefront .obj models from Blender or Maya often contain quad or n-gon faces; our exporter automatically triangulates every face into a standard binary STL mesh.',
      },
      {
        q: 'Will textures or .MTL materials carry over from OBJ into STL?',
        a: 'No. The STL format stores pure 3D geometry only. If you need to keep PBR materials or color maps, convert your OBJ to GLB instead.',
      },
      {
        q: 'Why does an OBJ converted to STL sometimes look tiny in Cura or PrusaSlicer?',
        a: 'OBJ files lack embedded unit headers—a 10 cm part exported in meters reads as 0.1 mm in a slicer. Check the bounding box in mm here before slicing.',
      },
      {
        q: 'Are large ZBrush or Blender .OBJ files uploaded to a server?',
        a: 'No. Parsing and binary STL serialization run 100% locally in your browser with no email gate or upload queue.',
      },
    ],
    relatedSlugs: ['stl-viewer', 'step-to-stl', 'image-to-stl'],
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
    faqs: [
      {
        q: 'Why can’t macOS Preview or Finder Quick Look open .STEP files?',
        a: 'macOS Quick Look supports USDZ and basic OBJ meshes, but does not include an ISO 10303 B-Rep geometry kernel. ViewStep3D runs Open CASCADE in WebAssembly inside Safari or Chrome so you can open .step and .stp files on Mac without installing Parallels or Windows.',
      },
      {
        q: 'Does it work natively on M1, M2, M3, and M4 Apple Silicon Macs?',
        a: 'Yes. The WebAssembly CAD engine executes natively on Apple Silicon in an isolated Web Worker and uses Metal-backed WebGL for smooth orbiting even on multi-part assemblies.',
      },
      {
        q: 'Can I open a STEP email attachment on an iPad or iPhone?',
        a: 'Yes. Save the .step or .stp attachment to Apple Files, open this page in Safari, and select the file to inspect dimensions or export STL/GLB directly on iOS/iPadOS.',
      },
      {
        q: 'Are my proprietary CAD files uploaded to any server?',
        a: 'Never. All parsing happens locally inside your Mac browser tab, making it safe for NDA-protected mechanical drawings.',
      },
    ],
    relatedSlugs: ['step-viewer', 'windows-step-viewer', 'step-to-stl'],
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
    faqs: [
      {
        q: 'Can I convert both .IGS and .IGES files to 3D-printable STL here?',
        a: 'Yes. Both .igs and .iges extensions use the same Initial Graphics Exchange Specification; Open CASCADE WebAssembly tessellates both into binary STL locally.',
      },
      {
        q: 'Why can an IGES-to-STL conversion show gaps or open shells in a slicer?',
        a: 'Legacy IGES files often store disconnected NURBS surface patches rather than stitched B-Rep solids. Inspect the tessellated mesh in Wireframe mode before slicing.',
      },
      {
        q: 'Should I export STEP instead of IGES when converting CAD models for 3D printing?',
        a: 'If you have access to the original CAD software, exporting STEP AP214/AP242 yields cleaner watertight solids than IGES; otherwise this converter handles legacy IGES tooling directly.',
      },
      {
        q: 'Are proprietary mold or CAM IGES files uploaded to a remote server?',
        a: 'Never. All IGES tessellation and binary STL export happen inside your local browser tab.',
      },
    ],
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
    faqs: [
      {
        q: 'Why convert a MakerWorld or Bambu Studio .3MF file to .STL?',
        a: 'Older slicers, resin tools (Chitubox/Lychee), CNC CAM packages, and CAD mesh importers often reject Bambu-flavored .3mf project files. Converting to binary STL produces a universal mesh that opens everywhere.',
      },
      {
        q: 'Does converting 3MF to STL keep the original millimeter scale?',
        a: 'Yes. 3MF stores explicit unit definitions inside its XML model header, and our converter preserves those millimeter dimensions in the exported binary STL.',
      },
      {
        q: 'What happens to multi-color painting or slicer settings inside the .3MF?',
        a: 'STL only stores triangle geometry, so Bambu/Prusa filament profiles and painted color zones are stripped—leaving clean geometry ready for your own slicer settings.',
      },
      {
        q: 'Does 3MF to STL conversion work offline or without uploading files?',
        a: 'Yes. The .3mf zip package is parsed directly inside browser memory with zero server uploads.',
      },
    ],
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
    faqs: [
      {
        q: 'Can I convert AI-generated GLB models (Tripo, Meshy, Rodin) to STL for 3D printing?',
        a: 'Yes. Most AI 3D generators export .glb files by default; drop them here to inspect triangle density and export a slicer-ready binary .stl immediately.',
      },
      {
        q: 'Why does a GLB model converted to STL look very small in my slicer?',
        a: 'glTF/GLB assets are typically normalized to ~1–2 meters or unit space, which slicers read as 1–2 millimeters. Resize to your target print height in mm inside Bambu Studio, PrusaSlicer, or Cura.',
      },
      {
        q: 'Are PBR textures and colors from the GLB kept in the STL?',
        a: 'No. Standard STL holds geometry only (single-material mesh). Check Wireframe mode to verify sculpted details are in the mesh geometry rather than normal maps.',
      },
      {
        q: 'Does converting GLB to STL require an account or server upload?',
        a: 'No. Conversion executes 100% locally in WebGL/JavaScript inside your browser tab.',
      },
    ],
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
    faqs: [
      {
        q: 'Why convert an STL mesh into Wavefront OBJ format?',
        a: 'OBJ is widely preferred in Blender, ZBrush, Maya, and Cinema 4D when you need clean vertex indexing, custom UV unwrapping, or material slot assignment.',
      },
      {
        q: 'Does STL to OBJ work with both Binary and ASCII STL inputs?',
        a: 'Yes. The local browser parser handles both binary and ASCII .stl files and writes a clean standards-compliant .obj mesh.',
      },
      {
        q: 'Will converting STL to OBJ automatically turn triangles into quads?',
        a: 'No. Format conversion preserves the exact triangle topology so zero detail is lost; if you need quad retopology for sculpting, run Tris to Quads (Alt+J) inside Blender after import.',
      },
      {
        q: 'Is my STL file uploaded to convert it to OBJ?',
        a: 'Never. All parsing and OBJ generation happen client-side on your machine.',
      },
    ],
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
    faqs: [
      {
        q: 'Why convert STL to GLB for websites, Shopify, or AR previews?',
        a: 'Raw STL files are bulky and lack web material metadata. Converting to binary glTF 2.0 (.glb) produces a compact, GPU-ready file that embeds directly in Three.js, <model-viewer>, and Shopify 3D.',
      },
      {
        q: 'Can I open the exported .GLB file in PowerPoint or AR viewers?',
        a: 'Yes. Binary .glb files insert directly into Microsoft PowerPoint 3D slides, Android Scene Viewer AR, and modern web 3D frameworks.',
      },
      {
        q: 'Does STL to GLB change my mesh dimensions?',
        a: 'The geometry coordinates are preserved verbatim. Because glTF uses meters by convention while STL typically uses millimeters, check bounding dimensions before placing in AR scenes.',
      },
      {
        q: 'Are my 3D print STL models uploaded during GLB conversion?',
        a: 'No. Everything converts locally in your browser without sending files to any remote server.',
      },
    ],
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
    faqs: [
      {
        q: 'Can I view Wavefront .OBJ models without installing Blender or Maya?',
        a: 'Yes. Drop any .obj file straight into this browser viewer to orbit, inspect wireframe topology, slice cross-sections, and check bounding-box dimensions locally.',
      },
      {
        q: 'Why does my .OBJ file appear untextured or single-color?',
        a: 'Wavefront .obj stores geometry while materials and image textures live in external .mtl and .png/.jpg files that browsers cannot read automatically from disk. For self-contained textured viewing, use .GLB.',
      },
      {
        q: 'Can I export an opened .OBJ model to STL for 3D printing or GLB for web?',
        a: 'Yes. Use the right-hand export panel to convert your loaded .obj directly into binary .stl or .glb locally.',
      },
      {
        q: 'Does this OBJ viewer upload my 3D assets to the cloud?',
        a: 'No. Three.js parses and renders your .obj file exclusively inside your local browser tab.',
      },
    ],
    relatedSlugs: ['obj-to-stl', 'stl-viewer', 'glb-viewer'],
  },
  {
    slug: 'cad-viewer',
    mode: 'viewer',
    acceptFormats: ['.step', '.stp', '.iges', '.igs', '.stl', '.obj', '.glb', '.3mf'],
    title: 'Free Online 3D & CAD Viewer — Open STEP, STL, OBJ & GLB | ViewStep3D',
    description:
      'Free online 3D model and CAD viewer for STEP, STP, IGES, STL, OBJ, 3MF, and GLB files. Measure parts and section assemblies locally.',
    h1: 'Free Online 3D & CAD Viewer',
    subtitle:
      'Universal browser 3D & CAD viewer powered by Open CASCADE WebAssembly and Three.js—inspect assemblies and meshes without plugins or uploads.',
    keywords: ['cad viewer online free', 'online 3d viewer', 'cad viewer online', '3d model viewer online', 'free cad file viewer'],
    howToSteps: [
      'Drop any STEP, IGES, STL, OBJ, 3MF, or GLB 3D file.',
      'Use Section plane, Part Tree, and Inspector to measure dimensions in mm.',
      'Convert locally to STL, OBJ, or GLB or launch AI Studio Render.',
    ],
    technicalHighlights: [
      'Supports both B-Rep CAD solids and polygon meshes in one unified viewer.',
      'NDA-safe zero-upload WebAssembly architecture.',
      'Works on Windows, Mac, Linux, and mobile browsers with zero registration.',
    ],
    faqs: [
      {
        q: 'Which CAD and 3D mesh file formats does this universal viewer open?',
        a: 'It opens engineering B-Rep formats (.step, .stp, .iges, .igs) via Open CASCADE WebAssembly alongside polygon formats (.stl, .obj, .3mf, .glb, .gltf, .fbx, .ply, .gcode) via Three.js.',
      },
      {
        q: 'Can it open native SolidWorks (.SLDPRT) or AutoCAD (.DWG) files directly?',
        a: 'Proprietary binary formats like .sldprt, .ipt, and .dwg require desktop CAD software to export as neutral ISO STEP (.step/.stp) or IGES (.igs), which then open natively here.',
      },
      {
        q: 'What inspection tools are included for reviewing engineering parts?',
        a: 'You can inspect X/Y/Z bounding dimensions in mm/cm/m/inches, count triangles, estimate closed volume, toggle wireframe, slice cross-sections, and hide individual assembly parts.',
      },
      {
        q: 'Is this online CAD viewer safe for NDA manufacturing drawings?',
        a: 'Yes. Zero files are uploaded to any server—parsing, tessellation, and WebGL rendering happen 100% locally on your device.',
      },
    ],
    relatedSlugs: ['step-viewer', 'stl-viewer', 'glb-viewer', 'iges-viewer'],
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
    faqs: [
      {
        q: 'What STL issues can this browser mesh inspector diagnose and clean up?',
        a: 'It parses corrupted or bloated ASCII STL files, recomputes vertex normals, lets you visually spot missing faces or internal voids using Wireframe + Section slicing, and re-exports a clean binary STL.',
      },
      {
        q: 'What causes non-manifold edge warnings in Cura, PrusaSlicer, or Bambu Studio?',
        a: 'Non-manifold warnings occur when edges connect more than two triangles, shells self-intersect, or holes leave the mesh open—common in game rips or unmerged Blender modifiers.',
      },
      {
        q: 'How can I verify my STL is scaled correctly before sending it to a 3D printer?',
        a: 'Check the Inspector bounding-box readout in millimeters and estimated volume in cm³; unexpected values immediately flag inch/meter export mismatches.',
      },
      {
        q: 'Are my prototype STL files uploaded to a third-party repair server?',
        a: 'No. Inspection and binary STL re-export run completely inside your browser tab.',
      },
    ],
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
    faqs: [
      {
        q: 'Can I open Autodesk .FBX files in a browser without Maya, 3ds Max, or Unity?',
        a: 'Yes. Drop binary or ASCII .fbx game assets, props, or architectural models onto the canvas to inspect geometry, hierarchy, and polygon counts locally.',
      },
      {
        q: 'Can I convert an .FBX asset into .GLB or .STL right in this viewer?',
        a: 'Yes. Once your .fbx model loads, click Export GLB for web/Three.js use or Export STL to prepare the mesh for 3D printing.',
      },
      {
        q: 'Why might external textures not show up on some .FBX files?',
        a: 'FBX files that link textures via local disk paths cannot load external image files inside a browser sandbox. Re-export with Embed Media enabled in Maya/Blender or convert to GLB.',
      },
      {
        q: 'Are commercial game studio FBX assets uploaded to any server?',
        a: 'No. Three.js parses and renders your .fbx entirely inside local browser memory.',
      },
    ],
    relatedSlugs: ['glb-viewer', 'obj-viewer', 'cad-viewer'],
  },
  {
    slug: 'image-to-stl',
    mode: 'converter',
    acceptFormats: ['.stl', '.obj', '.glb'],
    defaultExport: 'stl',
    title: 'Image, PNG & JPG to STL AI Converter — Photo to 3D Print | ViewStep3D',
    description:
      'Convert 2D PNG, JPG images, logos, and photos into 3D-printable STL files with AI. Inspect dimensions in mm and slice in Bambu Studio or Cura.',
    h1: 'Free Image, PNG & JPG to STL AI Converter',
    subtitle:
      'Turn PNG/JPG photos, sketches, and logos into watertight .stl files for 3D printing—then verify millimeter scale right in your browser.',
    keywords: ['image to stl', 'png to stl', 'jpg to stl', 'image to 3d print', 'photo to 3d print'],
    howToSteps: [
      'Launch our Image-to-3D AI Generator to upload your PNG or JPG photo.',
      'Preview the generated 3D model and check millimeter dimensions.',
      'Export a binary .stl file ready for 3D printing.',
    ],
    technicalHighlights: [
      'Combines neural 3D reconstruction with local Three.js inspection.',
      'Outputs standard watertight STL and GLB meshes.',
      'Includes 20 free starter credits on signup.',
    ],
    faqs: [
      {
        q: 'What kinds of PNG or JPG images produce the best 3D-printable STL?',
        a: 'Single-subject photos with clean contrast, even lighting, and an uncluttered background reconstruct most accurately into watertight 3D figurines and props.',
      },
      {
        q: 'When should I use SVG-to-STL or Lithophane Maker instead of AI Image-to-STL?',
        a: 'Use our free local SVG-to-STL tool for crisp flat logos/keychains, Lithophane Maker for backlit photo plaques, and AI Image-to-3D for full 360-degree sculpted objects.',
      },
      {
        q: 'Do I need to resize the AI-generated STL before printing?',
        a: 'Yes. Neural 3D outputs are normalized to unit scale—check the millimeter bounding box here or set your desired height (e.g., 80 mm) in Bambu Studio, PrusaSlicer, or Cura.',
      },
      {
        q: 'Is local STL preview and conversion free after generating my model?',
        a: 'Yes. Local viewing, measurement, and STL/OBJ/GLB export are 100% free forever; only cloud GPU AI reconstruction uses credits (20 free starter credits included on signup).',
      },
    ],
    relatedSlugs: ['stl-viewer', 'stl-repair', 'text-to-stl'],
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
    faqs: [
      {
        q: 'Which 3D printer slicers and firmwares are compatible with this G-code viewer?',
        a: 'It previews standard .gcode, .gco, and .g extrusion paths exported by Bambu Studio, OrcaSlicer, PrusaSlicer, and UltiMaker Cura for Marlin, Klipper, and RepRap printers.',
      },
      {
        q: 'What should I check in a G-code preview before starting a long print?',
        a: 'Orbit under the first layer to confirm overhangs have supports, verify X/Y/Z print envelope fits your build plate, and check for stray travel moves or floating layers.',
      },
      {
        q: 'Can a .GCODE file be converted back into a solid CAD STEP file?',
        a: 'No. G-code only stores nozzle motion commands and extrusion rates, not surface topology. Keep your original STL, 3MF, or STEP source whenever you need to edit the model.',
      },
      {
        q: 'Are large multi-hour .gcode files uploaded to a remote server?',
        a: 'No. The browser parses your .gcode toolpaths locally so custom printer start/end macros stay private.',
      },
    ],
    relatedSlugs: ['stl-viewer', '3mf-viewer', 'stl-repair'],
  },
  {
    slug: 'stl-to-step',
    mode: 'viewer',
    acceptFormats: ['.stl', '.step', '.stp'],
    defaultExport: 'obj',
    title: 'STL to STEP Guide & Mesh Prep Inspector Online | ViewStep3D',
    description:
      'Inspect .stl mesh triangle count and manifold scale in mm before converting STL to solid STEP (.stp) in FreeCAD or Fusion 360.',
    h1: 'STL to STEP Mesh Inspector & Conversion Prep',
    subtitle:
      'Triangle meshes cannot become parametric B-Rep STEP solids in one click without facet simplification. Inspect mesh density in mm locally and prepare clean geometry for FreeCAD or Fusion 360.',
    keywords: ['stl to step', 'stl to step guide', 'prepare stl for step conversion'],
    howToSteps: [
      'Drop your .stl file above to check triangle count and bounding-box dimensions in millimeters.',
      'Toggle Wireframe to confirm whether the mesh is clean enough (< 20,000 triangles) for B-Rep sewing.',
      'Export a verified binary STL/OBJ for FreeCAD (Create shape from mesh -> Convert to solid) or Fusion 360 Convert Mesh, then save as .STEP.',
    ],
    technicalHighlights: [
      'Honest engineering workflow: prevents solid-kernel crashes from ultra-dense STL meshes.',
      '100% local WebAssembly inspection with zero server uploads.',
      'Also supports opening your final .step / .stp file to verify dimensions and part hierarchy.',
    ],
    faqs: [
      {
        q: 'Can a browser tool convert an STL mesh directly into a smooth NURBS STEP file?',
        a: 'Purely automated STL-to-STEP conversion produces heavy faceted solids with thousands of triangular B-Rep faces. For true parametric cylinders and fillets, inspect and verify the mesh here first, then run Convert Mesh (Prismatic) in Fusion 360 or Shape from Mesh in FreeCAD.',
      },
      {
        q: 'How many triangles is too dense for FreeCAD or SolidWorks STL-to-STEP conversion?',
        a: 'Solid kernels slow down or crash above ~15,000–25,000 triangles. Use our Inspector readout to check your triangle count before attempting B-Rep sewing.',
      },
      {
        q: 'What is the fastest free workflow to turn a simple STL bracket into STEP?',
        a: 'Verify scale and manifoldness here, decimate dense curved faces in Blender or MeshLab if needed, import into FreeCAD (Part workbench -> Create shape from mesh -> Convert to solid), and export ISO STEP AP214.',
      },
      {
        q: 'Can I verify the final converted .STEP file in this same page?',
        a: 'Yes. Drop the exported .step or .stp solid back into the canvas above to confirm dimensions in mm and ensure the solid is watertight.',
      },
    ],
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
    faqs: [
      {
        q: 'What is a .PLY file and where is it commonly used?',
        a: 'PLY (Polygon File Format / Stanford Triangle Format) is widely output by 3D scanners (Revopoint, EinScan, LiDAR apps), photogrammetry pipelines, and MeshLab for storing high-density scanned meshes.',
      },
      {
        q: 'Can I convert a scanned .PLY mesh to .STL for 3D printing?',
        a: 'Yes. If your .ply contains polygon faces (not just raw unmeshed point clouds), load it here to check scale in mm and export a binary .stl directly.',
      },
      {
        q: 'Does this viewer support both ASCII and binary .PLY files?',
        a: 'Yes. The client-side PLYLoader reads both binary and ASCII Polygon File Format meshes directly in WebGL.',
      },
      {
        q: 'Are sensitive medical, dental, or reverse-engineering 3D scans uploaded?',
        a: 'Never. All .ply parsing and STL/GLB export run strictly inside local browser memory.',
      },
    ],
    relatedSlugs: ['stl-viewer', 'obj-viewer', 'cad-viewer'],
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
    faqs: [
      {
        q: 'What editing and QA operations can I perform on an STL file in the browser?',
        a: 'You can inspect triangle topology in wireframe, cut live X/Y/Z cross-sections to check internal wall clearances, verify bounding dimensions in mm/inches, normalize normals, and re-export clean binary STL, OBJ, or GLB.',
      },
      {
        q: 'Why re-export an ASCII STL as a Binary STL before slicing?',
        a: 'Binary STL files are typically 4x–6x smaller than ASCII STL and load significantly faster in Bambu Studio, Cura, and web viewers with identical geometric precision.',
      },
      {
        q: 'How do I estimate filament weight and print cost for my inspected STL?',
        a: 'Note the estimated closed volume (cm³) in the Inspector panel, then plug it into our free 3D Print Cost Calculator to compute PLA/PETG/ABS material weight and print cost.',
      },
      {
        q: 'Do I need to create an account to inspect or export STL files?',
        a: 'No. Local STL inspection, sectioning, and export are 100% free with no login and zero file uploads.',
      },
    ],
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
    faqs: [
      {
        q: 'How does Text-to-STL differ from general artistic AI 3D generators?',
        a: 'Artistic AI meshes approximate shapes visually without exact tolerances. Our Parametric CAD AI generates real millimeter-driven mechanical brackets, flanges, and enclosures with editable sliders before exporting binary STL.',
      },
      {
        q: 'Can I tweak hole diameters and wall thickness after generating from text?',
        a: 'Yes. Every generated parametric part exposes live millimeter sliders in the browser so you can adjust bolt spacing, length, or wall thickness and re-export STL instantly.',
      },
      {
        q: 'Are generated STL files watertight and ready for FDM or resin slicers?',
        a: 'Yes. Geometry is built programmatically in Three.js with clean closed primitives and exported as standard millimeter-scaled binary STL.',
      },
      {
        q: 'How much does it cost to generate a model from a text prompt?',
        a: 'New accounts receive 20 free starter credits to test Parametric CAD AI, and inspecting or re-exporting any local STL mesh is always free.',
      },
    ],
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
    faqs: [
      {
        q: 'Why convert Wavefront .OBJ to .GLB for web and mobile apps?',
        a: 'Plain-text .obj files are slow to parse on mobile browsers and huge over HTTP. Binary glTF 2.0 (.glb) compresses geometry buffers for instant GPU upload in Three.js, Babylon.js, and Shopify 3D.',
      },
      {
        q: 'Does OBJ to GLB preserve object groups and smooth normals?',
        a: 'Yes. Named mesh nodes and surface normals from your .obj file are carried into the glTF 2.0 scene graph during local export.',
      },
      {
        q: 'Can I check triangle count before converting OBJ to GLB for AR?',
        a: 'Yes. The Inspector displays total triangle count and bounding-box dimensions so you can verify your mesh stays within web/AR performance budgets (typically under 100k triangles).',
      },
      {
        q: 'Are my 3D product .OBJ files uploaded to a conversion server?',
        a: 'No. Conversion runs completely inside your browser tab with zero server transmission.',
      },
    ],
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
    faqs: [
      {
        q: 'How accurate are STEP file bounding-box and volume measurements in the browser?',
        a: 'Open CASCADE WebAssembly reads the native ISO 10303 unit metadata (millimeters, centimeters, or inches) directly from your .step or .stp file and calculates exact X/Y/Z bounding dimensions, surface area, and mesh volume locally.',
      },
      {
        q: 'Can I inspect internal clearances and wall thickness inside an assembly?',
        a: 'Yes. Enable the interactive Section Plane to slice along X, Y, or Z axes, and toggle individual sub-parts in the Assembly Tree to check hidden ribs, bosses, and clearances.',
      },
      {
        q: 'Can I switch measurement units between millimeters and inches?',
        a: 'Yes. The engineering inspector lets you switch display units between mm, cm, m, and inches without modifying the underlying CAD geometry.',
      },
      {
        q: 'Are my proprietary CAD files uploaded to measure them?',
        a: 'Never. All parsing and dimensional calculations execute 100% client-side in an isolated browser Web Worker.',
      },
    ],
    relatedSlugs: ['step-viewer', 'view-step-file-online', 'step-to-stl'],
  },
  {
    slug: 'view-step-file-online',
    mode: 'viewer',
    acceptFormats: ['.step', '.stp', '.iges', '.igs', '.stl', '.obj', '.glb', '.3mf'],
    defaultExport: 'stl',
    title: 'View STEP File Online Free Without CAD Software (.STEP & .STP) | ViewStep3D',
    description:
      'View and open .step and .stp files online without SolidWorks, AutoCAD, or Fusion 360. Runs 100% locally in Chrome, Safari, or Edge with mm measurement and STL/GLB export.',
    h1: 'View STEP File Online Free (Without CAD Software)',
    subtitle:
      'No SolidWorks or Fusion 360 license required. Open and measure ISO 10303 (.step, .stp) 3D CAD assemblies right in your browser tab—100% private and NDA-safe.',
    keywords: ['view step file online', 'view step file without cad', 'open step file online', 'open step file without solidworks', 'free step file viewer online'],
    howToSteps: [
      'Drop your .step or .stp file onto the viewer canvas.',
      'Orbit, zoom, inspect the assembly tree, and check dimensions in millimeters.',
      'Optionally export to binary STL, OBJ, or GLB directly from your browser.',
    ],
    technicalHighlights: [
      'Zero server upload: all B-Rep tessellation happens locally in a Web Worker.',
      'Supports AP203, AP214, and AP242 STEP assemblies up to 100 MB on Windows, Mac, and Chromebook.',
      'Instant cross-section slicing and millimeter bounding-box inspection.',
    ],
    faqs: [
      {
        q: 'Can I open a SolidWorks or Fusion 360 STEP file without paying for a CAD license?',
        a: 'Yes. Procurement teams, CNC buyers, and clients can drop any .step or .stp export directly into the browser to inspect assemblies, hide covers, and verify dimensions with zero CAD software installed.',
      },
      {
        q: 'How is an online STEP viewer safe for confidential NDA drawings?',
        a: 'Unlike cloud viewers that upload your STEP file to remote AWS/Azure servers for conversion, ViewStep3D runs the Open CASCADE kernel locally inside your browser tab via WebAssembly. You can even disconnect Wi-Fi after the page loads and it still works.',
      },
      {
        q: 'What is the maximum STEP file size supported online?',
        a: 'You can inspect .step and .stp assemblies up to 100 MB locally. Large assemblies tessellate in a background Web Worker so the browser tab stays responsive.',
      },
      {
        q: 'Can I slice cross-sections and convert the STEP file to STL or GLB?',
        a: 'Yes. Toggle the Section Plane control to inspect internal geometry, and click STL, OBJ, or GLB in the export panel to download the converted mesh immediately without re-uploading.',
      },
    ],
    relatedSlugs: ['step-viewer', 'measure-step-file', 'mac-step-viewer', 'step-to-stl'],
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
    faqs: [
      {
        q: 'Can Windows 11 3D Viewer open .STEP or .STP files natively?',
        a: 'No. Microsoft 3D Viewer only opens mesh formats like STL, OBJ, and 3MF—it cannot read ISO 10303 STEP/STP CAD solids. ViewStep3D opens STEP, STP, IGES, and STL directly in Edge or Chrome on Windows 10/11.',
      },
      {
        q: 'Do I need Windows administrator privileges to use this viewer?',
        a: 'No. There is no .exe or .msi installer, making it ideal for corporate IT-managed Windows PCs where installing FreeCAD or eDrawings is blocked.',
      },
      {
        q: 'Does it support GPU hardware acceleration on Windows?',
        a: 'Yes. WebGL rendering uses your Windows GPU (Direct3D/ANGLE) for smooth 60 FPS rotation, while Open CASCADE WebAssembly parses B-Rep solids on a background CPU thread.',
      },
      {
        q: 'Can I convert a STEP file to STL for 3D printing on Windows?',
        a: 'Yes. Drop your .step file into the viewport and click STL to export a clean binary STL ready for Bambu Studio, PrusaSlicer, or Cura.',
      },
    ],
    relatedSlugs: ['step-viewer', 'stl-viewer', 'mac-step-viewer', 'view-step-file-online'],
  },
  {
    slug: 'blender-step-converter',
    mode: 'converter',
    acceptFormats: ['.step', '.stp', '.iges', '.igs'],
    defaultExport: 'glb',
    title: 'STEP to Blender Converter — Import .STEP/.STP Free | ViewStep3D',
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
    faqs: [
      {
        q: 'How do I import a STEP (.step / .stp) file into Blender 4.x for free?',
        a: 'Blender does not ship with a built-in STEP importer. Drop your .step or .stp assembly into ViewStep3D, export it as .GLB (recommended) or .OBJ, then go to File -> Import -> glTF 2.0 (.glb/.gltf) inside Blender.',
      },
      {
        q: 'Should I export STEP to GLB or OBJ for Blender?',
        a: 'Choose GLB (glTF 2.0) whenever possible. GLB preserves assembly hierarchy, individual part names, and AP214/AP242 face colors as materials in a single binary file, whereas OBJ flattens groups or drops material colors without a matching .mtl.',
      },
      {
        q: 'Why does my imported STEP model look 1000x too large or tiny in Blender?',
        a: 'MCAD tools export STEP assemblies in millimeters while Blender defaults to meters. After importing the GLB/OBJ into Blender, select the root object, press S -> 0.001 -> Enter, and apply scale with Ctrl+A -> Scale.',
      },
      {
        q: 'Do I need to buy the paid Blender STEPper addon?',
        a: 'No. For one-off or weekly CAD-to-Blender conversions, ViewStep3D converts STEP/STP assemblies locally via Open CASCADE WebAssembly in seconds with zero paid plugins or desktop FreeCAD installs.',
      },
    ],
    relatedSlugs: ['step-to-glb', 'step-to-obj', 'step-viewer', 'glb-viewer'],
  },
];

export function getToolBySlug(slug: string): ToolConfig | undefined {
  return TOOLS.find((t) => t.slug === slug);
}

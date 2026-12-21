import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import {
  ShieldCheck,
  CheckCircle2,
  HelpCircle,
  ArrowRight,
  Wrench,
  AlertTriangle,
} from 'lucide-react';
import {
  LOCALES,
  SITE_NAME,
  absoluteLocaleUrl,
  localePath,
  type Locale,
} from '@/config/site';
import { getDictionary } from '@/config/i18n';
import { TOOLS, getToolBySlug } from '@/config/tools';
import { localizeTool } from '@/config/tools-i18n';
import { LazyModelViewer } from '@/components/viewer/LazyModelViewer';
import { JsonLd } from '@/components/seo/JsonLd';

export function generateStaticParams() {
  const params: { locale: string; toolSlug: string }[] = [];
  for (const locale of LOCALES) {
    for (const tool of TOOLS) {
      params.push({ locale, toolSlug: tool.slug });
    }
  }
  return params;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; toolSlug: string }>;
}): Promise<Metadata> {
  const { locale, toolSlug } = (await params) as {
    locale: Locale;
    toolSlug: string;
  };
  const rawTool = getToolBySlug(toolSlug);
  if (!rawTool) return {};
  const tool = localizeTool(rawTool, locale);

  const languages: Record<string, string> = {};
  for (const loc of LOCALES) {
    languages[loc] = absoluteLocaleUrl(loc, `/${tool.slug}`);
  }
  languages['x-default'] = absoluteLocaleUrl('en', `/${tool.slug}`);

  return {
    title: tool.title,
    description: tool.description,
    alternates: {
      canonical: absoluteLocaleUrl(locale, `/${tool.slug}`),
      languages,
    },
    openGraph: {
      title: tool.title,
      description: tool.description,
      url: absoluteLocaleUrl(locale, `/${tool.slug}`),
      siteName: SITE_NAME,
      type: 'website',
    },
  };
}

type ToolFamily = 'cad_brep' | 'print_mesh' | 'asset_3d' | 'ai_mesh';

function getToolFamily(slug: string): ToolFamily {
  if (slug === 'png-to-stl' || slug === 'image-to-stl' || slug === 'text-to-stl') {
    return 'ai_mesh';
  }
  if (
    slug.includes('glb') ||
    slug.includes('obj') ||
    slug.includes('fbx') ||
    slug.includes('ply')
  ) {
    return 'asset_3d';
  }
  if (
    slug.includes('stl') ||
    slug.includes('3mf') ||
    slug.includes('gcode')
  ) {
    return 'print_mesh';
  }
  return 'cad_brep';
}

const FAMILY_META: Record<
  ToolFamily,
  {
    workflowsTitle: string;
    workflowsDesc: string;
    tools: string[];
    troubleshooting: Array<{ title: string; body: string }>;
    tableHeaders: [string, string, string, string];
    tableRows: Array<[string, string, string, string]>;
  }
> = {
  cad_brep: {
    workflowsTitle: 'Compatible CAD & Engineering Suites',
    workflowsDesc: 'Native ISO 10303 STEP and IGES assemblies exported from major MCAD tools open locally:',
    tools: [
      'SolidWorks (AP214 / AP242)',
      'Autodesk Fusion 360',
      'Autodesk Inventor',
      'PTC Creo',
      'Siemens NX',
      'CATIA V5/V6',
      'Onshape',
      'FreeCAD',
      'Rhino 3D',
      'Mastercam',
    ],
    troubleshooting: [
      {
        title: 'Assembly shows only gray surfaces:',
        body: 'Re-export from your CAD suite using STEP AP214 or AP242 instead of AP203 so face colors and sub-assembly layers are preserved.',
      },
      {
        title: 'Large assembly loads slowly:',
        body: 'Files over 50 MB tessellate in an isolated Web Worker without freezing the UI; hide outer enclosures in the Part Tree once loaded.',
      },
    ],
    tableHeaders: ['Feature', 'STEP / STP (ISO 10303)', 'IGES (.igs / .iges)', 'STL (Mesh Export)'],
    tableRows: [
      ['Geometry Kernel', 'Exact B-Rep NURBS Solids', 'Legacy NURBS Surfaces', 'Triangle Facet Mesh'],
      ['Best Use Case', 'CNC Machining, Tooling, CAD Exchange', 'Surface Data & Legacy CAM', '3D Printing Slicers'],
      ['Assembly Tree & Units', 'Yes (AP214 / AP242 mm/inch)', 'Surface Layers Only', 'No Native Units or Hierarchy'],
    ],
  },
  print_mesh: {
    workflowsTitle: 'Compatible 3D Slicers & Mesh Workflows',
    workflowsDesc: 'Verify manifold scale, layer paths, and triangle budgets before sending parts to your printer:',
    tools: [
      'Bambu Studio',
      'PrusaSlicer',
      'UltiMaker Cura',
      'OrcaSlicer',
      'Chitubox (SLA/Resin)',
      'Lychee Slicer',
      'Meshmixer',
      'FreeCAD',
    ],
    troubleshooting: [
      {
        title: 'Model appears 1000x too small or too large in slicer:',
        body: 'Binary STL does not store unit metadata (mm vs. inches). Check the bounding box in mm here first, or scale by 2540% if exported in inches.',
      },
      {
        title: 'Non-manifold edges or flipped normals warning:',
        body: 'Toggle Wireframe mode to spot holes or self-intersecting shells, then export a clean binary STL or 3MF container.',
      },
    ],
    tableHeaders: ['Feature', 'STL (Binary / ASCII)', '3MF (3D Manufacturing)', 'G-Code (.gcode)'],
    tableRows: [
      ['Data Stored', 'Uncompressed Triangle Soup', 'Compressed XML + Mesh + Units', 'Printer Toolpath & Extrusion'],
      ['Unit & Color Support', 'None (Assumes mm in Slicers)', 'Native Units, Colors & Profiles', 'Machine-Specific Coordinates'],
      ['Recommended Role', 'Universal Mesh Exchange', 'Modern Multi-Color Slicing', 'Final Layer Inspection'],
    ],
  },
  asset_3d: {
    workflowsTitle: 'Compatible 3D Engines, DCC & Web Platforms',
    workflowsDesc: 'Inspect polygon counts, bounding dimensions, and mesh orientation across creative and AR pipelines:',
    tools: [
      'Blender (4.x)',
      'Unreal Engine 5',
      'Unity',
      'Three.js / WebGL',
      'Autodesk Maya',
      'Cinema 4D',
      'ZBrush',
      'Shopify 3D / AR Quick Look',
    ],
    troubleshooting: [
      {
        title: 'Model appears rotated 90 degrees or scaled up:',
        body: 'CAD tools typically use Z-up in millimeters while WebGL/GLB uses Y-up in meters. Check the bounding box dimensions before importing into Blender or Three.js.',
      },
      {
        title: 'Missing textures in OBJ or FBX:',
        body: 'External image maps referenced via .mtl or relative paths stay on disk; GLB packs PBR materials and textures into one portable binary file.',
      },
    ],
    tableHeaders: ['Feature', 'GLB (Binary glTF 2.0)', 'OBJ (Wavefront)', 'FBX (Autodesk)'],
    tableRows: [
      ['Material & Textures', 'Embedded PBR (Metallic/Roughness)', 'Separate .MTL + Texture Files', 'Embedded or Linked Materials'],
      ['Best Use Case', 'Web 3D, AR, Shopify, Three.js', 'Static Mesh Exchange & 3D Print', 'Game Animation & Rigging'],
      ['Browser Performance', 'Fastest GPU Binary Upload', 'Plain-Text Parsing Overhead', 'Requires JS/Wasm Parser'],
    ],
  },
  ai_mesh: {
    workflowsTitle: 'Compatible AI 3D & Print Finishing Tools',
    workflowsDesc: 'Take your AI-reconstructed or text-generated 3D meshes straight into inspection and slicing:',
    tools: [
      'ViewStep3D Image-to-3D AI',
      'ViewStep3D Parametric CAD AI',
      'Bambu Studio',
      'PrusaSlicer',
      'UltiMaker Cura',
      'Blender Sculpting',
      'PCBWay / Rapid Prototyping',
    ],
    troubleshooting: [
      {
        title: 'AI mesh needs scaling before 3D printing:',
        body: 'Neural 3D models are normalized to unit space. Always drop the output into our local STL Inspector to verify target width/height in millimeters.',
      },
      {
        title: 'Flat logos vs. organic figurines:',
        body: 'For crisp 2D badges or logos, try our local SVG to STL Extruder for razor-sharp edges; use Neural Image-to-3D for sculpted characters and organic objects.',
      },
    ],
    tableHeaders: ['Workflow', 'Image-to-3D AI', 'Parametric CAD AI', 'Local SVG / Lithophane'],
    tableRows: [
      ['Best Input', 'Photos, Sketches, Figurines', 'Millimeter Bracket Descriptions', 'Vector .SVG or Backlit Photos'],
      ['Precision', 'Visual / Artistic Mesh', 'Exact Slider Dimensions (mm)', 'Exact Vector or Depth Map'],
      ['Processing Mode', 'Cloud Neural GPU', 'LLM Spec + Local Three.js', '100% Free Browser Local'],
    ],
  },
};

const TROUBLESHOOTING_HEADING: Record<Locale, string> = {
  en: 'Common Troubleshooting',
  de: 'Häufige Fehlerbehebung',
  ja: 'よくあるトラブルシューティング',
  zh: '常见问题排查',
  es: 'Solución de Problemas Comunes',
  fr: 'Dépannage Courant',
};

const FAMILY_I18N: Record<
  Exclude<Locale, 'en'>,
  Record<
    ToolFamily,
    {
      workflowsTitle: string;
      workflowsDesc: string;
      troubleshooting: Array<{ title: string; body: string }>;
      tableHeaders: [string, string, string, string];
      tableRows: Array<[string, string, string, string]>;
    }
  >
> = {
  de: {
    cad_brep: {
      workflowsTitle: 'Kompatible CAD- & Konstruktionssoftware',
      workflowsDesc: 'Native ISO 10303 STEP- und IGES-Baugruppen aus führenden MCAD-Systemen werden lokal geöffnet:',
      troubleshooting: [
        { title: 'Baugruppe erscheint nur grau:', body: 'Exportieren Sie aus Ihrem CAD-Programm als STEP AP214 oder AP242 statt AP203, damit Flächenfarben und Baugruppenstrukturen erhalten bleiben.' },
        { title: 'Große Baugruppe lädt langsam:', body: 'Dateien über 50 MB werden im isolierten Web Worker tesselliert, ohne die Oberfläche zu blockieren; blenden Sie äußere Gehäuse im Teilebaum aus.' },
      ],
      tableHeaders: ['Merkmal', 'STEP / STP (ISO 10303)', 'IGES (.igs / .iges)', 'STL (Mesh-Export)'],
      tableRows: [
        ['Geometriekern', 'Exakte B-Rep NURBS-Volumen', 'Ältere NURBS-Flächen', 'Dreiecks-Facettennetz'],
        ['Einsatzbereich', 'CNC-Fertigung, Werkzeugbau, CAD-Austausch', 'Flächendaten & Legacy-CAM', '3D-Druck-Slicer'],
        ['Baugruppen & Einheiten', 'Ja (AP214 / AP242 mm/Zoll)', 'Nur Flächenlayer', 'Keine nativen Einheiten'],
      ],
    },
    print_mesh: {
      workflowsTitle: 'Kompatible 3D-Slicer & Mesh-Workflows',
      workflowsDesc: 'Prüfen Sie Maßstab, Manifold-Kanten und Dreiecksanzahl vor dem 3D-Druck:',
      troubleshooting: [
        { title: 'Modell im Slicer 1000× zu klein oder zu groß:', body: 'Binäres STL speichert keine Einheiten (mm vs. Zoll). Prüfen Sie hier die Abmessungen in mm oder skalieren Sie bei Zoll-Exporten auf 2540 %.' },
        { title: 'Nicht-manifolder Rand oder invertierte Normalen:', body: 'Aktivieren Sie den Drahtgitter-Modus zur Fehlerprüfung und exportieren Sie anschließend ein sauberes binäres STL oder 3MF.' },
      ],
      tableHeaders: ['Merkmal', 'STL (Binär / ASCII)', '3MF (3D Manufacturing)', 'G-Code (.gcode)'],
      tableRows: [
        ['Gespeicherte Daten', 'Unkomprimiertes Dreiecksnetz', 'Komprimiertes XML + Mesh + Einheiten', 'Drucker-Werkzeugpfade'],
        ['Einheiten & Farben', 'Keine (Slicer nimmt mm an)', 'Native Einheiten, Farben & Profile', 'Maschinenspezifische Koordinaten'],
        ['Empfohlene Nutzung', 'Universeller Mesh-Austausch', 'Moderner Mehrfarben-3D-Druck', 'Finale Schichtprüfung'],
      ],
    },
    asset_3d: {
      workflowsTitle: 'Kompatible 3D-Engines, DCC & Web-Plattformen',
      workflowsDesc: 'Prüfen Sie Polygonanzahl, Abmessungen und Achsenausrichtung für Blender, Unity und WebGL:',
      troubleshooting: [
        { title: 'Modell ist um 90° gedreht oder falsch skaliert:', body: 'CAD-Systeme nutzen meist Z-up in Millimetern, während WebGL/GLB Y-up in Metern verwendet. Prüfen Sie die Bounding Box vor dem Import.' },
        { title: 'Fehlende Texturen bei OBJ oder FBX:', body: 'Externe Bildtexturen aus .mtl-Dateien liegen lokal getrennt vor; GLB bündelt PBR-Materialien und Texturen in einer einzigen Datei.' },
      ],
      tableHeaders: ['Merkmal', 'GLB (Binär glTF 2.0)', 'OBJ (Wavefront)', 'FBX (Autodesk)'],
      tableRows: [
        ['Material & Texturen', 'Eingebettetes PBR (Metallic/Roughness)', 'Separate .MTL + Bilddateien', 'Eingebettete oder verknüpfte Materialien'],
        ['Einsatzbereich', 'Web-3D, AR, Shopify, Three.js', 'Statischer Mesh-Austausch & 3D-Druck', 'Spiele-Animation & Rigging'],
        ['Browser-Leistung', 'Schnellster GPU-Binär-Upload', 'Klartext-Parsing-Overhead', 'Erfordert JS/Wasm-Parser'],
      ],
    },
    ai_mesh: {
      workflowsTitle: 'Kompatible KI-3D- & Druckvorbereitungs-Tools',
      workflowsDesc: 'Bringen Sie Ihre KI-generierten 3D-Modelle direkt in die Maßprüfung und den Slicer:',
      troubleshooting: [
        { title: 'KI-Modell muss vor dem Druck skaliert werden:', body: 'Neuronale 3D-Modelle sind auf Einheitsgröße normiert. Prüfen Sie Breite und Höhe in Millimetern direkt im lokalen STL-Inspektor.' },
        { title: 'Flache Logos vs. organische Figuren:', body: 'Für scharfe 2D-Logos nutzen Sie unseren lokalen SVG-zu-STL-Extruder; für Figuren und Skulpturen eignet sich Image-to-3D AI.' },
      ],
      tableHeaders: ['Workflow', 'Image-to-3D KI', 'Parametric CAD KI', 'Lokal SVG / Lithophane'],
      tableRows: [
        ['Beste Eingabe', 'Fotos, Skizzen, Figuren', 'Maßhaltige Halterungen in mm', 'Vektor-.SVG oder Gegenlichtfotos'],
        ['Präzision', 'Künstlerisches 3D-Mesh', 'Exakte Schieberegler-Maße (mm)', 'Exakte Vektor- oder Tiefenkarte'],
        ['Verarbeitung', 'Cloud Neural GPU', 'LLM-Spezifikation + Three.js', '100% Kostenlos Lokal im Browser'],
      ],
    },
  },
  ja: {
    cad_brep: {
      workflowsTitle: '対応CAD・エンジニアリングソフト',
      workflowsDesc: '主要MCADソフトから書き出した ISO 10303 STEP / IGES アセンブリをブラウザ内で直接開けます：',
      troubleshooting: [
        { title: 'アセンブリがグレー単色で表示される場合：', body: 'AP203 ではなく STEP AP214 または AP242 で書き出すと、面の色やパーツ階層が保持されます。' },
        { title: '大容量アセンブリの読み込みが遅い場合：', body: '50MB超のデータも専用 Web Worker で処理され UI は固まりません。読み込み後はパーツツリーで外装を非表示にできます。' },
      ],
      tableHeaders: ['項目', 'STEP / STP (ISO 10303)', 'IGES (.igs / .iges)', 'STL (メッシュ書き出し)'],
      tableRows: [
        ['ジオメトリ構造', '高精度 B-Rep NURBS ソリッド', '従来の NURBS サーフェス', '三角形ポリゴンメッシュ'],
        ['主な用途', 'CNC加工・金型・CADデータ交換', 'サーフェス・旧CAM連携', '3Dプリンター用スライサー'],
        ['階層と単位情報', '対応 (AP214 / AP242 mm・inch)', 'サーフェスレイヤーのみ', '単位・階層情報なし'],
      ],
    },
    print_mesh: {
      workflowsTitle: '対応3Dスライサー・メッシュワークフロー',
      workflowsDesc: '3Dプリント前に寸法・非多様体エラー・ポリゴン数をローカルで確認できます：',
      troubleshooting: [
        { title: 'スライサーで1000倍または極小になる場合：', body: 'バイナリSTLには単位情報がありません。ここでmm寸法を確認するか、インチ出力時は2540%でスケール調整してください。' },
        { title: '非多様体エッジや法線反転の警告が出る場合：', body: 'ワイヤーフレーム表示で穴や重なりを確認し、クリーンなバイナリSTLまたは3MFとして再出力してください。' },
      ],
      tableHeaders: ['項目', 'STL (バイナリ / ASCII)', '3MF (3D Manufacturing)', 'G-Code (.gcode)'],
      tableRows: [
        ['格納データ', '非圧縮の三角形メッシュ', '圧縮XML + メッシュ + 単位', 'プリンター移動経路・押出命令'],
        ['単位とカラー対応', 'なし（スライサー側でmm想定）', '単位・カラー・印刷設定を保持', '機種固有の座標データ'],
        ['推奨用途', '汎用メッシュデータ交換', 'マルチカラー対応スライシング', '最終レイヤー確認'],
      ],
    },
    asset_3d: {
      workflowsTitle: '対応3Dエンジン・DCC・Webプラットフォーム',
      workflowsDesc: 'Blender・Unity・WebGL向けにポリゴン数、バウンディングボックス、軸方向を事前検証：',
      troubleshooting: [
        { title: 'モデルが90度回転・スケールずれする場合：', body: 'CADはmm/Z-up、WebGL/GLBはm/Y-upが標準です。インポート前に寸法と軸方向を確認してください。' },
        { title: 'OBJやFBXでテクスチャが欠ける場合：', body: '外部.mtlや画像パスは単独では読み込めません。GLB形式ならPBRマテリアルとテクスチャを1ファイルに統合できます。' },
      ],
      tableHeaders: ['項目', 'GLB (バイナリ glTF 2.0)', 'OBJ (Wavefront)', 'FBX (Autodesk)'],
      tableRows: [
        ['マテリアル/テクスチャ', 'PBR埋め込み対応', '別ファイル(.MTL+画像)が必要', '埋め込みまたは外部参照'],
        ['主な用途', 'Web 3D・AR・Shopify・Three.js', '静的メッシュ交換・3Dプリント', 'ゲームアニメーション・リグ'],
        ['ブラウザ描画性能', '最速GPUバイナリ転送', 'テキスト解析負荷あり', '専用JS/Wasmパーサー必要'],
      ],
    },
    ai_mesh: {
      workflowsTitle: '対応AI 3D生成・プリント仕上げツール',
      workflowsDesc: 'AI生成した3Dメッシュをそのまま寸法チェックやスライサーへ連携：',
      troubleshooting: [
        { title: '3Dプリント前にサイズ調整が必要な場合：', body: 'AI生成メッシュは正規化サイズで出力されます。ローカルSTLインスペクターで目標mm寸法を必ず確認してください。' },
        { title: '平面ロゴと立体フィギュアの使い分け：', body: 'エッジの効いた2DロゴはローカルSVG→STL変換が最適、キャラクターや立体造形はImage-to-3D AIをご活用ください。' },
      ],
      tableHeaders: ['ワークフロー', 'Image-to-3D AI', 'Parametric CAD AI', 'ローカル SVG / リトファン'],
      tableRows: [
        ['最適な入力', '写真・スケッチ・フィギュア', 'mm指定のブラケット・部品仕様', 'ベクターSVGまたは透過写真'],
        ['精度特性', '造形・アート向けメッシュ', 'スライダーでmm寸法を精密制御', '正確なベクター/深度マップ'],
        ['処理方式', 'クラウド Neural GPU', 'LLM仕様 + ローカルThree.js', '100%無料ブラウザ内処理'],
      ],
    },
  },
  zh: {
    cad_brep: {
      workflowsTitle: '兼容主流 CAD 与工业工程软件',
      workflowsDesc: '支持直接打开各主流机械 CAD 导出的 ISO 10303 STEP 与 IGES 装配体：',
      troubleshooting: [
        { title: '装配体打开后全是灰色无颜色：', body: '请在 CAD 软件中改用 STEP AP214 或 AP242 协议导出（避免 AP203），以保留面颜色与子装配体层级。' },
        { title: '大型装配体加载偏慢：', body: '超过 50 MB 的图纸在独立 Web Worker 中解析不会卡死界面，加载后可在左侧零件树中隐藏外壳便于检查内部。' },
      ],
      tableHeaders: ['特性对比', 'STEP / STP (ISO 10303)', 'IGES (.igs / .iges)', 'STL (网格导出)'],
      tableRows: [
        ['几何内核', '精确 B-Rep NURBS 实体', '传统 NURBS 曲面', '三角面片网格'],
        ['最佳场景', 'CNC 加工、模具、跨软件 CAD 交换', '曲面数据与旧版 CAM', '3D 打印切片软件'],
        ['装配树与单位', '完整支持 (AP214 / AP242 毫米/英寸)', '仅曲面图层', '无原生单位与层级'],
      ],
    },
    print_mesh: {
      workflowsTitle: '兼容 3D 打印切片与网格修复工作流',
      workflowsDesc: '上机打印前本地核对毫米尺寸、流形闭合性与三角面片数量：',
      troubleshooting: [
        { title: '导入切片软件后模型放大或缩小 1000 倍：', body: '二进制 STL 不含单位元数据（毫米/英寸），请先在本工具核对 mm 尺寸，英寸导出模型需按 2540% 缩放。' },
        { title: '切片提示非流形边缘或法线翻转：', body: '开启线框模式排查破洞与自相交壳体，随后重新导出干净的二进制 STL 或 3MF 文件。' },
      ],
      tableHeaders: ['特性对比', 'STL (二进制 / ASCII)', '3MF (3D 制造格式)', 'G-Code (.gcode)'],
      tableRows: [
        ['存储内容', '未压缩三角面片集合', '压缩 XML + 网格 + 单位', '打印机刀路与挤出指令'],
        ['单位与颜色', '不支持（切片默认毫米）', '原生支持单位、多色与配置', '设备专属坐标轨迹'],
        ['推荐用途', '通用 3D 网格交换', '现代多色 3D 打印切片', '最终打印层预览核验'],
      ],
    },
    asset_3d: {
      workflowsTitle: '兼容 3D 引擎、DCC 与网页展示平台',
      workflowsDesc: '面向 Blender、Unity、Three.js 与 AR 场景快速核查面数、尺寸与坐标系方向：',
      troubleshooting: [
        { title: '模型旋转了 90 度或比例异常：', body: 'CAD 通常采用毫米 + Z 轴朝上，而 WebGL/GLB 采用米 + Y 轴朝上。导入 Blender 或 Three.js 前请先确认包围盒尺寸。' },
        { title: 'OBJ 或 FBX 缺少贴图材质：', body: '外部 .mtl 或本地贴图路径无法单独携带，推荐转换为 GLB 格式将 PBR 材质与贴图打包为单文件。' },
      ],
      tableHeaders: ['特性对比', 'GLB (二进制 glTF 2.0)', 'OBJ (Wavefront)', 'FBX (Autodesk)'],
      tableRows: [
        ['材质与贴图', '内嵌 PBR（金属度/粗糙度）', '依赖独立 .MTL 与贴图文件', '内嵌或外部链接材质'],
        ['最佳场景', '网页 3D、AR、Shopify、Three.js', '静态网格交换与 3D 打印', '游戏骨骼动画与绑定'],
        ['浏览器性能', 'GPU 二进制极速加载', '纯文本解析开销较大', '需要专用 JS/Wasm 解析器'],
      ],
    },
    ai_mesh: {
      workflowsTitle: '兼容 AI 3D 生成与打印后处理工具',
      workflowsDesc: '将 AI 重建或文字生成的 3D 网格无缝衔接到尺寸检查与切片打印：',
      troubleshooting: [
        { title: 'AI 模型在打印前需要调整尺寸：', body: '神经网络生成的 3D 模型默认归一化在单位空间内，打印前请先拖入本地 STL 检测器核对目标毫米宽高。' },
        { title: '平面徽标与立体手办怎么选工具：', body: '锐利边缘的 2D Logo/铭牌推荐本地 SVG 转 STL；立体角色、雕像与有机造型请使用图片转 3D AI。' },
      ],
      tableHeaders: ['工作流', '图片转 3D AI', '参数化 CAD AI', '本地 SVG / 透光浮雕'],
      tableRows: [
        ['最佳输入', '照片、草图、手办产品图', '毫米级支架/外壳文字描述', '矢量 .SVG 或透光照片'],
        ['精度特点', '艺术/视觉造型网格', '精确滑块控制毫米尺寸', '精确矢量轮廓或深度图'],
        ['处理方式', '云端神经网络 GPU', '大模型规格 + 本地 Three.js', '100% 免费浏览器本地运行'],
      ],
    },
  },
  es: {
    cad_brep: {
      workflowsTitle: 'Suites CAD e Ingeniería Compatibles',
      workflowsDesc: 'Abre localmente ensamblajes nativos ISO 10303 STEP e IGES exportados desde los principales sistemas MCAD:',
      troubleshooting: [
        { title: 'El ensamblaje solo muestra superficies grises:', body: 'Vuelve a exportar desde tu CAD usando STEP AP214 o AP242 en lugar de AP203 para conservar colores y jerarquía de piezas.' },
        { title: 'Los ensamblajes grandes tardan en cargar:', body: 'Los archivos de más de 50 MB se teselan en un Web Worker aislado sin congelar la interfaz; oculta carcasas en el árbol de piezas.' },
      ],
      tableHeaders: ['Característica', 'STEP / STP (ISO 10303)', 'IGES (.igs / .iges)', 'STL (Malla 3D)'],
      tableRows: [
        ['Núcleo Geométrico', 'Sólidos B-Rep NURBS exactos', 'Superficies NURBS heredadas', 'Malla de triángulos'],
        ['Mejor Uso', 'Mecanizado CNC, utillaje, intercambio CAD', 'Superficies y CAM clásico', 'Slicers de impresión 3D'],
        ['Árbol y Unidades', 'Sí (AP214 / AP242 mm/pulgadas)', 'Solo capas de superficie', 'Sin unidades ni jerarquía'],
      ],
    },
    print_mesh: {
      workflowsTitle: 'Slicers 3D y Flujos de Malla Compatibles',
      workflowsDesc: 'Verifica escala en mm, bordes manifold y número de triángulos antes de enviar a imprimir:',
      troubleshooting: [
        { title: 'El modelo aparece 1000× demasiado pequeño o grande:', body: 'El STL binario no guarda unidades (mm vs pulgadas). Revisa aquí las medidas en mm o escala al 2540 % si fue exportado en pulgadas.' },
        { title: 'Aviso de bordes no-manifold o normales invertidas:', body: 'Activa el modo estructura alámbrica para detectar huecos y exporta un archivo STL binario o 3MF limpio.' },
      ],
      tableHeaders: ['Característica', 'STL (Binario / ASCII)', '3MF (Fabricación 3D)', 'G-Code (.gcode)'],
      tableRows: [
        ['Datos Guardados', 'Malla de triángulos sin comprimir', 'XML comprimido + malla + unidades', 'Trayectoria y extrusión'],
        ['Unidades y Color', 'Ninguno (asume mm en slicer)', 'Unidades, colores y perfiles nativos', 'Coordenadas de impresora'],
        ['Uso Recomendado', 'Intercambio universal de mallas', 'Impresión 3D multicolor moderna', 'Inspección final de capas'],
      ],
    },
    asset_3d: {
      workflowsTitle: 'Motores 3D, DCC y Plataformas Web Compatibles',
      workflowsDesc: 'Inspecciona polígonos, dimensiones y orientación de ejes para Blender, Unity y WebGL:',
      troubleshooting: [
        { title: 'El modelo aparece rotado 90° o fuera de escala:', body: 'Los programas CAD suelen usar Z-up en milímetros, mientras WebGL/GLB usa Y-up en metros. Comprueba las dimensiones antes de importar.' },
        { title: 'Faltan texturas en OBJ o FBX:', body: 'Las texturas externas en archivos .mtl permanecen separadas; GLB empaqueta materiales PBR y texturas en un solo archivo.' },
      ],
      tableHeaders: ['Característica', 'GLB (glTF 2.0 binario)', 'OBJ (Wavefront)', 'FBX (Autodesk)'],
      tableRows: [
        ['Materiales y Texturas', 'PBR incrustado (Metallic/Roughness)', 'Archivo .MTL + texturas aparte', 'Materiales incrustados o enlazados'],
        ['Mejor Uso', 'Web 3D, AR, Shopify, Three.js', 'Malla estática e impresión 3D', 'Animación de videojuegos y rigging'],
        ['Rendimiento Web', 'Carga binaria GPU más rápida', 'Mayor sobrecarga de texto plano', 'Requiere parser JS/Wasm'],
      ],
    },
    ai_mesh: {
      workflowsTitle: 'Herramientas Compatibles de IA 3D e Impresión',
      workflowsDesc: 'Lleva tus mallas 3D generadas por IA directamente a inspección dimensional y laminado:',
      troubleshooting: [
        { title: 'La malla IA necesita escalarse antes de imprimir:', body: 'Los modelos 3D neuronales se normalizan al espacio unitario. Revisa siempre ancho y alto en mm con nuestro inspector STL.' },
        { title: 'Logotipos planos frente a figuras orgánicas:', body: 'Para logotipos 2D nítidos usa nuestro extrusor local SVG a STL; para personajes y figuras orgánicas usa Image-to-3D IA.' },
      ],
      tableHeaders: ['Flujo', 'Image-to-3D IA', 'CAD Paramétrico IA', 'SVG Local / Litofanía'],
      tableRows: [
        ['Mejor Entrada', 'Fotos, bocetos, figuras', 'Descripciones técnicas en mm', 'Vector .SVG o fotos retroiluminadas'],
        ['Precisión', 'Malla artística / visual', 'Dimensiones exactas por deslizador (mm)', 'Vector exacto o mapa de profundidad'],
        ['Procesamiento', 'GPU Neuronal en la nube', 'Especificación LLM + Three.js', '100% Gratis local en navegador'],
      ],
    },
  },
  fr: {
    cad_brep: {
      workflowsTitle: 'Suites CAO et Ingénierie Compatibles',
      workflowsDesc: 'Ouvrez localement vos assemblages ISO 10303 STEP et IGES exportés depuis les principaux logiciels MCAD :',
      troubleshooting: [
        { title: 'L’assemblage apparaît uniquement en gris :', body: 'Réexportez depuis votre logiciel CAO en STEP AP214 ou AP242 au lieu d’AP203 afin de conserver les couleurs et la hiérarchie.' },
        { title: 'Chargement lent des gros assemblages :', body: 'Les fichiers de plus de 50 Mo sont tessellés dans un Web Worker isolé sans bloquer l’interface ; masquez les capots dans l’arbre des pièces.' },
      ],
      tableHeaders: ['Caractéristique', 'STEP / STP (ISO 10303)', 'IGES (.igs / .iges)', 'STL (Maillage)'],
      tableRows: [
        ['Noyau Géométrique', 'Solides B-Rep NURBS exacts', 'Surfaces NURBS héritées', 'Maillage triangulaire'],
        ['Usage Idéal', 'Usinage CNC, outillage, échange CAO', 'Surfaces & FAO classique', 'Trancheurs d’impression 3D'],
        ['Arbre & Unités', 'Oui (AP214 / AP242 mm/pouces)', 'Calques de surface uniquement', 'Aucune unité ni hiérarchie'],
      ],
    },
    print_mesh: {
      workflowsTitle: 'Trancheurs 3D et Workflows Maillage Compatibles',
      workflowsDesc: 'Vérifiez l’échelle en mm, l’étanchéité manifold et le nombre de triangles avant impression :',
      troubleshooting: [
        { title: 'Modèle 1000× trop petit ou trop grand dans le trancheur :', body: 'Le STL binaire ne stocke pas d’unités (mm vs pouces). Vérifiez les cotes en mm ici ou appliquez une échelle de 2540 % pour les pouces.' },
        { title: 'Avertissement d’arêtes non-manifold ou normales inversées :', body: 'Activez le mode filaire pour repérer les trous, puis exportez un fichier STL binaire ou 3MF propre.' },
      ],
      tableHeaders: ['Caractéristique', 'STL (Binaire / ASCII)', '3MF (Fabrication 3D)', 'G-Code (.gcode)'],
      tableRows: [
        ['Données Stockées', 'Maillage triangulaire non compressé', 'XML compressé + maillage + unités', 'Trajectoire et extrusion'],
        ['Unités et Couleurs', 'Aucune (mm supposé)', 'Unités, couleurs et profils natifs', 'Coordonnées machine'],
        ['Usage Recommandé', 'Échange universel de maillages', 'Impression 3D multicouleur moderne', 'Inspection finale des couches'],
      ],
    },
    asset_3d: {
      workflowsTitle: 'Moteurs 3D, DCC et Plateformes Web Compatibles',
      workflowsDesc: 'Contrôlez le nombre de polygones, les dimensions et l’orientation pour Blender, Unity et WebGL :',
      troubleshooting: [
        { title: 'Modèle pivoté à 90° ou mal mis à l’échelle :', body: 'La CAO utilise généralement Z-up en millimètres tandis que WebGL/GLB utilise Y-up en mètres. Vérifiez les cotes avant l’import.' },
        { title: 'Textures manquantes en OBJ ou FBX :', body: 'Les textures externes liées par .mtl restent séparées ; le format GLB regroupe matériaux PBR et textures en un seul fichier.' },
      ],
      tableHeaders: ['Caractéristique', 'GLB (glTF 2.0 binaire)', 'OBJ (Wavefront)', 'FBX (Autodesk)'],
      tableRows: [
        ['Matériaux & Textures', 'PBR intégré (Metallic/Roughness)', 'Fichier .MTL + textures séparées', 'Matériaux intégrés ou liés'],
        ['Usage Idéal', 'Web 3D, AR, Shopify, Three.js', 'Maillage statique & impression 3D', 'Animation de jeu et rigging'],
        ['Performance Web', 'Chargement binaire GPU le plus rapide', 'Analyse texte plus lourde', 'Nécessite un parseur JS/Wasm'],
      ],
    },
    ai_mesh: {
      workflowsTitle: 'Outils Compatibles IA 3D et Préparation Impression',
      workflowsDesc: 'Passez directement vos maillages générés par IA à la vérification dimensionnelle et au tranchage :',
      troubleshooting: [
        { title: 'Le maillage IA doit être redimensionné avant impression :', body: 'Les modèles 3D neuronaux sont normalisés. Vérifiez toujours la largeur et la hauteur en millimètres dans l’inspecteur STL.' },
        { title: 'Logos plats vs figurines organiques :', body: 'Pour des logos 2D nets utilisez l’extrudeur local SVG vers STL ; pour des personnages et formes organiques utilisez Image-to-3D IA.' },
      ],
      tableHeaders: ['Workflow', 'Image-to-3D IA', 'CAO Paramétrique IA', 'SVG Local / Lithophanie'],
      tableRows: [
        ['Meilleure Entrée', 'Photos, croquis, figurines', 'Spécifications de supports en mm', 'Vecteur .SVG ou photos rétroéclairées'],
        ['Précision', 'Maillage artistique / visuel', 'Dimensions exactes par curseur (mm)', 'Vecteur exact ou carte de profondeur'],
        ['Traitement', 'GPU Neuronal Cloud', 'Spécification LLM + Three.js', '100% Gratuit local navigateur'],
      ],
    },
  },
};

function getLocalizedFamilyMeta(family: ToolFamily, locale: Locale) {
  const base = FAMILY_META[family];
  if (locale === 'en') return base;
  return {
    ...base,
    ...FAMILY_I18N[locale][family],
  };
}

export default async function ToolPage({
  params,
}: {
  params: Promise<{ locale: string; toolSlug: string }>;
}) {
  const { locale, toolSlug } = (await params) as {
    locale: Locale;
    toolSlug: string;
  };
  const rawTool = getToolBySlug(toolSlug);
  if (!rawTool) notFound();
  const tool = localizeTool(rawTool, locale);

  const dict = getDictionary(locale);
  const family = getToolFamily(tool.slug);
  const meta = getLocalizedFamilyMeta(family, locale);

  const schemas = [
    {
      '@context': 'https://schema.org',
      '@type': 'WebApplication',
      name: tool.h1,
      applicationCategory: 'UtilityApplication',
      operatingSystem: 'Web Browser',
      offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
      description: tool.description,
      url: absoluteLocaleUrl(locale, `/${tool.slug}`),
    },
    {
      '@context': 'https://schema.org',
      '@type': 'HowTo',
      name: `How to use ${tool.h1}`,
      step: tool.howToSteps.map((s, idx) => ({
        '@type': 'HowToStep',
        position: idx + 1,
        text: s,
      })),
    },
    {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: tool.faqs.map((f) => ({
        '@type': 'Question',
        name: f.q,
        acceptedAnswer: { '@type': 'Answer', text: f.a },
      })),
    },
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        {
          '@type': 'ListItem',
          position: 1,
          name: 'Home',
          item: absoluteLocaleUrl(locale, '/'),
        },
        {
          '@type': 'ListItem',
          position: 2,
          name: tool.h1,
          item: absoluteLocaleUrl(locale, `/${tool.slug}`),
        },
      ],
    },
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <JsonLd data={schemas} />

      <div className="mx-auto max-w-3xl text-center">
        <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs font-medium text-emerald-700">
          <ShieldCheck className="h-3.5 w-3.5" />
          {dict.hero.privacyNote}
        </div>
        <h1 className="mt-4 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
          {tool.h1}
        </h1>
        <p className="mt-3 text-base text-slate-600">{tool.subtitle}</p>
      </div>

      {(tool.slug === 'png-to-stl' || tool.slug === 'image-to-stl') && (
        <div className="mx-auto mt-6 max-w-3xl rounded-2xl border border-indigo-200 bg-indigo-50/70 p-4 text-xs leading-relaxed text-slate-700">
          <p className="font-semibold text-slate-900">
            Source Material &amp; Likeness Authorization Notice
          </p>
          <p className="mt-1">
            To convert a 2D PNG/JPG photo or sketch with AI, launch our{' '}
            <Link
              href={localePath(locale, '/ai/image-to-3d')}
              className="font-medium text-indigo-600 underline"
            >
              Image to 3D AI Generator
            </Link>
            . You may only upload images you own or have explicit consent from the copyright holder
            and depicted person(s) to use. Uploading unauthorized third-party portraits, NSFW,
            deepfakes, or NCII is strictly prohibited under our{' '}
            <Link
              href={localePath(locale, '/legal/acceptable-use-policy')}
              className="font-medium text-indigo-600 underline"
            >
              Acceptable Use Policy
            </Link>{' '}
            and{' '}
            <Link
              href={localePath(locale, '/legal/terms-of-service')}
              className="font-medium text-indigo-600 underline"
            >
              Terms of Service
            </Link>
            .
          </p>
        </div>
      )}

      <section className="mt-8">
        <LazyModelViewer
          locale={locale}
          dict={dict}
          acceptFormats={tool.acceptFormats}
          defaultExport={tool.defaultExport || 'stl'}
        />
      </section>

      {/* How To & Technical Highlights */}
      <section className="mt-16 grid gap-8 md:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-6">
          <h2 className="text-xl font-bold text-slate-900">
            {dict.sections.howToTitle}
          </h2>
          <ol className="mt-4 space-y-3 text-sm text-slate-700">
            {tool.howToSteps.map((step, i) => (
              <li key={i} className="flex gap-3">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-indigo-600/20 text-xs font-bold text-indigo-600">
                  {i + 1}
                </span>
                <span>{step}</span>
              </li>
            ))}
          </ol>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6">
          <h2 className="text-xl font-bold text-slate-900">
            {dict.sections.techTitle}
          </h2>
          <ul className="mt-4 space-y-3 text-sm text-slate-700">
            {tool.technicalHighlights.map((item, i) => (
              <li key={i} className="flex gap-2.5">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Workflow Compatibility & Troubleshooting (Format-Specific E-E-A-T) */}
      <section className="mt-14 grid gap-8 md:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-6">
          <h2 className="flex items-center gap-2 text-lg font-bold text-slate-900">
            <Wrench className="h-5 w-5 text-indigo-600" />
            {meta.workflowsTitle}
          </h2>
          <p className="mt-2 text-sm text-slate-600">{meta.workflowsDesc}</p>
          <div className="mt-4 flex flex-wrap gap-2 text-xs">
            {meta.tools.map((sw) => (
              <span
                key={sw}
                className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-slate-700"
              >
                {sw}
              </span>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6">
          <h2 className="flex items-center gap-2 text-lg font-bold text-slate-900">
            <AlertTriangle className="h-5 w-5 text-amber-600" />
            {TROUBLESHOOTING_HEADING[locale]}
          </h2>
          <ul className="mt-3 space-y-2.5 text-sm text-slate-700">
            {meta.troubleshooting.map((item) => (
              <li key={item.title}>
                <strong className="text-slate-900">{item.title}</strong> {item.body}
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Structured Comparison Table (Format-Specific GEO / AI SEO) */}
      <section className="mt-14">
        <h2 className="text-xl font-bold text-slate-900">
          {dict.sections.compareTitle}
        </h2>
        <div className="mt-4 overflow-x-auto rounded-xl border border-slate-200">
          <table className="w-full text-left text-sm">
            <thead className="bg-white text-xs uppercase text-slate-600">
              <tr>
                {meta.tableHeaders.map((hdr) => (
                  <th key={hdr} className="px-4 py-3">
                    {hdr}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 bg-slate-50 text-slate-700">
              {meta.tableRows.map((row) => (
                <tr key={row[0]}>
                  <td className="px-4 py-3 font-medium text-slate-900">{row[0]}</td>
                  <td className="px-4 py-3">{row[1]}</td>
                  <td className="px-4 py-3">{row[2]}</td>
                  <td className="px-4 py-3">{row[3]}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* FAQ */}
      <section className="mt-14">
        <h2 className="flex items-center gap-2 text-xl font-bold text-slate-900">
          <HelpCircle className="h-5 w-5 text-indigo-600" />
          {dict.sections.faqTitle}
        </h2>
        <div className="mt-4 grid gap-4 md:grid-cols-2">
          {tool.faqs.map((faq, i) => (
            <div
              key={i}
              className="rounded-xl border border-slate-200 bg-white p-5"
            >
              <h3 className="text-sm font-semibold text-slate-900">{faq.q}</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                {faq.a}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Related Internal Links */}
      <section className="mt-14">
        <h2 className="text-lg font-bold text-slate-900">
          {dict.sections.relatedTitle}
        </h2>
        <div className="mt-4 flex flex-wrap gap-3">
          {tool.relatedSlugs
            .map((s) => getToolBySlug(s))
            .filter(Boolean)
            .map((rawRel) => {
              const rel = localizeTool(rawRel!, locale);
              return (
                <Link
                  key={rel.slug}
                  href={localePath(locale, `/${rel.slug}`)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-800 hover:border-indigo-500 hover:text-slate-950"
                >
                  {rel.h1}
                  <ArrowRight className="h-3.5 w-3.5 text-indigo-600" />
                </Link>
              );
            })}
        </div>
      </section>
    </div>
  );
}

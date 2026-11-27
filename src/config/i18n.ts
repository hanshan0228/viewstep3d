import type { Locale } from './site';

export interface Dictionary {
  nav: {
    viewer: string;
    converter: string;
    imageTo3d: string;
    aiRender: string;
    pricing: string;
    blog: string;
    dashboard: string;
  };
  hero: {
    badge: string;
    title: string;
    subtitle: string;
    privacyNote: string;
  };
  viewer: {
    dropTitle: string;
    dropSub: string;
    loadSample: string;
    parsing: string;
    wireframe: string;
    autoRotate: string;
    resetView: string;
    exportAs: string;
    aiRenderBtn: string;
    dimensions: string;
    triangles: string;
    volume: string;
    surfaceArea: string;
    parts: string;
    noModelPrompt: string;
    noModelCta: string;
  };
  sections: {
    howToTitle: string;
    techTitle: string;
    compareTitle: string;
    faqTitle: string;
    relatedTitle: string;
  };
  footer: {
    tagline: string;
    toolsHeading: string;
    aiHeading: string;
    resourcesHeading: string;
  };
}

const en: Dictionary = {
  nav: {
    viewer: 'STEP Viewer',
    converter: 'STEP to STL',
    imageTo3d: 'Image to 3D AI',
    aiRender: 'AI Render',
    pricing: 'Pricing',
    blog: 'Blog',
    dashboard: 'Dashboard',
  },
  hero: {
    badge: '100% Client-Side WebAssembly · NDA Safe',
    title: 'Free Online STEP & STP 3D File Viewer',
    subtitle:
      'Inspect .step, .stp, .stl, .obj, and .glb CAD files in your browser. Measure in mm and convert formats with zero server uploads.',
    privacyNote: 'Your CAD files never leave your device.',
  },
  viewer: {
    dropTitle: 'Drop your .step, .stp, .stl, .obj, .glb, or .3mf file here',
    dropSub: 'Runs locally via Open CASCADE WebAssembly · Up to 100 MB · Free',
    loadSample: 'Load Sample CAD Part',
    parsing: 'Parsing CAD geometry in WebAssembly Worker...',
    wireframe: 'Wireframe',
    autoRotate: 'Auto-Rotate',
    resetView: 'Reset View',
    exportAs: 'Convert & Export',
    aiRenderBtn: 'AI Studio Render',
    dimensions: 'Bounding Box',
    triangles: 'Triangles',
    volume: 'Est. Volume',
    surfaceArea: 'Surface Area',
    parts: 'Assembly Parts',
    noModelPrompt: "Don't have a 3D file yet?",
    noModelCta: 'Generate a printable 3D model from any photo with AI',
  },
  sections: {
    howToTitle: 'How to Use This Online CAD Tool',
    techTitle: 'Local WebAssembly Architecture & Privacy',
    compareTitle: 'STEP vs. STP vs. STL: Technical Comparison',
    faqTitle: 'Frequently Asked Questions',
    relatedTitle: 'More Free 3D & CAD Tools',
  },
  footer: {
    tagline: 'Private browser-first CAD viewer, format converter, and AI 3D studio.',
    toolsHeading: 'Free CAD Tools',
    aiHeading: 'AI 3D Studio',
    resourcesHeading: 'Resources',
  },
};

const de: Dictionary = {
  ...en,
  nav: {
    viewer: 'STEP Viewer',
    converter: 'STEP zu STL',
    imageTo3d: 'Bild zu 3D KI',
    aiRender: 'KI-Rendering',
    pricing: 'Preise',
    blog: 'Blog',
    dashboard: 'Dashboard',
  },
  hero: {
    badge: '100% Lokal im Browser · WebAssembly · DSGVO-sicher',
    title: 'Kostenloser Online STEP & STP 3D-Viewer',
    subtitle:
      'Öffnen Sie .step, .stp, .stl, .obj, .glb und .3mf CAD-Dateien direkt im Browser. Abmessungen messen und Formate konvertieren ohne Server-Upload.',
    privacyNote: 'Ihre CAD-Dateien verlassen niemals Ihr Gerät.',
  },
  viewer: {
    ...en.viewer,
    dropTitle: 'Ziehen Sie Ihre .step, .stp, .stl oder .glb Datei hierher',
    loadSample: 'Beispiel-CAD-Teil laden',
    exportAs: 'Konvertieren & Exportieren',
  },
  sections: {
    howToTitle: 'So verwenden Sie dieses Online-CAD-Tool',
    techTitle: 'Lokale WebAssembly-Architektur & Datenschutz',
    compareTitle: 'STEP vs. STP vs. STL: Technischer Vergleich',
    faqTitle: 'Häufig gestellte Fragen (FAQ)',
    relatedTitle: 'Weitere kostenlose 3D- & CAD-Tools',
  },
};

const ja: Dictionary = {
  ...en,
  nav: {
    viewer: 'STEP ビューア',
    converter: 'STEP STL 変換',
    imageTo3d: '画像から3D AI',
    aiRender: 'AI レンダリング',
    pricing: '料金プラン',
    blog: 'ブログ',
    dashboard: 'ダッシュボード',
  },
  hero: {
    badge: 'ブラウザ完結 WebAssembly · 機密ファイル安全',
    title: '無料オンライン STEP & STP 3D ファイルビューア',
    subtitle:
      '.step、.stp、.stl、.obj、.glb などの CAD データをブラウザ上で即座に表示・計測・変換。サーバーへのアップロードは一切不要です。',
    privacyNote: 'CADデータが外部サーバーに送信されることはありません。',
  },
  viewer: {
    ...en.viewer,
    dropTitle: '.step / .stp / .stl / .glb ファイルをここにドロップ',
    loadSample: 'サンプル CAD モデルを読み込む',
    exportAs: '変換してエクスポート',
  },
  sections: {
    howToTitle: 'オンライン CAD ツールの使い方',
    techTitle: 'ローカル WebAssembly 処理とセキュリティ',
    compareTitle: 'STEP / STP / STL フォーマット比較',
    faqTitle: 'よくある質問 (FAQ)',
    relatedTitle: 'その他の無料 3D・CAD ツール',
  },
};

const zh: Dictionary = {
  ...en,
  nav: {
    viewer: 'STEP 看图',
    converter: 'STEP 转 STL',
    imageTo3d: '图生 3D AI',
    aiRender: 'AI 棚拍渲染',
    pricing: '定价方案',
    blog: '技术博客',
    dashboard: '控制台',
  },
  hero: {
    badge: '100% 浏览器本地 WebAssembly 解析 · 保护图纸机密',
    title: '免费在线 STEP & STP 3D 图纸查看器',
    subtitle:
      '无需安装 SolidWorks 或 AutoCAD，在浏览器直接打开 .step、.stp、.stl、.obj、.glb 和 .3mf 文件。支持尺寸测量、装配体树查看与本地格式转换。',
    privacyNote: '所有 CAD 文件仅在您的本地设备解析，绝不上传服务器。',
  },
  sections: {
    howToTitle: '如何使用此在线 CAD 工具',
    techTitle: '本地 WebAssembly 架构与隐私安全',
    compareTitle: 'STEP vs. STP vs. STL 格式对比',
    faqTitle: '常见问题解答 (FAQ)',
    relatedTitle: '更多免费 3D & CAD 工具',
  },
  viewer: {
    ...en.viewer,
    dropTitle: '拖拽 .step / .stp / .stl / .obj / .glb / .3mf 文件到这里',
    dropSub: '基于 Open CASCADE WebAssembly 本地运行 · 支持最大 100 MB · 免费',
    loadSample: '加载示例 CAD 零件',
    parsing: '正在 WebAssembly Worker 中解析 CAD 几何体...',
    wireframe: '线框模式',
    autoRotate: '自动旋转',
    resetView: '重置视角',
    exportAs: '本地转换导出',
    aiRenderBtn: 'AI 棚拍渲染',
    dimensions: '包围盒尺寸',
    triangles: '三角面数',
    volume: '估算体积',
    surfaceArea: '表面积',
    parts: '装配体零件',
    noModelPrompt: '手头还没有 3D 模型文件？',
    noModelCta: '上传一张照片，30 秒用 AI 生成可 3D 打印的模型',
  },
};

const es: Dictionary = {
  ...en,
  hero: {
    badge: '100% WebAssembly Local · Privacidad Total',
    title: 'Visor Online Gratuito de Archivos STEP y STP 3D',
    subtitle:
      'Abre modelos CAD .step, .stp, .stl, .obj y .glb directamente en tu navegador. Mide dimensiones y convierte formatos sin subir archivos.',
    privacyNote: 'Tus archivos CAD nunca salen de tu dispositivo.',
  },
};

const fr: Dictionary = {
  ...en,
  hero: {
    badge: '100% WebAssembly Local · Confidentialité Garantie',
    title: 'Visionneuse STEP & STP 3D Gratuite en Ligne',
    subtitle:
      'Visualisez vos fichiers CAO .step, .stp, .stl, .obj et .glb directement dans le navigateur. Mesurez et convertissez sans téléversement.',
    privacyNote: 'Vos fichiers CAO ne quittent jamais votre appareil.',
  },
};

const DICTS: Record<Locale, Dictionary> = { en, de, ja, zh, es, fr };

export function getDictionary(locale: Locale): Dictionary {
  return DICTS[locale] || en;
}

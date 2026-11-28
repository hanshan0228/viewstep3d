import type { Locale } from './site';
import type { FaqItem, ToolConfig } from './tools';

const LOCALE_TEMPLATES: Record<
  Exclude<Locale, 'en'>,
  {
    viewerTitle: (fmt: string) => string;
    viewerH1: (fmt: string) => string;
    viewerDesc: (fmt: string) => string;
    convTitle: (from: string, to: string) => string;
    convH1: (from: string, to: string) => string;
    convDesc: (from: string, to: string) => string;
    repairTitle: (fmt: string) => string;
    repairH1: (fmt: string) => string;
    repairDesc: (fmt: string) => string;
    editorTitle: (fmt: string) => string;
    editorH1: (fmt: string) => string;
    editorDesc: (fmt: string) => string;
  }
> = {
  de: {
    viewerTitle: (fmt) => `${fmt}-Datei Online Öffnen & Viewer Kostenlos | ViewStep3D`,
    viewerH1: (fmt) => `Kostenloser Online ${fmt} Viewer (${fmt}-Datei öffnen)`,
    viewerDesc: (fmt) =>
      `${fmt}-Dateien direkt im Browser kostenlos öffnen, drehen und in mm messen. 100% lokal per WebAssembly, kein Upload, DSGVO-sicher.`,
    convTitle: (from, to) => `${from} in ${to} umwandeln — Online Konverter Kostenlos | ViewStep3D`,
    convH1: (from, to) => `${from} in ${to} umwandeln (Online-Konverter)`,
    convDesc: (from, to) =>
      `${from}-Datei lokal im Browser in ${to} umwandeln. Kostenlos, sofortiger Download und ohne Server-Upload.`,
    repairTitle: (fmt) => `${fmt}-Datei Reparieren & Prüfen Online Kostenlos | ViewStep3D`,
    repairH1: (fmt) => `Kostenlose ${fmt} Mesh-Reparatur & Prüfung`,
    repairDesc: (fmt) =>
      `${fmt}-Dateien direkt im Browser prüfen, Fehler erkennen und sauber als binäres ${fmt} exportieren.`,
    editorTitle: (fmt) => `${fmt} Editor Online Kostenlos | ViewStep3D`,
    editorH1: (fmt) => `Kostenloser Online ${fmt} Editor`,
    editorDesc: (fmt) =>
      `${fmt}-Modelle im Browser prüfen, schneiden, in mm vermessen und ohne Upload exportieren.`,
  },
  ja: {
    viewerTitle: (fmt) => `${fmt}ファイル ビューア 無料オンライン（ブラウザで開く・計測）| ViewStep3D`,
    viewerH1: (fmt) => `無料オンライン ${fmt}ファイル ビューア`,
    viewerDesc: (fmt) =>
      `${fmt}ファイルをインストール不要でブラウザ上でそのまま開く・表示・mm計測。WebAssemblyによるローカル処理で機密データも安全。`,
    convTitle: (from, to) => `${from} ${to} 変換 無料オンライン | ViewStep3D`,
    convH1: (from, to) => `無料オンライン ${from} → ${to} 変換ツール`,
    convDesc: (from, to) =>
      `${from}ファイルをサーバー送信なしでブラウザ上で即座に ${to} へ変換。登録不要で無料。`,
    repairTitle: (fmt) => `${fmt}ファイル 修復・チェック 無料オンライン | ViewStep3D`,
    repairH1: (fmt) => `無料オンライン ${fmt} メッシュ修復ツール`,
    repairDesc: (fmt) =>
      `${fmt}ファイルの非多様体や穴をブラウザ上で検査し、クリーンなバイナリ ${fmt} を出力。`,
    editorTitle: (fmt) => `${fmt} エディタ 無料オンライン | ViewStep3D`,
    editorH1: (fmt) => `無料オンライン ${fmt} エディタ`,
    editorDesc: (fmt) =>
      `${fmt}モデルをブラウザで断面表示・寸法計測し、サーバー送信なしで再出力できます。`,
  },
  zh: {
    viewerTitle: (fmt) => `免费在线 ${fmt} 文件查看器 — 浏览器直接打开测量 | ViewStep3D`,
    viewerH1: (fmt) => `免费在线 ${fmt} 3D 文件查看器`,
    viewerDesc: (fmt) =>
      `无需安装 CAD 软件，在浏览器本地直接打开并测量 ${fmt} 图纸。不上传服务器，保护商业机密。`,
    convTitle: (from, to) => `免费在线 ${from} 转 ${to} 转换器 | ViewStep3D`,
    convH1: (from, to) => `在线 ${from} 转 ${to} 免费工具`,
    convDesc: (from, to) =>
      `浏览器本地将 ${from} 模型无损转换为 ${to} 格式，零上传、秒级导出，支持 3D 打印。`,
    repairTitle: (fmt) => `免费在线 ${fmt} 修复与网格检查工具 | ViewStep3D`,
    repairH1: (fmt) => `免费在线 ${fmt} 模型修复工具`,
    repairDesc: (fmt) =>
      `在浏览器本地检查 ${fmt} 破面、非流形边与尺寸误差，并重新导出标准二进制 ${fmt} 文件。`,
    editorTitle: (fmt) => `免费在线 ${fmt} 编辑器 - 剖面测量与导出 | ViewStep3D`,
    editorH1: (fmt) => `免费在线 ${fmt} 3D 模型编辑器`,
    editorDesc: (fmt) =>
      `无需安装软件，在浏览器中查看 ${fmt} 网格、剖面分析、毫米级测量并重新导出。`,
  },
  es: {
    viewerTitle: (fmt) => `Visor ${fmt} Online Gratis — Abrir Archivo ${fmt} | ViewStep3D`,
    viewerH1: (fmt) => `Visor ${fmt} Online Gratuito (Abrir Archivo ${fmt})`,
    viewerDesc: (fmt) =>
      `Abre y mide archivos ${fmt} en tu navegador sin instalar CAD. 100% local con WebAssembly, sin subir archivos.`,
    convTitle: (from, to) => `Convertir ${from} a ${to} Online Gratis | ViewStep3D`,
    convH1: (from, to) => `Convertidor ${from} a ${to} Online`,
    convDesc: (from, to) =>
      `Convierte archivos ${from} a ${to} localmente en tu navegador sin registro ni subidas.`,
    repairTitle: (fmt) => `Reparar Archivo ${fmt} Online Gratis | ViewStep3D`,
    repairH1: (fmt) => `Reparador de Mallas ${fmt} Online`,
    repairDesc: (fmt) =>
      `Inspecciona y repara archivos ${fmt} en tu navegador para impresión 3D sin subir tus diseños.`,
    editorTitle: (fmt) => `Editor de Archivos ${fmt} Online Gratis | ViewStep3D`,
    editorH1: (fmt) => `Editor ${fmt} 3D Online Gratuito`,
    editorDesc: (fmt) =>
      `Inspecciona mallas ${fmt}, corta secciones, mide en mm y exporta sin subir archivos.`,
  },
  fr: {
    viewerTitle: (fmt) => `Visionneuse ${fmt} en Ligne — Ouvrir Fichier ${fmt} Gratuit | ViewStep3D`,
    viewerH1: (fmt) => `Visionneuse ${fmt} en Ligne (Ouvrir Fichier ${fmt})`,
    viewerDesc: (fmt) =>
      `Ouvrez et mesurez vos fichiers ${fmt} en ligne sans logiciel CAO. 100% local via WebAssembly, sans téléversement.`,
    convTitle: (from, to) => `Convertir ${from} en ${to} en Ligne Gratuit | ViewStep3D`,
    convH1: (from, to) => `Convertisseur ${from} vers ${to} en Ligne`,
    convDesc: (from, to) =>
      `Convertissez un fichier ${from} en ${to} localement dans le navigateur sans inscription.`,
    repairTitle: (fmt) => `Réparer un Fichier ${fmt} en Ligne Gratuit | ViewStep3D`,
    repairH1: (fmt) => `Réparation et Vérification ${fmt} en Ligne`,
    repairDesc: (fmt) =>
      `Vérifiez les maillages ${fmt} directement dans le navigateur et exportez un fichier propre sans envoi serveur.`,
    editorTitle: (fmt) => `Éditeur ${fmt} en Ligne Gratuit | ViewStep3D`,
    editorH1: (fmt) => `Éditeur 3D ${fmt} en Ligne`,
    editorDesc: (fmt) =>
      `Inspectez, coupez et mesurez vos modèles ${fmt} en mm localement dans le navigateur.`,
  },
};

const LOCALIZED_FAQS: Record<Exclude<Locale, 'en'>, FaqItem[]> = {
  de: [
    {
      q: 'Wird meine CAD-Datei auf einen Server hochgeladen?',
      a: 'Nein. ViewStep3D führt den Open CASCADE Geometrie-Kernel über WebAssembly direkt lokal in einem Web Worker Ihres Browsers aus. Ihre .step-, .stp- und .stl-Dateien verlassen niemals Ihren Computer.',
    },
    {
      q: 'Was ist der Unterschied zwischen .STEP und .STP?',
      a: 'Es gibt keinen strukturellen Unterschied. Beide Erweiterungen stehen für ISO 10303 und unterstützen AP203, AP214 sowie AP242 nahtlos.',
    },
    {
      q: 'Warum zeigt meine STEP-Baugruppe keine Farben oder nur einen Körper?',
      a: 'Exportieren Sie aus SolidWorks, Fusion 360 oder Creo als STEP AP214 oder AP242 statt AP203, da AP203 keine Farben und Baugruppennamen speichert.',
    },
    {
      q: 'Kann ich Abmessungen und Volumen genau messen?',
      a: 'Ja. Der Inspektor berechnet exakte Bounding-Box-Maße (mm, cm, m, Zoll), Dreiecksanzahl, Oberfläche und geschätztes Volumen.',
    },
    {
      q: 'Wie öffne ich STEP-Dateien auf Mac, iPad oder iPhone?',
      a: 'macOS Vorschau und iOS Quick Look unterstützen STEP nicht nativ. Öffnen Sie diese Seite in Safari oder Chrome und legen Sie Ihre Datei direkt hier ab.',
    },
  ],
  ja: [
    {
      q: 'CADファイルはサーバーにアップロードされますか？',
      a: 'いいえ。ViewStep3DはOpen CASCADEカーネルをWebAssemblyでブラウザ内のWeb Worker上でローカル実行するため、機密図面が外部に送信されることはありません。',
    },
    {
      q: '.STEPと.STPファイルの違いは何ですか？',
      a: '構造上の違いはありません。どちらもISO 10303規格の拡張子で、AP203、AP214、AP242にそのまま対応しています。',
    },
    {
      q: 'STEPアセンブリの色が消えたり1つのボディに結合されるのはなぜですか？',
      a: 'SolidWorksやFusion 360から書き出す際、AP203ではなくSTEP AP214またはAP242を選択すると色やパーツ階層が保持されます。',
    },
    {
      q: '寸法や体積を正確に計測できますか？',
      a: 'はい。インスペクターパネルでバウンディングボックス寸法（mm/cm/m/inch）、ポリゴン数、表面積、体積を確認できます。',
    },
    {
      q: 'MacやiPad、iPhoneでSTEPファイルを開く方法は？',
      a: 'macOSプレビューやiOSクイックルックはSTEPに非対応です。SafariまたはChromeでこのページを開き、ファイルをドロップするだけで表示できます。',
    },
  ],
  zh: [
    {
      q: '我的 CAD 图纸会上传到远程服务器吗？',
      a: '不会。ViewStep3D 通过 WebAssembly 在您浏览器本地的 Web Worker 中运行 Open CASCADE 几何内核，.step、.stp、.stl 等图纸不会离开您的电脑，适合 NDA 保密项目。',
    },
    {
      q: '.STEP 和 .STP 文件有什么区别？',
      a: '两者在结构上完全相同，都是 ISO 10303 标准的常见扩展名，本站均支持 AP203、AP214 和 AP242 协议。',
    },
    {
      q: '为什么打开 STEP 装配体后没有颜色或合并成了一个实体？',
      a: '从 SolidWorks、Fusion 360 或 Creo 导出时，建议选择 STEP AP214 或 AP242（AP203 协议本身不保存面颜色和装配体层级）。',
    },
    {
      q: '可以精确测量尺寸和体积吗？',
      a: '可以。右侧检查面板会实时计算精确的长宽高包围盒尺寸（支持 mm、cm、m、inch）、三角面数量、表面积与估算体积。',
    },
    {
      q: '如何在 Mac、iPad 或 Windows 无 CAD 软件环境下打开 STEP？',
      a: '系统自带预览不支持 STEP，直接在 Chrome、Safari 或 Edge 打开本页面并拖入文件即可本地查看与转换。',
    },
  ],
  es: [
    {
      q: '¿Se sube mi archivo CAD a un servidor remoto?',
      a: 'No. ViewStep3D ejecuta Open CASCADE en WebAssembly localmente dentro de tu navegador. Tus archivos .step, .stp y .stl nunca salen de tu equipo.',
    },
    {
      q: '¿Cuál es la diferencia entre .STEP y .STP?',
      a: 'No hay diferencia estructural. Ambos son extensiones estándar ISO 10303 compatibles con AP203, AP214 y AP242.',
    },
    {
      q: '¿Por qué mi ensamblaje STEP aparece sin colores o unido?',
      a: 'Al exportar desde SolidWorks o Fusion 360, elige STEP AP214 o AP242 en lugar de AP203 para conservar colores y jerarquía.',
    },
    {
      q: '¿Puedo medir dimensiones y volumen con precisión?',
      a: 'Sí. El panel inspector calcula dimensiones exactas en mm, cm, m o pulgadas, número de triángulos, área y volumen.',
    },
    {
      q: '¿Cómo abrir archivos STEP en Mac, iPad o Windows sin CAD?',
      a: 'Abre esta página en Safari, Chrome o Edge y arrastra tu archivo para verlo y convertirlo localmente sin instalar software.',
    },
  ],
  fr: [
    {
      q: 'Mon fichier CAO est-il envoyé sur un serveur distant ?',
      a: 'Non. ViewStep3D exécute Open CASCADE en WebAssembly localement dans votre navigateur. Vos fichiers .step, .stp et .stl ne quittent jamais votre ordinateur.',
    },
    {
      q: 'Quelle est la différence entre .STEP et .STP ?',
      a: 'Aucune différence structurelle : ce sont deux extensions ISO 10303 prises en charge en AP203, AP214 et AP242.',
    },
    {
      q: 'Pourquoi mon assemblage STEP perd-il ses couleurs ?',
      a: 'Lors de l’export depuis SolidWorks ou Fusion 360, choisissez STEP AP214 ou AP242 plutôt que AP203 afin de conserver couleurs et arborescence.',
    },
    {
      q: 'Puis-je mesurer les dimensions et le volume avec précision ?',
      a: 'Oui. Le panneau d’inspection affiche la boîte englobante exacte (mm, cm, m, pouces), les triangles, la surface et le volume.',
    },
    {
      q: 'Comment ouvrir un fichier STEP sur Mac, iPad ou Windows sans CAO ?',
      a: 'Ouvrez cette page dans Safari, Chrome ou Edge et glissez-déposez votre fichier pour le visualiser localement sans installation.',
    },
  ],
};

const LOCALIZED_STEPS: Record<
  Exclude<Locale, 'en'>,
  { viewer: (fmt: string) => string[]; converter: (from: string, to: string) => string[] }
> = {
  de: {
    viewer: (fmt) => [
      `Ziehen Sie Ihre ${fmt}-Datei per Drag-and-Drop in das Ansichtsfenster.`,
      'Drehen, zoomen und prüfen Sie die Baugruppenstruktur sowie Schnittansichten.',
      'Lesen Sie Maße in mm ab oder exportieren Sie lokal nach STL, OBJ oder GLB.',
    ],
    converter: (from, to) => [
      `Legen Sie Ihre ${from}-Datei direkt im Browser-Konverter ab.`,
      'Prüfen Sie das 3D-Modell und die Abmessungen in Millimetern.',
      `Klicken Sie auf Exportieren, um die fertige ${to}-Datei sofort herunterzuladen.`,
    ],
  },
  ja: {
    viewer: (fmt) => [
      `${fmt} ファイルを上のビューア領域にドラッグ＆ドロップします。`,
      '回転・ズーム・断面スライスやパーツツリーの表示/非表示を操作します。',
      'mm単位の寸法を確認し、必要に応じてSTL・OBJ・GLBへローカル変換できます。',
    ],
    converter: (from, to) => [
      `${from} ファイルをブラウザの変換エリアにドロップします。`,
      '3Dプレビューとミリメートル単位の寸法を確認します。',
      `エクスポートボタンを押して ${to} ファイルを即座にダウンロードします。`,
    ],
  },
  zh: {
    viewer: (fmt) => [
      `将您的 ${fmt} 文件直接拖入上方 3D 视图区域（本地处理，不上传服务器）。`,
      '支持鼠标旋转、缩放、剖面切割，以及在装配体树中单独显示/隐藏零件。',
      '在右侧面板查看精确的毫米级长宽高尺寸，并可一键本地导出为 STL / OBJ / GLB。',
    ],
    converter: (from, to) => [
      `将 ${from} 文件拖入浏览器转换器中。`,
      '实时预览 3D 模型并核对毫米级尺寸。',
      `点击导出按钮，秒级生成并下载 ${to} 文件。`,
    ],
  },
  es: {
    viewer: (fmt) => [
      `Arrastra tu archivo ${fmt} al visor 3D superior.`,
      'Orbita, haz zoom, activa cortes transversales y revisa el árbol de piezas.',
      'Comprueba las dimensiones en mm o exporta localmente a STL, OBJ o GLB.',
    ],
    converter: (from, to) => [
      `Suelta tu archivo ${from} en el conversor del navegador.`,
      'Verifica la vista previa 3D y las medidas en milímetros.',
      `Haz clic en Exportar para descargar tu archivo ${to} al instante.`,
    ],
  },
  fr: {
    viewer: (fmt) => [
      `Glissez-déposez votre fichier ${fmt} dans la fenêtre 3D ci-dessus.`,
      'Pivotez, zoomez, utilisez le plan de coupe et explorez l’arborescence.',
      'Vérifiez les dimensions en mm ou exportez localement en STL, OBJ ou GLB.',
    ],
    converter: (from, to) => [
      `Déposez votre fichier ${from} dans le convertisseur du navigateur.`,
      'Contrôlez l’aperçu 3D et les cotes en millimètres.',
      `Cliquez sur Exporter pour télécharger votre fichier ${to} immédiatement.`,
    ],
  },
};

const LOCALIZED_HIGHLIGHTS: Record<Exclude<Locale, 'en'>, string[]> = {
  de: [
    'Angetrieben von Open CASCADE (OCCT) als WebAssembly im lokalen Web Worker.',
    'Unterstützt STEP AP203, AP214, AP242 sowie STL, OBJ, GLB, 3MF und IGES.',
    'Null Server-Upload: sicher für vertrauliche NDA-Konstruktionsdaten.',
  ],
  ja: [
    'WebAssembly版 Open CASCADE (OCCT) による高速なローカル幾何処理。',
    'STEP (AP203/AP214/AP242)、IGES、STL、OBJ、GLB、3MF に対応。',
    'サーバー送信ゼロで、NDA・機密設計データも安心して利用できます。',
  ],
  zh: [
    '基于 Open CASCADE (OCCT) WebAssembly 内核，在独立 Web Worker 中本地解析。',
    '完整兼容 STEP AP203 / AP214 / AP242、IGES、STL、OBJ、GLB 与 3MF。',
    '图纸零上传：全程纯前端计算，适合保密机械图纸与 CNC 报价核验。',
  ],
  es: [
    'Impulsado por Open CASCADE (OCCT) compilado a WebAssembly en un Web Worker local.',
    'Compatible con STEP AP203, AP214, AP242, IGES, STL, OBJ, GLB y 3MF.',
    'Cero subidas al servidor: seguro para planos de ingeniería bajo NDA.',
  ],
  fr: [
    'Propulsé par Open CASCADE (OCCT) compilé en WebAssembly dans un Web Worker.',
    'Prend en charge STEP AP203, AP214, AP242, IGES, STL, OBJ, GLB et 3MF.',
    'Aucun envoi serveur : confidentialité totale pour vos plans CAO sous NDA.',
  ],
};

function extractFormatLabel(slug: string): { from: string; to?: string; kind?: 'repair' | 'editor' } {
  if (slug === 'stl-repair') return { from: 'STL', kind: 'repair' };
  if (slug === 'stl-editor') return { from: 'STL', kind: 'editor' };
  if (slug === 'blender-step-converter') return { from: 'STEP', to: 'GLB / OBJ (Blender)' };
  if (slug.includes('-to-')) {
    const [a, b] = slug.split('-to-');
    return { from: a.toUpperCase(), to: b.toUpperCase() };
  }
  if (slug === 'mac-step-viewer') return { from: 'STEP (Mac)' };
  if (slug === 'windows-step-viewer') return { from: 'STEP / STL (Windows)' };
  if (
    slug === 'measure-step-file' ||
    slug === 'view-step-without-cad' ||
    slug === 'view-step-file-online'
  ) {
    return { from: 'STEP' };
  }
  if (slug === 'online-3d-viewer') return { from: '3D' };
  if (slug === 'gcode-viewer') return { from: 'G-Code' };
  const fmt = slug.replace('-viewer', '').toUpperCase();
  return { from: fmt };
}

const LOCALIZED_KEYWORDS: Record<
  Exclude<Locale, 'en'>,
  (from: string, to?: string) => string[]
> = {
  de: (from, to) =>
    to
      ? [`${from} in ${to} umwandeln`, `${from} zu ${to} konverter`, `${from} datei konvertieren`]
      : [`${from} datei öffnen`, `${from} viewer online`, `${from} datei öffnen kostenlos`],
  ja: (from, to) =>
    to
      ? [`${from} ${to} 変換`, `${from}ファイル 変換`, `${from} 変換 無料`]
      : [`${from}ファイル ビューア 無料`, `${from}ファイル 開く`, `${from} ビューア オンライン`],
  zh: (from, to) =>
    to
      ? [`${from}转${to}`, `在线${from}转${to}`, `${from}转换器免费`]
      : [`${from}文件在线打开`, `${from}在线查看器`, `免费${from}看图工具`],
  es: (from, to) =>
    to
      ? [`convertir ${from} a ${to}`, `convertidor ${from} a ${to} online`, `${from} a ${to} gratis`]
      : [`visor ${from} online`, `abrir archivo ${from}`, `ver archivo ${from} gratis`],
  fr: (from, to) =>
    to
      ? [`convertir ${from} en ${to}`, `convertisseur ${from} en ${to}`, `${from} vers ${to} en ligne`]
      : [`visionneuse ${from} en ligne`, `ouvrir fichier ${from}`, `ouvrir fichier ${from} gratuit`],
};

export function localizeTool(tool: ToolConfig, locale: Locale): ToolConfig {
  if (locale === 'en') return tool;
  const tpl = LOCALE_TEMPLATES[locale];
  const { from, to, kind } = extractFormatLabel(tool.slug);
  const steps =
    tool.mode === 'converter' && to
      ? LOCALIZED_STEPS[locale].converter(from, to)
      : LOCALIZED_STEPS[locale].viewer(from);
  const highlights = LOCALIZED_HIGHLIGHTS[locale];
  const faqs = LOCALIZED_FAQS[locale];
  const keywords = LOCALIZED_KEYWORDS[locale](from, to);

  if (kind === 'repair') {
    return {
      ...tool,
      title: tpl.repairTitle(from),
      h1: tpl.repairH1(from),
      description: tpl.repairDesc(from),
      subtitle: tpl.repairDesc(from),
      keywords,
      howToSteps: steps,
      technicalHighlights: highlights,
      faqs,
    };
  }

  if (kind === 'editor') {
    return {
      ...tool,
      title: tpl.editorTitle(from),
      h1: tpl.editorH1(from),
      description: tpl.editorDesc(from),
      subtitle: tpl.editorDesc(from),
      keywords,
      howToSteps: steps,
      technicalHighlights: highlights,
      faqs,
    };
  }

  if (tool.mode === 'converter' && to) {
    return {
      ...tool,
      title: tpl.convTitle(from, to),
      h1: tpl.convH1(from, to),
      description: tpl.convDesc(from, to),
      subtitle: tpl.convDesc(from, to),
      keywords,
      howToSteps: steps,
      technicalHighlights: highlights,
      faqs,
    };
  }

  return {
    ...tool,
    title: tpl.viewerTitle(from),
    h1: tpl.viewerH1(from),
    description: tpl.viewerDesc(from),
    subtitle: tpl.viewerDesc(from),
    keywords,
    howToSteps: steps,
    technicalHighlights: highlights,
    faqs,
  };
}

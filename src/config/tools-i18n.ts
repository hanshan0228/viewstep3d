import type { Locale } from './site';
import type { ToolConfig } from './tools';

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
    viewerTitle: (fmt) => `${fmt} Online Kostenlos Öffnen & Messen | ViewStep3D`,
    viewerH1: (fmt) => `Kostenloser Online ${fmt} Viewer`,
    viewerDesc: (fmt) =>
      `${fmt} Dateien direkt im Browser öffnen und messen. 100% lokal per WebAssembly, kein Upload, DSGVO-sicher.`,
    convTitle: (from, to) => `${from} in ${to} Konverter Online Kostenlos | ViewStep3D`,
    convH1: (from, to) => `${from} zu ${to} Konverter Online`,
    convDesc: (from, to) =>
      `${from} lokal im Browser in ${to} umwandeln. Schnell, kostenlos und ohne Server-Upload.`,
    repairTitle: (fmt) => `${fmt} Reparieren Online Kostenlos | ViewStep3D`,
    repairH1: (fmt) => `Kostenlose ${fmt} Mesh-Reparatur & Prüfung`,
    repairDesc: (fmt) =>
      `${fmt}-Dateien direkt im Browser prüfen, Fehler erkennen und sauber als binäres ${fmt} exportieren.`,
    editorTitle: (fmt) => `${fmt} Editor Online Kostenlos | ViewStep3D`,
    editorH1: (fmt) => `Kostenloser Online ${fmt} Editor`,
    editorDesc: (fmt) =>
      `${fmt}-Modelle im Browser prüfen, schneiden, in mm vermessen und ohne Upload exportieren.`,
  },
  ja: {
    viewerTitle: (fmt) => `${fmt} ビューア 無料オンライン表示・計測 | ViewStep3D`,
    viewerH1: (fmt) => `無料オンライン ${fmt} ファイルビューア`,
    viewerDesc: (fmt) =>
      `${fmt} ファイルをブラウザ上で直接表示・計測。WebAssemblyによるローカル処理で機密データも安全。`,
    convTitle: (from, to) => `${from} ${to} 変換 無料オンライン | ViewStep3D`,
    convH1: (from, to) => `無料オンライン ${from} → ${to} 変換ツール`,
    convDesc: (from, to) =>
      `${from} データをサーバー送信なしでブラウザ上で ${to} に変換。登録不要で無料。`,
    repairTitle: (fmt) => `${fmt} 修復・チェック 無料オンライン | ViewStep3D`,
    repairH1: (fmt) => `無料オンライン ${fmt} メッシュ修復ツール`,
    repairDesc: (fmt) =>
      `${fmt} ファイルの非多様体や穴をブラウザ上で検査し、クリーンなバイナリ ${fmt} を出力。`,
    editorTitle: (fmt) => `${fmt} エディタ 無料オンライン | ViewStep3D`,
    editorH1: (fmt) => `無料オンライン ${fmt} エディタ`,
    editorDesc: (fmt) =>
      `${fmt} モデルをブラウザで断面表示・寸法計測し、サーバー送信なしで再出力できます。`,
  },
  zh: {
    viewerTitle: (fmt) => `免费在线 ${fmt} 看图工具 - 浏览器直接打开测量 | ViewStep3D`,
    viewerH1: (fmt) => `免费在线 ${fmt} 3D 文件查看器`,
    viewerDesc: (fmt) =>
      `无需安装软件，在浏览器本地直接打开并测量 ${fmt} 图纸。不上传服务器，保护商业机密。`,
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
    viewerTitle: (fmt) => `Visor de Archivos ${fmt} Online Gratis | ViewStep3D`,
    viewerH1: (fmt) => `Visor ${fmt} 3D Online Gratuito`,
    viewerDesc: (fmt) =>
      `Abre y mide archivos ${fmt} en tu navegador. 100% local con WebAssembly, sin subir archivos.`,
    convTitle: (from, to) => `Convertir ${from} a ${to} Online Gratis | ViewStep3D`,
    convH1: (from, to) => `Convertidor ${from} a ${to} Online`,
    convDesc: (from, to) =>
      `Convierte modelos ${from} a ${to} localmente en tu navegador sin registro ni subidas.`,
    repairTitle: (fmt) => `Reparar Archivos ${fmt} Online Gratis | ViewStep3D`,
    repairH1: (fmt) => `Reparador de Mallas ${fmt} Online`,
    repairDesc: (fmt) =>
      `Inspecciona y repara archivos ${fmt} en tu navegador para impresión 3D sin subir tus diseños.`,
    editorTitle: (fmt) => `Editor de Archivos ${fmt} Online Gratis | ViewStep3D`,
    editorH1: (fmt) => `Editor ${fmt} 3D Online Gratuito`,
    editorDesc: (fmt) =>
      `Inspecciona mallas ${fmt}, corta secciones, mide en mm y exporta sin subir archivos.`,
  },
  fr: {
    viewerTitle: (fmt) => `Visionneuse ${fmt} en Ligne Gratuite | ViewStep3D`,
    viewerH1: (fmt) => `Visionneuse 3D ${fmt} en Ligne`,
    viewerDesc: (fmt) =>
      `Ouvrez et mesurez vos fichiers ${fmt} dans le navigateur. 100% local via WebAssembly, sans téléversement.`,
    convTitle: (from, to) => `Convertir ${from} en ${to} en Ligne Gratuit | ViewStep3D`,
    convH1: (from, to) => `Convertisseur ${from} vers ${to} en Ligne`,
    convDesc: (from, to) =>
      `Convertissez vos fichiers ${from} en ${to} localement dans le navigateur sans inscription.`,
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

function extractFormatLabel(slug: string): { from: string; to?: string; kind?: 'repair' | 'editor' } {
  if (slug === 'stl-repair') return { from: 'STL', kind: 'repair' };
  if (slug === 'stl-editor') return { from: 'STL', kind: 'editor' };
  if (slug.includes('-to-')) {
    const [a, b] = slug.split('-to-');
    return { from: a.toUpperCase(), to: b.toUpperCase() };
  }
  if (slug === 'mac-step-viewer') return { from: 'STEP (Mac)' };
  if (slug === 'measure-step-file' || slug === 'view-step-without-cad') return { from: 'STEP' };
  if (slug === 'online-3d-viewer') return { from: '3D' };
  if (slug === 'gcode-viewer') return { from: 'G-Code' };
  const fmt = slug.replace('-viewer', '').toUpperCase();
  return { from: fmt };
}

export function localizeTool(tool: ToolConfig, locale: Locale): ToolConfig {
  if (locale === 'en') return tool;
  const tpl = LOCALE_TEMPLATES[locale];
  const { from, to, kind } = extractFormatLabel(tool.slug);

  if (kind === 'repair') {
    return {
      ...tool,
      title: tpl.repairTitle(from),
      h1: tpl.repairH1(from),
      description: tpl.repairDesc(from),
      subtitle: tpl.repairDesc(from),
    };
  }

  if (kind === 'editor') {
    return {
      ...tool,
      title: tpl.editorTitle(from),
      h1: tpl.editorH1(from),
      description: tpl.editorDesc(from),
      subtitle: tpl.editorDesc(from),
    };
  }

  if (tool.mode === 'converter' && to) {
    return {
      ...tool,
      title: tpl.convTitle(from, to),
      h1: tpl.convH1(from, to),
      description: tpl.convDesc(from, to),
      subtitle: tpl.convDesc(from, to),
    };
  }

  return {
    ...tool,
    title: tpl.viewerTitle(from),
    h1: tpl.viewerH1(from),
    description: tpl.viewerDesc(from),
    subtitle: tpl.viewerDesc(from),
  };
}

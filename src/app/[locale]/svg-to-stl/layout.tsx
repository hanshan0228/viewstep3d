import React from 'react';
import type { Metadata } from 'next';
import { LOCALES, SITE_NAME, absoluteLocaleUrl, type Locale } from '@/config/site';

const SVG_META: Record<Locale, { title: string; description: string; keywords: string[] }> = {
  en: {
    title: `SVG to STL Converter Online Free — Extrude 2D Logos to 3D | ${SITE_NAME}`,
    description:
      'Free online SVG to STL converter. Upload any .svg logo or vector icon, extrude thickness in mm, and download 3D-printable STL locally.',
    keywords: ['svg to stl', 'svg to stl converter', 'convert svg to stl', '2d svg to 3d stl'],
  },
  de: {
    title: `SVG in STL Konverter Online Kostenlos — 2D-Logos in 3D extrudieren | ${SITE_NAME}`,
    description:
      'Kostenloser Online SVG-zu-STL-Konverter: .svg-Logo im Browser hochladen, Höhe in mm festlegen und druckfertige STL herunterladen.',
    keywords: ['svg in stl umwandeln', 'svg zu stl konverter', 'svg 3d druck stl'],
  },
  ja: {
    title: `SVGからSTLへ変換 無料オンライン — 2Dロゴを3D押し出し | ${SITE_NAME}`,
    description:
      '無料のSVG・STL変換ツール。.svgロゴやベクターアイコンをブラウザ上でmm単位の厚みに押し出し、3Dプリント用STLを即出力。',
    keywords: ['svg stl 変換', 'svg 3d 押し出し', 'svg stl コンバーター 無料'],
  },
  zh: {
    title: `免费在线 SVG 转 STL 转换器 — 2D 矢量 Logo 一键拉伸 3D 模型 | ${SITE_NAME}`,
    description:
      '免费在线 SVG 转 STL 工具，浏览器本地将 .svg 矢量图标按毫米厚度拉伸为可 3D 打印的二进制 STL 模型。',
    keywords: ['svg转stl', '矢量图转3d模型', 'svg在线转stl'],
  },
  es: {
    title: `Convertir SVG a STL Online Gratis — Extruir Logos 2D a 3D | ${SITE_NAME}`,
    description:
      'Convertidor gratuito de SVG a STL en tu navegador. Sube tu logotipo .svg, ajusta el grosor en mm y descarga el archivo STL.',
    keywords: ['convertir svg a stl', 'svg a stl online gratis', 'extruir svg a 3d'],
  },
  fr: {
    title: `Convertisseur SVG en STL Gratuit en Ligne — Extruder Logos 2D en 3D | ${SITE_NAME}`,
    description:
      'Convertissez gratuitement vos fichiers vectoriels .svg en modèles STL imprimables en 3D directement dans votre navigateur.',
    keywords: ['convertir svg en stl', 'svg vers stl en ligne', 'extruder svg en 3d'],
  },
};

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = (await params) as { locale: Locale };
  const meta = SVG_META[locale] || SVG_META.en;
  const languages: Record<string, string> = {};
  for (const loc of LOCALES) languages[loc] = absoluteLocaleUrl(loc, '/svg-to-stl');
  languages['x-default'] = absoluteLocaleUrl('en', '/svg-to-stl');

  return {
    title: meta.title,
    description: meta.description,
    keywords: meta.keywords,
    alternates: { canonical: absoluteLocaleUrl(locale, '/svg-to-stl'), languages },
  };
}

export default function SvgToStlLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}

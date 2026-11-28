import React from 'react';
import type { Metadata } from 'next';
import { LOCALES, SITE_NAME, absoluteLocaleUrl, type Locale } from '@/config/site';

const LITHO_META: Record<Locale, { title: string; description: string; keywords: string[] }> = {
  en: {
    title: `Free Online Lithophane Maker — Photo to 3D Print STL | ${SITE_NAME}`,
    description:
      'Turn any PNG or JPG photo into a 3D-printable lithophane STL locally in your browser. Adjust thickness in mm and download instantly.',
    keywords: ['lithophane maker', 'image to lithophane', 'photo to 3d print stl', '3d lithophane generator'],
  },
  de: {
    title: `Kostenloser Online Lithophane Generator — Foto zu 3D-Druck STL | ${SITE_NAME}`,
    description:
      'Verwandeln Sie jedes PNG- oder JPG-Foto direkt im Browser in eine druckfertige Lithophane-STL-Datei mit einstellbarer Dicke in mm.',
    keywords: ['lithophane generator', 'foto zu 3d druck stl', 'lithophane erstellen kostenlos'],
  },
  ja: {
    title: `無料オンライン リトファン作成ツール — 写真から3DプリントSTL生成 | ${SITE_NAME}`,
    description:
      'PNGやJPG写真をブラウザ上でローカル処理し、3Dプリント用リトファンSTLに変換。厚みをmm単位で調整して即ダウンロード。',
    keywords: ['リトファン 作成 無料', '写真 stl 変換', 'リトファン stl 生成'],
  },
  zh: {
    title: `免费在线 3D 浮雕照片灯（Lithophane）STL 生成器 | ${SITE_NAME}`,
    description:
      '浏览器本地将任意 PNG/JPG 照片转为可 3D 打印的 Lithophane 浮雕 STL 模型，支持毫米厚度调节与秒级导出。',
    keywords: ['3d浮雕照片生成器', '照片转stl', 'lithophane在线制作'],
  },
  es: {
    title: `Generador de Litofanías 3D Online Gratis — Foto a STL | ${SITE_NAME}`,
    description:
      'Convierte cualquier foto PNG o JPG en un archivo STL de litofanía listo para imprimir en 3D directamente en tu navegador.',
    keywords: ['generador de litofanias online', 'foto a stl 3d', 'hacer litofania 3d gratis'],
  },
  fr: {
    title: `Générateur de Lithophanie 3D Gratuit en Ligne — Photo vers STL | ${SITE_NAME}`,
    description:
      'Transformez vos photos PNG ou JPG en fichier STL de lithophanie imprimable en 3D directement dans votre navigateur.',
    keywords: ['generateur lithophanie en ligne', 'photo vers stl 3d', 'creer lithophanie gratuit'],
  },
};

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = (await params) as { locale: Locale };
  const meta = LITHO_META[locale] || LITHO_META.en;
  const languages: Record<string, string> = {};
  for (const loc of LOCALES) languages[loc] = absoluteLocaleUrl(loc, '/lithophane-maker');
  languages['x-default'] = absoluteLocaleUrl('en', '/lithophane-maker');

  return {
    title: meta.title,
    description: meta.description,
    keywords: meta.keywords,
    alternates: { canonical: absoluteLocaleUrl(locale, '/lithophane-maker'), languages },
  };
}

export default function LithophaneLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}

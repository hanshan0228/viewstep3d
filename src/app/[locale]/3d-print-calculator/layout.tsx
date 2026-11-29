import React from 'react';
import type { Metadata } from 'next';
import { LOCALES, SITE_NAME, absoluteLocaleUrl, type Locale } from '@/config/site';

const CALC_META: Record<Locale, { title: string; description: string; keywords: string[] }> = {
  en: {
    title: `3D Print Cost & Filament Calculator Free Online | ${SITE_NAME}`,
    description:
      'Free 3D print calculator. Estimate filament weight from volume, electricity cost, machine depreciation, and selling price in seconds.',
    keywords: [
      '3d print calculator',
      '3d print cost calculator',
      '3d print cost calculator free',
      'filament cost calculator',
      '3d print time and cost calculator',
      'resin 3d print cost calculator',
    ],
  },
  de: {
    title: `3D-Druck Kostenrechner & Filament-Rechner Kostenlos | ${SITE_NAME}`,
    description:
      'Kostenloser 3D-Druck-Kostenrechner: Filamentgewicht, Stromkosten, Maschinenverschleiß und Verkaufspreis sofort berechnen.',
    keywords: ['3d druck kostenrechner', 'filament rechner', '3d druck preis berechnen'],
  },
  ja: {
    title: `3Dプリント費用・フィラメント計算機 無料オンライン | ${SITE_NAME}`,
    description:
      '無料の3Dプリントコスト計算ツール。体積からフィラメント重量・電気代・造形原価・販売価格を瞬時に算出。',
    keywords: ['3dプリント 費用 計算', 'フィラメント 重量 計算', '3dプリンター コスト計算'],
  },
  zh: {
    title: `免费在线 3D 打印报价与耗材计算器 | ${SITE_NAME}`,
    description:
      '免费在线 3D 打印成本计算器，根据模型体积自动估算耗材克重、电费、设备折旧与建议报价。',
    keywords: ['3d打印报价计算器', '3d打印耗材计算', '3d打印成本估算'],
  },
  es: {
    title: `Calculadora de Costos de Impresión 3D Gratis Online | ${SITE_NAME}`,
    description:
      'Calcula gratis el peso de filamento, electricidad, desgaste de impresora y precio de venta de tus piezas 3D.',
    keywords: ['calculadora impresion 3d', 'calcular costo impresion 3d', 'calculadora filamento'],
  },
  fr: {
    title: `Calculateur de Coût d’Impression 3D Gratuit en Ligne | ${SITE_NAME}`,
    description:
      'Estimez gratuitement le poids de filament, l’électricité, l’amortissement machine et le prix de vente en quelques secondes.',
    keywords: ['calculateur cout impression 3d', 'calculateur filament 3d', 'prix impression 3d'],
  },
};

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = (await params) as { locale: Locale };
  const meta = CALC_META[locale] || CALC_META.en;
  const languages: Record<string, string> = {};
  for (const loc of LOCALES) languages[loc] = absoluteLocaleUrl(loc, '/3d-print-calculator');
  languages['x-default'] = absoluteLocaleUrl('en', '/3d-print-calculator');

  return {
    title: meta.title,
    description: meta.description,
    keywords: meta.keywords,
    alternates: { canonical: absoluteLocaleUrl(locale, '/3d-print-calculator'), languages },
  };
}

export default function CalculatorLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}

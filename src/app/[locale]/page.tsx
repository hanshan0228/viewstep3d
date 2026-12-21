import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { ShieldCheck, Cpu, Layers, Sparkles, ArrowRight } from 'lucide-react';
import {
  LOCALES,
  SITE_NAME,
  SITE_URL,
  absoluteLocaleUrl,
  localePath,
  type Locale,
} from '@/config/site';
import { getDictionary } from '@/config/i18n';
import { TOOLS } from '@/config/tools';
import { localizeTool } from '@/config/tools-i18n';
import { LazyModelViewer } from '@/components/viewer/LazyModelViewer';
import { JsonLd } from '@/components/seo/JsonLd';

const HOME_VALUE_PROPS: Record<Locale, Array<{ title: string; body: string }>> = {
  en: [
    {
      title: 'Zero-Upload CAD Privacy',
      body: 'Powered by Open CASCADE compiled to WebAssembly. Your proprietary .step and .stp drawings stay inside your browser tab.',
    },
    {
      title: 'Instant Format Conversion',
      body: 'Tessellate B-Rep STEP assemblies into 3D-printable STL, Wavefront OBJ, or web-ready GLB directly on your device.',
    },
    {
      title: 'AI 3D & Studio Rendering',
      body: 'Turn 2D photos into printable STL meshes or transform plain CAD viewports into studio-lit product renders in seconds.',
    },
  ],
  de: [
    {
      title: '100% Lokaler CAD-Datenschutz',
      body: 'Basierend auf Open CASCADE als WebAssembly. Ihre vertraulichen .step- und .stp-Konstruktionsdaten verlassen niemals Ihren Browser.',
    },
    {
      title: 'Sofortige Formatkonvertierung',
      body: 'Wandeln Sie B-Rep STEP-Baugruppen direkt auf Ihrem Gerät in 3D-druckbares STL, Wavefront OBJ oder webfertiges GLB um.',
    },
    {
      title: 'KI-3D & Studio-Rendering',
      body: 'Erstellen Sie aus 2D-Fotos druckbare STL-Modelle oder verwandeln Sie CAD-Ansichten in Sekunden in fotorealistische Produktrenderings.',
    },
  ],
  ja: [
    {
      title: 'サーバー送信なしのCADプライバシー',
      body: 'WebAssembly版 Open CASCADE により、機密性の高い .step・.stp 図面もブラウザ内だけで安全に処理されます。',
    },
    {
      title: '高速3Dフォーマット変換',
      body: 'B-Rep STEP アセンブリをデバイス上で直接3Dプリント用 STL、OBJ、Web用 GLB へテッセレーション変換できます。',
    },
    {
      title: 'AI 3D生成 & スタジオレンダリング',
      body: '2D写真から3Dプリント対応STLを生成したり、CAD画面を数秒でスタジオ品質の製品レンダリングへ仕上げられます。',
    },
  ],
  zh: [
    {
      title: '零上传本地 CAD 隐私保护',
      body: '基于编译为 WebAssembly 的 Open CASCADE 几何内核，你的机密 .step/.stp 工程图纸全程只在浏览器本地解析。',
    },
    {
      title: '即时 3D 格式转换',
      body: '在本地直接将 B-Rep STEP 装配体转为 3D 打印可用的 STL、Wavefront OBJ 或网页展示用 GLB。',
    },
    {
      title: 'AI 3D 建模与棚拍渲染',
      body: '数秒内将 2D 图片转为可打印 STL 模型，或将普通 CAD 视图一键渲染为电商级棚拍产品图。',
    },
  ],
  es: [
    {
      title: 'Privacidad CAD Sin Subidas',
      body: 'Impulsado por Open CASCADE en WebAssembly. Tus planos .step y .stp confidenciales permanecen siempre en tu navegador.',
    },
    {
      title: 'Conversión de Formatos al Instante',
      body: 'Convierte ensamblajes STEP B-Rep a STL listo para impresión 3D, OBJ o GLB directamente en tu dispositivo.',
    },
    {
      title: 'IA 3D y Renderizado de Estudio',
      body: 'Convierte fotos 2D en mallas STL imprimibles o transforma vistas CAD en renders de producto con iluminación de estudio.',
    },
  ],
  fr: [
    {
      title: 'Confidentialité CAO Sans Upload',
      body: 'Propulsé par Open CASCADE en WebAssembly. Vos fichiers .step et .stp confidentiels restent dans votre onglet navigateur.',
    },
    {
      title: 'Conversion de Formats Instantanée',
      body: 'Convertissez vos assemblages STEP B-Rep en STL imprimable en 3D, OBJ ou GLB directement sur votre appareil.',
    },
    {
      title: 'IA 3D et Rendu Studio',
      body: 'Transformez des photos 2D en modèles STL imprimables ou convertissez vos vues CAO en rendus produit de qualité studio.',
    },
  ],
};

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = (await params) as { locale: Locale };
  const dict = getDictionary(locale);
  const languages: Record<string, string> = {};
  for (const loc of LOCALES) {
    languages[loc] = absoluteLocaleUrl(loc, '/');
  }
  languages['x-default'] = absoluteLocaleUrl('en', '/');

  return {
    title: `${dict.hero.title} | ${SITE_NAME}`,
    description: dict.hero.subtitle,
    alternates: {
      canonical: absoluteLocaleUrl(locale, '/'),
      languages,
    },
    openGraph: {
      title: dict.hero.title,
      description: dict.hero.subtitle,
      url: absoluteLocaleUrl(locale, '/'),
      siteName: SITE_NAME,
      type: 'website',
    },
  };
}

export default async function HomePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = (await params) as { locale: Locale };
  const dict = getDictionary(locale);

  const schemas = [
    {
      '@context': 'https://schema.org',
      '@type': 'Organization',
      name: SITE_NAME,
      url: SITE_URL,
    },
    {
      '@context': 'https://schema.org',
      '@type': 'WebApplication',
      name: dict.hero.title,
      applicationCategory: 'DesignApplication',
      operatingSystem: 'Web Browser',
      offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
      description: dict.hero.subtitle,
      url: absoluteLocaleUrl(locale, '/'),
    },
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <JsonLd data={schemas} />

      {/* Hero */}
      <section className="mx-auto max-w-3xl text-center">
        <div className="inline-flex items-center gap-2 rounded-full border border-indigo-500/30 bg-indigo-500/10 px-3 py-1 text-xs font-medium text-indigo-700">
          <ShieldCheck className="h-3.5 w-3.5" />
          {dict.hero.badge}
        </div>
        <h1 className="mt-4 text-3xl font-bold tracking-tight text-slate-900 sm:text-5xl">
          {dict.hero.title}
        </h1>
        <p className="mt-4 text-base text-slate-600 sm:text-lg">
          {dict.hero.subtitle}
        </p>
      </section>

      {/* Interactive Viewer */}
      <section className="mt-8">
        <LazyModelViewer locale={locale} dict={dict} />
      </section>

      {/* Value Props */}
      <section className="mt-16 grid gap-6 md:grid-cols-3">
        {HOME_VALUE_PROPS[locale].map((prop, idx) => (
          <div key={prop.title} className="rounded-2xl border border-slate-200 bg-white p-6">
            {idx === 0 ? (
              <ShieldCheck className="h-6 w-6 text-emerald-600" />
            ) : idx === 1 ? (
              <Cpu className="h-6 w-6 text-indigo-600" />
            ) : (
              <Sparkles className="h-6 w-6 text-violet-400" />
            )}
            <h2 className="mt-3 text-lg font-semibold text-slate-900">{prop.title}</h2>
            <p className="mt-2 text-sm text-slate-600">{prop.body}</p>
          </div>
        ))}
      </section>

      {/* pSEO Tools Grid */}
      <section className="mt-16">
        <div className="flex items-center justify-between">
          <h2 className="flex items-center gap-2 text-2xl font-bold text-slate-900">
            <Layers className="h-5 w-5 text-indigo-600" />
            {dict.sections.relatedTitle}
          </h2>
        </div>
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {TOOLS.map((rawTool) => {
            const tool = localizeTool(rawTool, locale);
            return (
              <Link
                key={tool.slug}
                href={localePath(locale, `/${tool.slug}`)}
                className="group rounded-xl border border-slate-200 bg-white p-4 transition hover:border-indigo-500/60 hover:bg-white"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold uppercase tracking-wider text-indigo-600">
                    {tool.mode}
                  </span>
                  <ArrowRight className="h-4 w-4 text-zinc-600 transition group-hover:translate-x-0.5 group-hover:text-indigo-600" />
                </div>
                <h3 className="mt-2 text-sm font-semibold text-slate-900">
                  {tool.h1}
                </h3>
                <p className="mt-1 line-clamp-2 text-xs text-slate-600">
                  {tool.description}
                </p>
              </Link>
            );
          })}
        </div>
      </section>
    </div>
  );
}

'use client';

import React, { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { Check, Sparkles } from 'lucide-react';
import { LOCALES, localePath, type Locale } from '@/config/site';

interface PlanCopy {
  id: 'free' | 'starter' | 'pro' | 'studio';
  name: string;
  price: string;
  period: string;
  credits: string;
  features: string[];
  cta: string;
  highlight: boolean;
}

interface PricingCopy {
  heading: string;
  subheading: string;
  popular: string;
  plans: PlanCopy[];
}

const PRICING_COPY: Record<Locale, PricingCopy> = {
  en: {
    heading: 'Simple, Usage-Based Pricing',
    subheading:
      'Local STEP/STP viewing & conversion is 100% free forever. Only pay for cloud AI 3D generation and studio rendering.',
    popular: 'Popular',
    plans: [
      {
        id: 'free',
        name: 'Free CAD Tools',
        price: '$0',
        period: 'forever',
        credits: '20 signup AI credits',
        features: [
          'Unlimited local STEP, STP, STL, OBJ, GLB viewing',
          'Local STL/OBJ/GLB format conversion',
          'Assembly tree & mm/inch dimension inspector',
          '100% browser WebAssembly privacy (NDA safe)',
        ],
        cta: 'Use Free Tools',
        highlight: false,
      },
      {
        id: 'starter',
        name: 'Starter Pack',
        price: '$4.9',
        period: 'one-time',
        credits: '50 AI Credits (never expire)',
        features: [
          'Everything in Free',
          'Image-to-3D printable STL/GLB exports',
          'AI Studio Product Renders (4K PNG)',
          'Commercial usage license',
        ],
        cta: 'Buy Starter Pack',
        highlight: false,
      },
      {
        id: 'pro',
        name: 'Pro Studio',
        price: '$14.9',
        period: '/ month',
        credits: '300 AI Credits / month',
        features: [
          'Everything in Starter',
          'Priority GPU generation queue',
          'Watermark-free high-res STL, GLB & 4K renders',
          'Batch CAD conversion & R2 cloud history',
        ],
        cta: 'Upgrade to Pro',
        highlight: true,
      },
      {
        id: 'studio',
        name: 'Studio Annual',
        price: '$9.9',
        period: '/ mo (billed yearly)',
        credits: '1,000 AI Credits / month',
        features: [
          'Everything in Pro',
          'Highest volume AI 3D & render quota',
          'Early access to API & team share links',
          'Priority engineering support',
        ],
        cta: 'Go Studio Annual',
        highlight: false,
      },
    ],
  },
  zh: {
    heading: '透明按需的套餐定价',
    subheading:
      '本地 STEP/STP 看图与格式转换永久免费，仅在需要云端 AI 3D 生成与产品级渲染时使用积分。',
    popular: '最受欢迎',
    plans: [
      {
        id: 'free',
        name: '免费 CAD 工具',
        price: '$0',
        period: '永久免费',
        credits: '注册即赠 20 AI 积分',
        features: [
          '不限次数本地查看 STEP/STP/STL/OBJ/GLB',
          '本地 STL / OBJ / GLB 格式互转',
          '装配体树与毫米/英寸精确尺寸检查',
          '100% 浏览器 WebAssembly 本地隐私（NDA 安全）',
        ],
        cta: '免费使用工具',
        highlight: false,
      },
      {
        id: 'starter',
        name: 'Starter 体验包',
        price: '$4.9',
        period: '一次性购买',
        credits: '50 AI 积分（永不过期）',
        features: [
          '包含免费版全部功能',
          '图生 3D 可打印 STL / GLB 模型导出',
          'AI 产品级 4K 渲染图',
          '支持商业用途授权',
        ],
        cta: '购买 Starter 包',
        highlight: false,
      },
      {
        id: 'pro',
        name: 'Pro Studio',
        price: '$14.9',
        period: '/ 月',
        credits: '每月 300 AI 积分',
        features: [
          '包含 Starter 全部功能',
          '优先 GPU 生成队列',
          '无水印高清 STL / GLB 与 4K 渲染导出',
          '批量 CAD 转换与云端历史记录',
        ],
        cta: '升级到 Pro',
        highlight: true,
      },
      {
        id: 'studio',
        name: 'Studio 年付版',
        price: '$9.9',
        period: '/ 月（按年计费 $118.8）',
        credits: '每月 1,000 AI 积分',
        features: [
          '包含 Pro 全部功能',
          '超大额度 AI 3D 生成与渲染配额',
          '优先体验 API 与团队分享链接',
          '优先工程技术支持',
        ],
        cta: '选择 Studio 年付',
        highlight: false,
      },
    ],
  },
  de: {
    heading: 'Einfache, nutzungsbasierte Preise',
    subheading:
      'Lokale STEP/STP-Ansicht und Konvertierung sind dauerhaft kostenlos. Zahlen Sie nur für Cloud-KI-3D-Generierung.',
    popular: 'Beliebt',
    plans: [
      {
        id: 'free',
        name: 'Kostenlose CAD-Tools',
        price: '$0',
        period: 'dauerhaft',
        credits: '20 KI-Credits bei Anmeldung',
        features: [
          'Unbegrenzte lokale STEP/STP/STL/OBJ/GLB-Ansicht',
          'Lokale Konvertierung nach STL/OBJ/GLB',
          'Baugruppenbaum & mm/Zoll-Maßinspektor',
          '100% Browser-WebAssembly (DSGVO & NDA-sicher)',
        ],
        cta: 'Kostenlos nutzen',
        highlight: false,
      },
      {
        id: 'starter',
        name: 'Starter-Paket',
        price: '$4.9',
        period: 'einmalig',
        credits: '50 KI-Credits (verfallen nie)',
        features: [
          'Alles aus Free',
          'Bild-zu-3D druckbare STL/GLB-Exporte',
          'KI-Studio Produktrenderings (4K PNG)',
          'Kommerzielle Nutzungslizenz',
        ],
        cta: 'Starter-Paket kaufen',
        highlight: false,
      },
      {
        id: 'pro',
        name: 'Pro Studio',
        price: '$14.9',
        period: '/ Monat',
        credits: '300 KI-Credits / Monat',
        features: [
          'Alles aus Starter',
          'Priorisierte GPU-Warteschlange',
          'Wasserzeichenfreie STL, GLB & 4K-Renderings',
          'Stapel-Konvertierung & Cloud-Verlauf',
        ],
        cta: 'Auf Pro upgraden',
        highlight: true,
      },
      {
        id: 'studio',
        name: 'Studio Jahresabo',
        price: '$9.9',
        period: '/ Mon. (jährlich)',
        credits: '1.000 KI-Credits / Monat',
        features: [
          'Alles aus Pro',
          'Maximales KI-3D- und Render-Kontingent',
          'Früher Zugang zu API & Team-Links',
          'Priorisierter Engineering-Support',
        ],
        cta: 'Studio Annual wählen',
        highlight: false,
      },
    ],
  },
  ja: {
    heading: 'シンプルな従量・サブスク料金',
    subheading:
      'ローカルでのSTEP/STP閲覧・変換は永久無料です。クラウドAI 3D生成とスタジオレンダリングのみ課金されます。',
    popular: '人気',
    plans: [
      {
        id: 'free',
        name: '無料 CAD ツール',
        price: '$0',
        period: '永久無料',
        credits: '登録時 20 AIクレジット',
        features: [
          'STEP/STP/STL/OBJ/GLB の無制限ローカル閲覧',
          'ローカル STL / OBJ / GLB 形式変換',
          'アセンブリツリー＆mm/インチ寸法計測',
          '100% WebAssembly ローカル処理（NDA安全）',
        ],
        cta: '無料で使う',
        highlight: false,
      },
      {
        id: 'starter',
        name: 'スターターパック',
        price: '$4.9',
        period: '買い切り',
        credits: '50 AIクレジット（無期限）',
        features: [
          '無料プランの全機能',
          '画像から3Dプリント用 STL/GLB 出力',
          'AIスタジオ製品レンダリング (4K PNG)',
          '商用利用ライセンス',
        ],
        cta: 'スターターを購入',
        highlight: false,
      },
      {
        id: 'pro',
        name: 'Pro Studio',
        price: '$14.9',
        period: '/ 月',
        credits: '月間 300 AIクレジット',
        features: [
          'Starter の全機能',
          '優先 GPU 生成キュー',
          '透かしなし高解像度 STL・GLB・4K出力',
          '一括CAD変換＆クラウド履歴',
        ],
        cta: 'Pro にアップグレード',
        highlight: true,
      },
      {
        id: 'studio',
        name: 'Studio 年額プラン',
        price: '$9.9',
        period: '/ 月（年払い）',
        credits: '月間 1,000 AIクレジット',
        features: [
          'Pro の全機能',
          '大容量 AI 3D・レンダリング枠',
          'API・チーム共有リンク先行アクセス',
          '優先エンジニアリングサポート',
        ],
        cta: 'Studio 年額へ',
        highlight: false,
      },
    ],
  },
  es: {
    heading: 'Precios Simples Basados en Uso',
    subheading:
      'La visualización y conversión local de STEP/STP es 100% gratis para siempre. Solo paga por generación 3D con IA en la nube.',
    popular: 'Popular',
    plans: [
      {
        id: 'free',
        name: 'Herramientas CAD Gratis',
        price: '$0',
        period: 'para siempre',
        credits: '20 créditos IA al registrarse',
        features: [
          'Visor local ilimitado STEP, STP, STL, OBJ, GLB',
          'Conversión local a STL/OBJ/GLB',
          'Árbol de ensamblaje e inspector en mm/pulgadas',
          'Privacidad 100% WebAssembly (apto para NDA)',
        ],
        cta: 'Usar Gratis',
        highlight: false,
      },
      {
        id: 'starter',
        name: 'Pack Starter',
        price: '$4.9',
        period: 'pago único',
        credits: '50 Créditos IA (no caducan)',
        features: [
          'Todo lo de Free',
          'Imagen a 3D exportable en STL/GLB',
          'Renders de producto AI Studio (4K PNG)',
          'Licencia de uso comercial',
        ],
        cta: 'Comprar Starter',
        highlight: false,
      },
      {
        id: 'pro',
        name: 'Pro Studio',
        price: '$14.9',
        period: '/ mes',
        credits: '300 Créditos IA / mes',
        features: [
          'Todo lo de Starter',
          'Cola GPU prioritaria',
          'Exportación STL, GLB y renders 4K sin marca de agua',
          'Conversión por lotes e historial en la nube',
        ],
        cta: 'Mejorar a Pro',
        highlight: true,
      },
      {
        id: 'studio',
        name: 'Studio Anual',
        price: '$9.9',
        period: '/ mes (facturación anual)',
        credits: '1,000 Créditos IA / mes',
        features: [
          'Todo lo de Pro',
          'Máxima cuota de generación 3D y renders',
          'Acceso anticipado a API y enlaces de equipo',
          'Soporte técnico prioritario',
        ],
        cta: 'Elegir Studio Anual',
        highlight: false,
      },
    ],
  },
  fr: {
    heading: 'Tarification Simple à l’Usage',
    subheading:
      'La visualisation et conversion locale STEP/STP est 100% gratuite à vie. Payez uniquement pour la génération 3D IA dans le cloud.',
    popular: 'Populaire',
    plans: [
      {
        id: 'free',
        name: 'Outils CAO Gratuits',
        price: '$0',
        period: 'à vie',
        credits: '20 crédits IA offerts',
        features: [
          'Visualisation locale illimitée STEP, STP, STL, OBJ, GLB',
          'Conversion locale STL/OBJ/GLB',
          'Arborescence et mesures en mm/pouces',
          'Confidentialité 100% WebAssembly (sûr pour NDA)',
        ],
        cta: 'Utiliser Gratuitement',
        highlight: false,
      },
      {
        id: 'starter',
        name: 'Pack Starter',
        price: '$4.9',
        period: 'paiement unique',
        credits: '50 Crédits IA (sans expiration)',
        features: [
          'Tout ce qui est dans Gratuit',
          'Export STL/GLB imprimable depuis image',
          'Rendus produit AI Studio (4K PNG)',
          'Licence d’utilisation commerciale',
        ],
        cta: 'Acheter Starter',
        highlight: false,
      },
      {
        id: 'pro',
        name: 'Pro Studio',
        price: '$14.9',
        period: '/ mois',
        credits: '300 Crédits IA / mois',
        features: [
          'Tout ce qui est dans Starter',
          'File GPU prioritaire',
          'STL, GLB et rendus 4K sans filigrane',
          'Conversion par lots et historique cloud',
        ],
        cta: 'Passer à Pro',
        highlight: true,
      },
      {
        id: 'studio',
        name: 'Studio Annuel',
        price: '$9.9',
        period: '/ mois (facturation annuelle)',
        credits: '1 000 Crédits IA / mois',
        features: [
          'Tout ce qui est dans Pro',
          'Quota maximal IA 3D et rendus',
          'Accès anticipé API et partage équipe',
          'Support technique prioritaire',
        ],
        cta: 'Choisir Studio Annuel',
        highlight: false,
      },
    ],
  },
};

export default function PricingPage() {
  const params = useParams<{ locale?: string }>();
  const rawLocale = params?.locale || 'en';
  const locale: Locale = (LOCALES as readonly string[]).includes(rawLocale)
    ? (rawLocale as Locale)
    : 'en';
  const copy = PRICING_COPY[locale];

  const [activated, setActivated] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [loadingPlan, setLoadingPlan] = useState<string | null>(null);
  const [provider, setProvider] = useState<'waffo' | 'paypal'>('waffo');
  const [providers, setProviders] = useState<{ hasWaffo: boolean; hasPayPal: boolean }>({
    hasWaffo: false,
    hasPayPal: false,
  });

  useEffect(() => {
    const qs = new URLSearchParams(window.location.search);
    if (qs.get('canceled') === '1') {
      setErrorMsg('Checkout was canceled. You were not charged.');
    } else if (qs.get('error')) {
      setErrorMsg(`Payment could not be completed (${qs.get('error')}). Please try again.`);
    }

    fetch('/api/config/public')
      .then((r) => r.json())
      .then((d: { hasWaffo?: boolean; hasPayPal?: boolean }) => {
        const hasWaffo = Boolean(d?.hasWaffo);
        const hasPayPal = Boolean(d?.hasPayPal);
        setProviders({ hasWaffo, hasPayPal });
        if (!hasWaffo && hasPayPal) setProvider('paypal');
      })
      .catch(() => {});
  }, []);

  async function handleCheckout(planId: string) {
    if (planId === 'free') {
      window.location.href = localePath(locale, '/step-viewer');
      return;
    }
    if (loadingPlan) return;
    setLoadingPlan(planId);
    setErrorMsg(null);
    try {
      const res = await fetch('/api/billing/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ plan: planId, provider }),
      });
      if (res.status === 401) {
        const loginUrl = localePath(locale, '/login');
        const nextUrl = localePath(locale, '/pricing');
        window.location.href = `${loginUrl}?redirect=${encodeURIComponent(nextUrl)}`;
        return;
      }
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || 'Checkout initialization failed.');
        return;
      }
      if (data.checkoutUrl) {
        window.location.href = data.checkoutUrl;
        return;
      }
      setActivated(`Activated ${planId.toUpperCase()}! Current credits: ${data.credits}`);
    } catch {
      setErrorMsg('Network error starting checkout. Please try again.');
    } finally {
      setLoadingPlan(null);
    }
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
      <div className="mx-auto max-w-2xl text-center">
        <h1 className="text-3xl font-bold text-slate-900 sm:text-4xl">
          {copy.heading}
        </h1>
        <p className="mt-3 text-sm text-slate-600">{copy.subheading}</p>

        {providers.hasWaffo && providers.hasPayPal && (
          <div className="mt-5 inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white p-1 shadow-sm">
            <button
              type="button"
              onClick={() => setProvider('waffo')}
              className={`rounded-lg px-3.5 py-1.5 text-xs font-medium transition ${
                provider === 'waffo'
                  ? 'bg-indigo-600 text-white'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Cards / Apple Pay / Alipay / WeChat
            </button>
            <button
              type="button"
              onClick={() => setProvider('paypal')}
              className={`rounded-lg px-3.5 py-1.5 text-xs font-medium transition ${
                provider === 'paypal'
                  ? 'bg-indigo-600 text-white'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              PayPal
            </button>
          </div>
        )}

        {errorMsg && (
          <div className="mt-4 rounded-xl border border-amber-400/50 bg-amber-50 px-4 py-2 text-xs text-amber-800">
            {errorMsg}
          </div>
        )}
        {activated && (
          <div className="mt-4 rounded-xl border border-emerald-500/40 bg-emerald-50 px-4 py-2 text-xs text-emerald-700">
            {activated}
          </div>
        )}
      </div>

      <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        {copy.plans.map((p) => (
          <div
            key={p.id}
            className={`flex flex-col justify-between rounded-2xl border p-6 ${
              p.highlight
                ? 'border-indigo-500 bg-indigo-50/70 shadow-lg shadow-indigo-500/10'
                : 'border-slate-200 bg-white'
            }`}
          >
            <div>
              <div className="flex items-center justify-between">
                <h2 className="text-base font-semibold text-slate-900">{p.name}</h2>
                {p.highlight && (
                  <span className="rounded bg-indigo-600 px-2 py-0.5 text-[10px] font-bold uppercase text-white">
                    {copy.popular}
                  </span>
                )}
              </div>
              <p className="mt-3 text-3xl font-bold text-slate-900">
                {p.price}{' '}
                <span className="text-xs font-normal text-slate-600">{p.period}</span>
              </p>
              <p className="mt-1 text-xs font-medium text-indigo-600">{p.credits}</p>

              <ul className="mt-5 space-y-2.5 text-xs text-slate-700">
                {p.features.map((f, i) => (
                  <li key={i} className="flex gap-2">
                    <Check className="h-4 w-4 shrink-0 text-emerald-600" />
                    <span>{f}</span>
                  </li>
                ))}
              </ul>
            </div>

            <button
              onClick={() => handleCheckout(p.id)}
              disabled={loadingPlan !== null}
              className={`mt-6 flex w-full items-center justify-center gap-1.5 rounded-xl py-2.5 text-xs font-semibold transition disabled:opacity-60 ${
                p.highlight
                  ? 'bg-indigo-600 text-white hover:bg-indigo-500'
                  : 'border border-slate-300 bg-slate-100 text-slate-900 hover:bg-slate-200'
              }`}
            >
              {p.highlight && <Sparkles className="h-3.5 w-3.5" />}
              {loadingPlan === p.id ? 'Redirecting...' : p.cta}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

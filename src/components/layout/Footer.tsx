import React from 'react';
import Link from 'next/link';
import { localePath, LOCALES, LOCALE_NAMES, type Locale } from '@/config/site';
import type { Dictionary } from '@/config/i18n';
import { TOOLS } from '@/config/tools';

interface FooterProps {
  locale: Locale;
  dict: Dictionary;
}

export function Footer({ locale, dict }: FooterProps) {
  return (
    <footer className="border-t border-slate-200 bg-slate-50 py-12 text-sm text-slate-600">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 sm:px-6 md:grid-cols-4">
        <div>
          <p className="text-base font-semibold text-slate-900">ViewStep3D</p>
          <p className="mt-2 leading-relaxed">{dict.footer.tagline}</p>
          <div className="mt-4 flex flex-wrap gap-2">
            {LOCALES.map((loc) => (
              <Link
                key={loc}
                href={localePath(loc, '/')}
                className="rounded border border-slate-200 px-2 py-0.5 text-xs hover:border-zinc-600 hover:text-slate-950"
              >
                {LOCALE_NAMES[loc]}
              </Link>
            ))}
          </div>
        </div>

        <div>
          <p className="font-medium text-slate-900">{dict.footer.toolsHeading}</p>
          <ul className="mt-3 space-y-2">
            {TOOLS.slice(0, 6).map((t) => (
              <li key={t.slug}>
                <Link
                  href={localePath(locale, `/${t.slug}`)}
                  className="hover:text-slate-950"
                >
                  {t.h1}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <p className="font-medium text-slate-900">Converters</p>
          <ul className="mt-3 space-y-2">
            {TOOLS.slice(6, 12).map((t) => (
              <li key={t.slug}>
                <Link
                  href={localePath(locale, `/${t.slug}`)}
                  className="hover:text-slate-950"
                >
                  {t.h1}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <p className="font-medium text-slate-900">{dict.footer.aiHeading}</p>
          <ul className="mt-3 space-y-2">
            <li>
              <Link
                href={localePath(locale, '/ai/cad-ai')}
                className="hover:text-slate-950"
              >
                Parametric CAD AI
              </Link>
            </li>
            <li>
              <Link
                href={localePath(locale, '/ai/image-to-3d')}
                className="hover:text-slate-950"
              >
                {dict.nav.imageTo3d}
              </Link>
            </li>
            <li>
              <Link
                href={localePath(locale, '/ai/ai-render')}
                className="hover:text-slate-950"
              >
                {dict.nav.aiRender}
              </Link>
            </li>
            <li>
              <Link
                href={localePath(locale, '/3d-print-calculator')}
                className="hover:text-slate-950"
              >
                3D Print Cost Calculator
              </Link>
            </li>
            <li>
              <Link
                href={localePath(locale, '/lithophane-maker')}
                className="hover:text-slate-950"
              >
                Lithophane Maker
              </Link>
            </li>
            <li>
              <Link
                href={localePath(locale, '/svg-to-stl')}
                className="hover:text-slate-950"
              >
                SVG to STL Converter
              </Link>
            </li>
            <li>
              <Link
                href={localePath(locale, '/pricing')}
                className="hover:text-slate-950"
              >
                {dict.nav.pricing}
              </Link>
            </li>
            <li>
              <Link
                href={localePath(locale, '/blog')}
                className="hover:text-slate-950"
              >
                {dict.nav.blog}
              </Link>
            </li>
            <li>
              <a href="/llms.txt" className="hover:text-slate-950">
                llms.txt (AI Search)
              </a>
            </li>
            <li>
              <Link href={localePath(locale, '/contact')} className="hover:text-slate-950">
                Contact &amp; Support
              </Link>
            </li>
            <li>
              <Link
                href={localePath(locale, '/legal/privacy-policy')}
                className="hover:text-slate-950"
              >
                Privacy Policy
              </Link>
            </li>
            <li>
              <Link
                href={localePath(locale, '/legal/terms-of-service')}
                className="hover:text-slate-950"
              >
                Terms of Service
              </Link>
            </li>
            <li>
              <Link
                href={localePath(locale, '/legal/acceptable-use-policy')}
                className="hover:text-slate-950"
              >
                Acceptable Use Policy
              </Link>
            </li>
            <li>
              <Link
                href={localePath(locale, '/legal/refund-policy')}
                className="hover:text-slate-950"
              >
                Refund Policy
              </Link>
            </li>
            <li>
              <Link href={localePath(locale, '/contact#report')} className="hover:text-slate-950">
                Report Abuse
              </Link>
            </li>
          </ul>
        </div>
      </div>

      <div className="mx-auto mt-10 max-w-7xl border-t border-slate-200 px-4 pt-6 text-xs text-slate-500 sm:px-6">
        © {new Date().getFullYear()} ViewStep3D. Local WebAssembly CAD processing powered by Open CASCADE &amp; Three.js.
      </div>
    </footer>
  );
}

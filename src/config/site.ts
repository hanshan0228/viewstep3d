export const LOCALES = ['en', 'de', 'ja', 'zh', 'es', 'fr'] as const;
export type Locale = (typeof LOCALES)[number];

export const DEFAULT_LOCALE: Locale = 'en';

export const LOCALE_NAMES: Record<Locale, string> = {
  en: 'English',
  de: 'Deutsch',
  ja: '日本語',
  zh: '中文',
  es: 'Español',
  fr: 'Français',
};

export const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, '') || 'https://viewstep3d.com';

export const SITE_NAME = 'ViewStep3D';

export function isValidLocale(val: string): val is Locale {
  return (LOCALES as readonly string[]).includes(val);
}

export function localePath(locale: Locale, path: string): string {
  const clean = path.startsWith('/') ? path : `/${path}`;
  if (locale === DEFAULT_LOCALE) {
    return clean === '/' ? '/' : clean;
  }
  return clean === '/' ? `/${locale}` : `/${locale}${clean}`;
}

export function absoluteLocaleUrl(locale: Locale, path: string): string {
  const p = localePath(locale, path);
  return `${SITE_URL}${p === '/' ? '' : p}`;
}

/**
 * Generates metadata for pages that are currently authored only in English.
 * Non-English routes remain accessible for navigation but canonicalize to English
 * and carry noindex so Google never penalizes duplicate untranslated copies.
 */
export function buildEnglishOnlyMetadata(
  locale: Locale,
  path: string,
  title: string,
  description: string
) {
  const enUrl = absoluteLocaleUrl('en', path);
  return {
    title,
    description,
    alternates: { canonical: enUrl },
    ...(locale !== 'en' ? { robots: { index: false, follow: true } } : {}),
  };
}

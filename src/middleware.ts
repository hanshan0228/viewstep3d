import { NextRequest, NextResponse } from 'next/server';
import { DEFAULT_LOCALE, LOCALES } from '@/config/site';

export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const host = (req.headers.get('host') || req.nextUrl.hostname || '').toLowerCase();

  if (host === 'www.viewstep3d.com') {
    const target = req.nextUrl.clone();
    target.protocol = 'https:';
    target.hostname = 'viewstep3d.com';
    target.port = '';
    if (
      target.pathname === `/${DEFAULT_LOCALE}` ||
      target.pathname.startsWith(`/${DEFAULT_LOCALE}/`)
    ) {
      target.pathname = target.pathname.replace(new RegExp(`^/${DEFAULT_LOCALE}`), '') || '/';
    }
    return NextResponse.redirect(target, 308);
  }

  if (
    pathname.startsWith('/_next') ||
    pathname.startsWith('/api') ||
    pathname.startsWith('/wasm') ||
    pathname.startsWith('/workers') ||
    pathname === '/robots.txt' ||
    pathname === '/sitemap.xml' ||
    pathname === '/llms.txt' ||
    pathname === '/llms-full.txt' ||
    pathname.includes('.')
  ) {
    return NextResponse.next();
  }

  const hasLocalePrefix = LOCALES.some(
    (loc) => pathname === `/${loc}` || pathname.startsWith(`/${loc}/`)
  );

  if (hasLocalePrefix) {
    // Redirect /en/... to clean root path /... to avoid duplicate content
    if (pathname === `/${DEFAULT_LOCALE}` || pathname.startsWith(`/${DEFAULT_LOCALE}/`)) {
      const stripped = pathname.replace(new RegExp(`^/${DEFAULT_LOCALE}`), '') || '/';
      const url = req.nextUrl.clone();
      url.pathname = stripped;
      return NextResponse.redirect(url, 308);
    }
    // Redirect non-English prefixes on English-only pages (blog, legal, contact) to canonical English URL
    const withoutLocale = pathname.replace(/^\/(de|ja|zh|es|fr)(?=\/|$)/, '') || '/';
    if (
      withoutLocale === '/blog' ||
      withoutLocale.startsWith('/blog/') ||
      withoutLocale === '/contact' ||
      withoutLocale.startsWith('/legal/')
    ) {
      const url = req.nextUrl.clone();
      url.pathname = withoutLocale;
      return NextResponse.redirect(url, 308);
    }
    return NextResponse.next();
  }

  // Rewrite clean root paths to internal /[locale] route with default locale
  const url = req.nextUrl.clone();
  url.pathname = `/${DEFAULT_LOCALE}${pathname}`;
  return NextResponse.rewrite(url);
}

export const config = {
  matcher: ['/((?!_next|api|wasm|workers|.*\\..*).*)'],
};

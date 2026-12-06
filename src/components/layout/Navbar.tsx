'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Box, Sparkles, Globe, Coins } from 'lucide-react';
import { LOCALES, LOCALE_NAMES, localePath, type Locale } from '@/config/site';
import type { Dictionary } from '@/config/i18n';

interface NavbarProps {
  locale: Locale;
  dict: Dictionary;
}

export function Navbar({ locale, dict }: NavbarProps) {
  const pathname = usePathname() || '/';
  const [userState, setUserState] = useState<{
    email: string;
    credits: number;
    plan: string;
    role?: string;
  } | null>(null);
  const [hasLoginHint, setHasLoginHint] = useState(false);

  useEffect(() => {
    const hasHint = document.cookie
      .split(';')
      .some((part) => part.trim().startsWith('vs_logged_in=1'));
    if (!hasHint) return;
    setHasLoginHint(true);
    fetch('/api/auth/me?lite=1')
      .then((r) => r.json())
      .then((d) => {
        if (d?.user) {
          setUserState(d.user);
        } else {
          setHasLoginHint(false);
        }
      })
      .catch(() => {});
  }, []);

  const strippedPath =
    pathname.replace(new RegExp(`^/(${LOCALES.join('|')})(?=/|$)`), '') || '/';

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/90 backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6">
        <div className="flex items-center gap-6">
          <Link
            href={localePath(locale, '/')}
            className="flex items-center gap-2 font-semibold tracking-tight text-slate-900"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-600 text-white">
              <Box className="h-4 w-4" />
            </span>
            <span>ViewStep3D</span>
          </Link>

          <nav className="hidden items-center gap-5 text-sm text-slate-700 md:flex">
            <Link
              href={localePath(locale, '/step-viewer')}
              className="transition hover:text-slate-950"
            >
              {dict.nav.viewer}
            </Link>
            <Link
              href={localePath(locale, '/step-to-stl')}
              className="transition hover:text-slate-950"
            >
              {dict.nav.converter}
            </Link>
            <Link
              href={localePath(locale, '/ai/cad-ai')}
              className="flex items-center gap-1 text-emerald-600 transition hover:text-emerald-700"
            >
              <Sparkles className="h-3.5 w-3.5" />
              CAD AI
            </Link>
            <Link
              href={localePath(locale, '/ai/image-to-3d')}
              className="flex items-center gap-1 text-indigo-600 transition hover:text-indigo-700"
            >
              <Sparkles className="h-3.5 w-3.5" />
              {dict.nav.imageTo3d}
            </Link>
            <Link
              href={localePath(locale, '/ai/ai-render')}
              className="transition hover:text-slate-950"
            >
              {dict.nav.aiRender}
            </Link>
            <Link
              href={localePath(locale, '/blog')}
              className="transition hover:text-slate-950"
            >
              {dict.nav.blog}
            </Link>
            <Link
              href={localePath(locale, '/pricing')}
              className="transition hover:text-slate-950"
            >
              {dict.nav.pricing}
            </Link>
          </nav>
        </div>

        <div className="flex items-center gap-3">
          <div className="relative flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2 py-1 text-xs text-slate-700">
            <Globe className="h-3.5 w-3.5 text-slate-600" />
            <select
              aria-label="Language"
              value={locale}
              onChange={(e) => {
                const next = e.target.value as Locale;
                window.location.href = localePath(next, strippedPath);
              }}
              className="bg-transparent text-xs text-slate-800 focus:outline-none"
            >
              {LOCALES.map((loc) => (
                <option key={loc} value={loc} className="bg-white">
                  {LOCALE_NAMES[loc]}
                </option>
              ))}
            </select>
          </div>

          {userState ? (
            <div className="flex items-center gap-2">
              {userState.role === 'admin' && (
                <Link
                  href={localePath(locale, '/admin')}
                  className="rounded-lg border border-amber-500/40 bg-amber-500/10 px-2.5 py-1.5 text-xs font-semibold text-amber-700 hover:bg-amber-500/20"
                >
                  Admin
                </Link>
              )}
              <Link
                href={localePath(locale, '/dashboard')}
                className="flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-900 hover:bg-slate-100"
              >
                <Coins className="h-3.5 w-3.5 text-amber-600" />
                <span>{userState.credits}</span>
                <span className="rounded bg-indigo-600/30 px-1.5 py-0.5 text-[10px] font-bold uppercase text-indigo-700">
                  {userState.plan}
                </span>
              </Link>
            </div>
          ) : hasLoginHint ? (
            <Link
              href={localePath(locale, '/dashboard')}
              className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-900 transition hover:bg-slate-100"
            >
              Dashboard
            </Link>
          ) : (
            <Link
              href={localePath(locale, '/login')}
              className="rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-indigo-500"
            >
              Sign In
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}

'use client';

import { useEffect, useRef, useState } from 'react';
import Script from 'next/script';
import { usePathname } from 'next/navigation';
import {
  fetchPublicConfig,
  GA_MEASUREMENT_ID,
  isValidGaId,
} from '@/lib/analytics';

const SAFE_BUILD_GA_ID = isValidGaId(GA_MEASUREMENT_ID)
  ? GA_MEASUREMENT_ID.trim()
  : '';

export function GoogleAnalytics() {
  const pathname = usePathname();
  const [gaId, setGaId] = useState<string>(SAFE_BUILD_GA_ID);
  const configuredIdRef = useRef<string>('');

  useEffect(() => {
    if (SAFE_BUILD_GA_ID) return;
    fetchPublicConfig().then((cfg) => {
      const next = cfg.gaMeasurementId?.trim();
      if (isValidGaId(next)) setGaId(next);
    });
  }, []);

  useEffect(() => {
    if (!gaId) return;
    if (configuredIdRef.current !== gaId) {
      configuredIdRef.current = gaId;
      return;
    }
    const gtag = (window as unknown as { gtag?: (...args: unknown[]) => void })
      .gtag;
    if (typeof gtag === 'function') {
      gtag('config', gaId, { page_path: pathname });
    }
  }, [gaId, pathname]);

  if (!gaId) return null;

  return (
    <>
      <Script
        src={`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(gaId)}`}
        strategy="afterInteractive"
      />
      <Script id="viewstep3d-ga-init" strategy="afterInteractive">
        {`window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
gtag('js', new Date());
gtag('config', '${gaId}');`}
      </Script>
    </>
  );
}

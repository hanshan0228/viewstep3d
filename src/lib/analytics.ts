export const GA_MEASUREMENT_ID =
  process.env.NEXT_PUBLIC_GA_ID?.trim() || '';

export interface PublicConfig {
  affiliateQuoteUrl?: string;
  gaMeasurementId?: string;
}

const PUBLIC_CFG_KEY = 'vs_public_cfg';
const PUBLIC_CFG_TTL_MS = 10 * 60_000;
let inflightPublicCfg: Promise<PublicConfig> | null = null;

export function isValidGaId(id: string | undefined | null): id is string {
  return Boolean(id && /^G-[A-Z0-9]+$/i.test(id.trim()));
}

export function fetchPublicConfig(): Promise<PublicConfig> {
  if (typeof window === 'undefined') return Promise.resolve({});
  try {
    const raw = sessionStorage.getItem(PUBLIC_CFG_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as { data?: PublicConfig; ts?: number };
      if (parsed.data && parsed.ts && Date.now() - parsed.ts < PUBLIC_CFG_TTL_MS) {
        return Promise.resolve(parsed.data);
      }
    }
  } catch {}
  if (!inflightPublicCfg) {
    inflightPublicCfg = fetch('/api/config/public')
      .then((r) => (r.ok ? r.json() : {}))
      .then((d: PublicConfig) => {
        try {
          sessionStorage.setItem(
            PUBLIC_CFG_KEY,
            JSON.stringify({ data: d, ts: Date.now() })
          );
        } catch {}
        return d;
      })
      .catch(() => ({}))
      .finally(() => {
        inflightPublicCfg = null;
      });
  }
  return inflightPublicCfg;
}

export function trackEvent(
  name: string,
  params?: Record<string, string | number | boolean>
) {
  if (typeof window === 'undefined') return;
  const gtag = (window as unknown as { gtag?: (...args: unknown[]) => void })
    .gtag;
  if (typeof gtag === 'function') {
    gtag('event', name, params);
  }
}

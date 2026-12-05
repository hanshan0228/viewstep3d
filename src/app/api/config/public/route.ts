import { NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET() {
  const cfg = await db.getConfig();
  return NextResponse.json(
    {
      affiliateQuoteUrl:
        cfg.affiliateQuoteUrl || 'https://www.pcbway.com/rapid-prototyping/',
      gaMeasurementId: cfg.gaMeasurementId || '',
    },
    {
      headers: {
        'Cache-Control': 'public, max-age=300, s-maxage=3600, stale-while-revalidate=86400',
      },
    }
  );
}

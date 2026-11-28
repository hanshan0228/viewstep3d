import { NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET() {
  const cfg = await db.getConfig();
  return NextResponse.json({
    affiliateQuoteUrl:
      cfg.affiliateQuoteUrl || 'https://www.pcbway.com/rapid-prototyping/',
    hasWaffo: Boolean(cfg.waffoMerchantId && cfg.waffoPrivateKey),
    hasPayPal: Boolean(cfg.paypalClientId && cfg.paypalClientSecret),
    hasGoogleAuth: Boolean(
      process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET
    ),
  });
}

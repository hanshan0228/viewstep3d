import type { AppConfig } from './db';

export function getPayPalBaseUrl(mode: 'sandbox' | 'live'): string {
  return mode === 'live'
    ? 'https://api-m.paypal.com'
    : 'https://api-m.sandbox.paypal.com';
}

export async function getPayPalAccessToken(cfg: AppConfig): Promise<string> {
  const base = getPayPalBaseUrl(cfg.paypalMode);
  const auth = Buffer.from(
    `${cfg.paypalClientId}:${cfg.paypalClientSecret}`
  ).toString('base64');

  const res = await fetch(`${base}/v1/oauth2/token`, {
    method: 'POST',
    headers: {
      Authorization: `Basic ${auth}`,
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: 'grant_type=client_credentials',
  });

  if (!res.ok) {
    throw new Error(`PayPal OAuth failed (${res.status})`);
  }

  const data = (await res.json()) as { access_token?: string };
  if (!data.access_token) {
    throw new Error('PayPal access_token missing');
  }
  return data.access_token;
}

export async function createPayPalOrder(input: {
  cfg: AppConfig;
  orderId: string;
  plan: string;
  amountUsd: string;
  returnUrl: string;
  cancelUrl: string;
}): Promise<{ paypalOrderId: string; approveUrl: string }> {
  const base = getPayPalBaseUrl(input.cfg.paypalMode);
  const token = await getPayPalAccessToken(input.cfg);

  const res = await fetch(`${base}/v2/checkout/orders`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      intent: 'CAPTURE',
      purchase_units: [
        {
          reference_id: input.orderId,
          custom_id: input.orderId,
          description: `ViewStep3D - ${input.plan.toUpperCase()} Plan`,
          amount: {
            currency_code: 'USD',
            value: input.amountUsd,
          },
        },
      ],
      payment_source: {
        paypal: {
          experience_context: {
            brand_name: 'ViewStep3D',
            landing_page: 'LOGIN',
            user_action: 'PAY_NOW',
            return_url: input.returnUrl,
            cancel_url: input.cancelUrl,
          },
        },
      },
    }),
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`PayPal create order error (${res.status}): ${errText.slice(0, 200)}`);
  }

  const data = (await res.json()) as {
    id: string;
    links?: Array<{ rel: string; href: string }>;
  };

  const approveLink =
    data.links?.find((l) => l.rel === 'payer-action' || l.rel === 'approve')?.href;

  if (!approveLink) {
    throw new Error('PayPal approve URL missing');
  }

  return { paypalOrderId: data.id, approveUrl: approveLink };
}

export async function capturePayPalOrder(cfg: AppConfig, paypalOrderId: string) {
  const base = getPayPalBaseUrl(cfg.paypalMode);
  const token = await getPayPalAccessToken(cfg);

  const res = await fetch(`${base}/v2/checkout/orders/${paypalOrderId}/capture`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`PayPal capture failed (${res.status}): ${errText.slice(0, 200)}`);
  }

  return (await res.json()) as {
    id: string;
    status: string;
    purchase_units?: Array<{
      custom_id?: string;
      payments?: {
        captures?: Array<{ id: string; status: string }>;
      };
    }>;
  };
}

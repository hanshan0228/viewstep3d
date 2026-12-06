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
      amount?: { value?: string; currency_code?: string };
      payments?: {
        captures?: Array<{
          id: string;
          status: string;
          amount?: { value?: string; currency_code?: string };
        }>;
      };
    }>;
  };
}

export async function createPayPalProduct(cfg: AppConfig): Promise<string> {
  const base = getPayPalBaseUrl(cfg.paypalMode);
  const token = await getPayPalAccessToken(cfg);

  const res = await fetch(`${base}/v1/catalogs/products`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
      'PayPal-Request-Id': `viewstep3d_prod_${Date.now()}`,
    },
    body: JSON.stringify({
      name: 'ViewStep3D AI Studio',
      description: 'Browser-based 3D CAD viewer, converter, and AI 3D studio credits.',
      type: 'SERVICE',
      category: 'SOFTWARE',
      home_url: 'https://viewstep3d.com',
    }),
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`PayPal create product failed (${res.status}): ${errText.slice(0, 200)}`);
  }

  const data = (await res.json()) as { id?: string };
  if (!data.id) throw new Error('PayPal product id missing');
  return data.id;
}

export async function createPayPalBillingPlan(input: {
  cfg: AppConfig;
  productId: string;
  name: string;
  description: string;
  intervalUnit: 'MONTH' | 'YEAR';
  priceUsd: string;
}): Promise<string> {
  const base = getPayPalBaseUrl(input.cfg.paypalMode);
  const token = await getPayPalAccessToken(input.cfg);

  const res = await fetch(`${base}/v1/billing/plans`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
      'PayPal-Request-Id': `viewstep3d_plan_${input.intervalUnit}_${Date.now()}`,
    },
    body: JSON.stringify({
      product_id: input.productId,
      name: input.name,
      description: input.description,
      status: 'ACTIVE',
      billing_cycles: [
        {
          frequency: {
            interval_unit: input.intervalUnit,
            interval_count: 1,
          },
          tenure_type: 'REGULAR',
          sequence: 1,
          total_cycles: 0,
          pricing_scheme: {
            fixed_price: {
              value: input.priceUsd,
              currency_code: 'USD',
            },
          },
        },
      ],
      payment_preferences: {
        auto_bill_outstanding: true,
        setup_fee_failure_action: 'CONTINUE',
        payment_failure_threshold: 3,
      },
    }),
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`PayPal create plan failed (${res.status}): ${errText.slice(0, 200)}`);
  }

  const data = (await res.json()) as { id?: string };
  if (!data.id) throw new Error('PayPal plan id missing');
  return data.id;
}

export async function ensurePayPalSubscriptionPlans(cfg: AppConfig): Promise<{
  productId: string;
  proPlanId: string;
  studioPlanId: string;
  changed: boolean;
}> {
  let productId = cfg.paypalProductId;
  let proPlanId = cfg.paypalProPlanId;
  let studioPlanId = cfg.paypalStudioPlanId;
  let changed = false;

  if (!productId) {
    productId = await createPayPalProduct(cfg);
    changed = true;
  }

  if (!proPlanId) {
    proPlanId = await createPayPalBillingPlan({
      cfg,
      productId,
      name: 'ViewStep3D Pro Studio (Monthly)',
      description: '500 AI Credits per month + priority GPU queue & batch CAD tools',
      intervalUnit: 'MONTH',
      priceUsd: '14.90',
    });
    changed = true;
  }

  if (!studioPlanId) {
    studioPlanId = await createPayPalBillingPlan({
      cfg,
      productId,
      name: 'ViewStep3D Studio Annual',
      description: '1,000 AI Credits per month billed annually ($9.90/mo)',
      intervalUnit: 'YEAR',
      priceUsd: '118.80',
    });
    changed = true;
  }

  return { productId, proPlanId, studioPlanId, changed };
}

export async function createPayPalSubscription(input: {
  cfg: AppConfig;
  planId: string;
  customId: string;
  returnUrl: string;
  cancelUrl: string;
}): Promise<{ subscriptionId: string; approveUrl: string }> {
  const base = getPayPalBaseUrl(input.cfg.paypalMode);
  const token = await getPayPalAccessToken(input.cfg);

  const res = await fetch(`${base}/v1/billing/subscriptions`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
      'PayPal-Request-Id': `viewstep3d_sub_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
    },
    body: JSON.stringify({
      plan_id: input.planId,
      custom_id: input.customId,
      application_context: {
        brand_name: 'ViewStep3D',
        locale: 'en-US',
        shipping_preference: 'NO_SHIPPING',
        user_action: 'SUBSCRIBE_NOW',
        return_url: input.returnUrl,
        cancel_url: input.cancelUrl,
      },
    }),
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`PayPal create subscription failed (${res.status}): ${errText.slice(0, 200)}`);
  }

  const data = (await res.json()) as {
    id?: string;
    links?: Array<{ rel: string; href: string }>;
  };
  const approveLink = data.links?.find((l) => l.rel === 'approve')?.href;
  if (!data.id || !approveLink) {
    throw new Error('PayPal subscription approve URL missing');
  }
  return { subscriptionId: data.id, approveUrl: approveLink };
}

export async function getPayPalSubscription(cfg: AppConfig, subscriptionId: string) {
  const base = getPayPalBaseUrl(cfg.paypalMode);
  const token = await getPayPalAccessToken(cfg);

  const res = await fetch(`${base}/v1/billing/subscriptions/${subscriptionId}`, {
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`PayPal get subscription failed (${res.status}): ${errText.slice(0, 200)}`);
  }

  return (await res.json()) as {
    id: string;
    status: string;
    plan_id?: string;
    custom_id?: string;
  };
}

export async function cancelPayPalSubscription(
  cfg: AppConfig,
  subscriptionId: string,
  reason = 'User requested cancellation in dashboard'
): Promise<void> {
  const base = getPayPalBaseUrl(cfg.paypalMode);
  const token = await getPayPalAccessToken(cfg);
  const res = await fetch(
    `${base}/v1/billing/subscriptions/${encodeURIComponent(subscriptionId)}/cancel`,
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ reason }),
    }
  );
  if (!res.ok) {
    const errText = await res.text().catch(() => '');
    throw new Error(`PayPal cancel subscription failed (${res.status}): ${errText.slice(0, 200)}`);
  }
}

export async function verifyPayPalWebhookSignature(input: {
  cfg: AppConfig;
  headers: Headers;
  webhookEvent: unknown;
}): Promise<boolean> {
  if (!input.cfg.paypalWebhookId) return false;
  const base = getPayPalBaseUrl(input.cfg.paypalMode);
  const token = await getPayPalAccessToken(input.cfg);

  const res = await fetch(`${base}/v1/notifications/verify-webhook-signature`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      auth_algo: input.headers.get('paypal-auth-algo') || '',
      cert_url: input.headers.get('paypal-cert-url') || '',
      transmission_id: input.headers.get('paypal-transmission-id') || '',
      transmission_sig: input.headers.get('paypal-transmission-sig') || '',
      transmission_time: input.headers.get('paypal-transmission-time') || '',
      webhook_id: input.cfg.paypalWebhookId,
      webhook_event: input.webhookEvent,
    }),
  });

  if (!res.ok) return false;
  const data = (await res.json()) as { verification_status?: string };
  return data.verification_status === 'SUCCESS';
}

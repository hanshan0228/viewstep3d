'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { Shield, Save, Users, Coins, DollarSign, Cpu } from 'lucide-react';

interface AdminPayload {
  config: {
    openaiBaseUrl: string;
    openaiModel: string;
    openaiImageModel: string;
    openaiApiKeyMasked: string;
    falApiKeyMasked: string;
    tripoApiKeyMasked: string;
    paypalClientId: string;
    paypalClientSecretMasked: string;
    paypalMode: 'sandbox' | 'live';
    paypalProductId?: string;
    paypalProPlanId?: string;
    paypalStudioPlanId?: string;
    paypalWebhookId?: string;
    waffoMerchantId?: string;
    waffoPrivateKeyMasked?: string;
    waffoEnv?: 'test' | 'prod';
    waffoStarterProductId?: string;
    waffoProProductId?: string;
    waffoStudioProductId?: string;
    waffoWebhookPublicKeyMasked?: string;
    hasWaffo?: boolean;
    hasOpenAiKey: boolean;
    hasFalKey: boolean;
    hasTripoKey: boolean;
    hasPayPal: boolean;
    affiliateQuoteUrl?: string;
  };
  stats: {
    totalUsers: number;
    proUsers: number;
    totalJobs: number;
    totalRevenueUsd: string;
  };
  users: Array<{
    id: string;
    email: string;
    name: string;
    role: string;
    plan: string;
    credits: number;
  }>;
}

export default function AdminPage() {
  const [data, setData] = useState<AdminPayload | null>(null);
  const [forbidden, setForbidden] = useState(false);
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState<string | null>(null);

  const [openaiBaseUrl, setOpenaiBaseUrl] = useState('https://api.openai.com/v1');
  const [openaiModel, setOpenaiModel] = useState('gpt-5');
  const [openaiImageModel, setOpenaiImageModel] = useState('gpt-image-1');
  const [openaiApiKey, setOpenaiApiKey] = useState('');
  const [falApiKey, setFalApiKey] = useState('');
  const [tripoApiKey, setTripoApiKey] = useState('');
  const [paypalClientId, setPaypalClientId] = useState('');
  const [paypalClientSecret, setPaypalClientSecret] = useState('');
  const [paypalMode, setPaypalMode] = useState<'sandbox' | 'live'>('sandbox');
  const [paypalProPlanId, setPaypalProPlanId] = useState('');
  const [paypalStudioPlanId, setPaypalStudioPlanId] = useState('');
  const [paypalWebhookId, setPaypalWebhookId] = useState('');
  const [provisioningPayPal, setProvisioningPayPal] = useState(false);
  const [provisioningWaffo, setProvisioningWaffo] = useState(false);
  const [waffoMerchantId, setWaffoMerchantId] = useState('');
  const [waffoPrivateKey, setWaffoPrivateKey] = useState('');
  const [waffoEnv, setWaffoEnv] = useState<'test' | 'prod'>('test');
  const [waffoStarterProductId, setWaffoStarterProductId] = useState('');
  const [waffoProProductId, setWaffoProProductId] = useState('');
  const [waffoStudioProductId, setWaffoStudioProductId] = useState('');
  const [waffoWebhookPublicKey, setWaffoWebhookPublicKey] = useState('');
  const [affiliateQuoteUrl, setAffiliateQuoteUrl] = useState('');

  async function loadAdmin() {
    setLoading(true);
    try {
      const res = await fetch('/api/admin/config');
      if (res.status === 403 || res.status === 401) {
        setForbidden(true);
        return;
      }
      const json = (await res.json()) as AdminPayload;
      setData(json);
      setOpenaiBaseUrl(json.config.openaiBaseUrl);
      setOpenaiModel(json.config.openaiModel);
      setOpenaiImageModel(json.config.openaiImageModel);
      setPaypalClientId(json.config.paypalClientId || '');
      setPaypalMode(json.config.paypalMode || 'sandbox');
      setPaypalProPlanId(json.config.paypalProPlanId || '');
      setPaypalStudioPlanId(json.config.paypalStudioPlanId || '');
      setPaypalWebhookId(json.config.paypalWebhookId || '');
      setWaffoMerchantId(json.config.waffoMerchantId || '');
      setWaffoEnv(json.config.waffoEnv || 'test');
      setWaffoStarterProductId(json.config.waffoStarterProductId || '');
      setWaffoProProductId(json.config.waffoProProductId || '');
      setWaffoStudioProductId(json.config.waffoStudioProductId || '');
      setAffiliateQuoteUrl(json.config.affiliateQuoteUrl || '');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadAdmin();
  }, []);

  async function handleSaveConfig(e: React.FormEvent) {
    e.preventDefault();
    setMsg(null);
    const res = await fetch('/api/admin/config', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        openaiBaseUrl,
        openaiModel,
        openaiImageModel,
        openaiApiKey: openaiApiKey || undefined,
        falApiKey: falApiKey || undefined,
        tripoApiKey: tripoApiKey || undefined,
        paypalClientId: paypalClientId || undefined,
        paypalClientSecret: paypalClientSecret || undefined,
        paypalMode,
        paypalProPlanId,
        paypalStudioPlanId,
        paypalWebhookId,
        waffoMerchantId: waffoMerchantId || undefined,
        waffoPrivateKey: waffoPrivateKey || undefined,
        waffoEnv,
        waffoStarterProductId,
        waffoProProductId,
        waffoStudioProductId,
        waffoWebhookPublicKey: waffoWebhookPublicKey || undefined,
        affiliateQuoteUrl: affiliateQuoteUrl || undefined,
      }),
    });
    if (res.ok) {
      setMsg('AI & Payment configuration saved.');
      setOpenaiApiKey('');
      setFalApiKey('');
      setTripoApiKey('');
      setPaypalClientSecret('');
      setWaffoPrivateKey('');
      setWaffoWebhookPublicKey('');
      loadAdmin();
    }
  }

  async function grantCredits(userId: string, addCredits: number, plan?: string) {
    const res = await fetch('/api/admin/users', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId, addCredits, plan }),
    });
    if (res.ok) {
      setMsg('Updated user quota/plan.');
      loadAdmin();
    }
  }

  if (loading) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-16 text-center text-sm text-slate-600">
        Loading Admin Console...
      </div>
    );
  }

  if (forbidden || !data) {
    return (
      <div className="mx-auto max-w-md px-4 py-16 text-center">
        <div className="rounded-2xl border border-slate-200 bg-white p-8">
          <Shield className="mx-auto h-8 w-8 text-amber-600" />
          <h1 className="mt-3 text-xl font-bold text-slate-900">Admin Access Required</h1>
          <p className="mt-2 text-xs text-slate-600">
            The first registered account automatically receives Admin privileges. Please sign in with your admin account.
          </p>
          <Link
            href="/login"
            className="mt-5 inline-block rounded-xl bg-indigo-600 px-5 py-2 text-xs font-semibold text-white"
          >
            Go to Sign In
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Admin Control Center</h1>
          <p className="text-sm text-slate-600">
            Configure OpenAI / 3D AI providers, inspect revenue, and manage user quotas.
          </p>
        </div>
        <span className="rounded-lg bg-amber-500/20 px-3 py-1 text-xs font-semibold text-amber-700">
          ADMIN
        </span>
      </div>

      {msg && (
        <div className="mt-4 rounded-xl border border-emerald-500/40 bg-emerald-50 px-4 py-2 text-xs text-emerald-700">
          {msg}
        </div>
      )}

      {/* Stats */}
      <div className="mt-6 grid gap-4 sm:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <Users className="h-4 w-4 text-indigo-600" />
          <p className="mt-2 text-2xl font-bold text-slate-900">{data.stats.totalUsers}</p>
          <p className="text-xs text-slate-600">Total Users</p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <Shield className="h-4 w-4 text-emerald-600" />
          <p className="mt-2 text-2xl font-bold text-slate-900">{data.stats.proUsers}</p>
          <p className="text-xs text-slate-600">Pro / Studio Members</p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <Cpu className="h-4 w-4 text-violet-400" />
          <p className="mt-2 text-2xl font-bold text-slate-900">{data.stats.totalJobs}</p>
          <p className="text-xs text-slate-600">AI Jobs</p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <DollarSign className="h-4 w-4 text-amber-600" />
          <p className="mt-2 text-2xl font-bold text-slate-900">${data.stats.totalRevenueUsd}</p>
          <p className="text-xs text-slate-600">Total Revenue</p>
        </div>
      </div>

      {/* AI Provider Config Form */}
      <form
        onSubmit={handleSaveConfig}
        className="mt-8 space-y-4 rounded-2xl border border-slate-200 bg-white p-6"
      >
        <h2 className="text-base font-semibold text-slate-900">
          AI Model &amp; API Key Configuration
        </h2>

        <div className="grid gap-4 md:grid-cols-2">
          <div>
            <label className="block text-xs text-slate-600">
              OpenAI / Compatible Base URL
            </label>
            <input
              type="url"
              value={openaiBaseUrl}
              onChange={(e) => setOpenaiBaseUrl(e.target.value)}
              className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900"
            />
          </div>

          <div>
            <label className="block text-xs text-slate-600">
              OpenAI API Key{' '}
              {data.config.hasOpenAiKey && (
                <span className="text-emerald-600">
                  (Active: {data.config.openaiApiKeyMasked})
                </span>
              )}
            </label>
            <input
              type="password"
              placeholder="sk-... (leave blank to keep existing)"
              value={openaiApiKey}
              onChange={(e) => setOpenaiApiKey(e.target.value)}
              className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900"
            />
          </div>

          <div>
            <label className="block text-xs text-slate-600">
              CAD / Text Model ID (e.g. gpt-4.1, gpt-5-mini, gpt-5)
            </label>
            <input
              type="text"
              value={openaiModel}
              onChange={(e) => setOpenaiModel(e.target.value)}
              className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900"
            />
          </div>

          <div>
            <label className="block text-xs text-slate-600">
              Image Render Model ID
            </label>
            <input
              type="text"
              value={openaiImageModel}
              onChange={(e) => setOpenaiImageModel(e.target.value)}
              className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900"
            />
          </div>

          <div>
            <label className="block text-xs text-slate-600">
              fal.ai API Key (Trellis / Hunyuan3D){' '}
              {data.config.hasFalKey && (
                <span className="text-emerald-600">({data.config.falApiKeyMasked})</span>
              )}
            </label>
            <input
              type="password"
              placeholder="Optional"
              value={falApiKey}
              onChange={(e) => setFalApiKey(e.target.value)}
              className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900"
            />
          </div>

          <div>
            <label className="block text-xs text-slate-600">
              Tripo3D API Key{' '}
              {data.config.hasTripoKey && (
                <span className="text-emerald-600">({data.config.tripoApiKeyMasked})</span>
              )}
            </label>
            <input
              type="password"
              placeholder="Optional"
              value={tripoApiKey}
              onChange={(e) => setTripoApiKey(e.target.value)}
              className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
          <div>
            <h3 className="text-sm font-semibold text-slate-900">
              Waffo.ai (Pancake MoR) Payment Configuration{' '}
              {data.config.hasWaffo && (
                <span className="ml-2 rounded bg-emerald-500/20 px-2 py-0.5 text-[10px] text-emerald-700">
                  ACTIVE ({(data.config.waffoEnv || 'test').toUpperCase()})
                </span>
              )}
            </h3>
            <p className="text-[11px] text-slate-500">
              Webhook URL: <code className="text-indigo-600">/api/webhooks/waffo</code> (Select Raw payload format in Waffo Dashboard)
            </p>
          </div>
          {data.config.hasWaffo && (
            <button
              type="button"
              disabled={provisioningWaffo}
              onClick={async () => {
                setProvisioningWaffo(true);
                setMsg(null);
                try {
                  const res = await fetch('/api/admin/waffo/provision', { method: 'POST' });
                  const json = (await res.json()) as {
                    ok?: boolean;
                    error?: string;
                    starterProductId?: string;
                    proProductId?: string;
                    studioProductId?: string;
                  };
                  if (res.ok && json.ok) {
                    setMsg(
                      `Waffo Products synced: Starter (${json.starterProductId}), Pro (${json.proProductId}), Studio (${json.studioProductId})`
                    );
                    loadAdmin();
                  } else {
                    setMsg(json.error || 'Failed to sync Waffo products');
                  }
                } finally {
                  setProvisioningWaffo(false);
                }
              }}
              className="rounded-lg border border-indigo-200 bg-indigo-50 px-3 py-1.5 text-xs font-medium text-indigo-700 hover:bg-indigo-100 disabled:opacity-50"
            >
              {provisioningWaffo ? 'Syncing Products...' : 'Auto-Sync Waffo Products'}
            </button>
          )}
        </div>
        <div className="grid gap-4 md:grid-cols-3">
          <div>
            <label className="block text-xs text-slate-600">Waffo Environment</label>
            <select
              value={waffoEnv}
              onChange={(e) => setWaffoEnv(e.target.value as 'test' | 'prod')}
              className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900"
            >
              <option value="test">Test (Sandbox)</option>
              <option value="prod">Prod (Live)</option>
            </select>
          </div>
          <div>
            <label className="block text-xs text-slate-600">Merchant ID (MER_...)</label>
            <input
              type="text"
              placeholder="MER_xxx"
              value={waffoMerchantId}
              onChange={(e) => setWaffoMerchantId(e.target.value)}
              className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900"
            />
          </div>
          <div>
            <label className="block text-xs text-slate-600">
              RSA Private Key (PEM){' '}
              {data.config.waffoPrivateKeyMasked && (
                <span className="text-emerald-600">({data.config.waffoPrivateKeyMasked})</span>
              )}
            </label>
            <input
              type="password"
              placeholder="-----BEGIN PRIVATE KEY-----..."
              value={waffoPrivateKey}
              onChange={(e) => setWaffoPrivateKey(e.target.value)}
              className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900"
            />
          </div>
          <div>
            <label className="block text-xs text-slate-600">Starter Product ID ($4.9)</label>
            <input
              type="text"
              placeholder="PROD_xxx"
              value={waffoStarterProductId}
              onChange={(e) => setWaffoStarterProductId(e.target.value)}
              className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900"
            />
          </div>
          <div>
            <label className="block text-xs text-slate-600">Pro Product ID ($14.9/mo)</label>
            <input
              type="text"
              placeholder="PROD_xxx"
              value={waffoProProductId}
              onChange={(e) => setWaffoProProductId(e.target.value)}
              className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900"
            />
          </div>
          <div>
            <label className="block text-xs text-slate-600">Studio Product ID ($9.9/mo yr)</label>
            <input
              type="text"
              placeholder="PROD_xxx"
              value={waffoStudioProductId}
              onChange={(e) => setWaffoStudioProductId(e.target.value)}
              className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900"
            />
          </div>
          <div className="md:col-span-3">
            <label className="block text-xs text-slate-600">
              Waffo Webhook Public Key (PEM / Base64){' '}
              {data.config.waffoWebhookPublicKeyMasked && (
                <span className="text-emerald-600">({data.config.waffoWebhookPublicKeyMasked})</span>
              )}
            </label>
            <input
              type="password"
              placeholder="Leave blank to use built-in Waffo key or keep existing"
              value={waffoWebhookPublicKey}
              onChange={(e) => setWaffoWebhookPublicKey(e.target.value)}
              className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
          <h3 className="text-sm font-semibold text-slate-900">
            PayPal Checkout &amp; Subscriptions{' '}
            {data.config.hasPayPal && (
              <span className="ml-2 rounded bg-emerald-500/20 px-2 py-0.5 text-[10px] text-emerald-700">
                ACTIVE ({data.config.paypalMode.toUpperCase()})
              </span>
            )}
          </h3>
          {data.config.hasPayPal && (
            <button
              type="button"
              disabled={provisioningPayPal}
              onClick={async () => {
                setProvisioningPayPal(true);
                setMsg(null);
                try {
                  const res = await fetch('/api/admin/paypal/provision', { method: 'POST' });
                  const json = (await res.json()) as { ok?: boolean; error?: string; proPlanId?: string; studioPlanId?: string };
                  if (res.ok && json.ok) {
                    setMsg(`PayPal Subscription Plans ready: Pro (${json.proPlanId}), Studio (${json.studioPlanId})`);
                    loadAdmin();
                  } else {
                    setMsg(json.error || 'Failed to provision PayPal plans');
                  }
                } finally {
                  setProvisioningPayPal(false);
                }
              }}
              className="rounded-lg border border-indigo-200 bg-indigo-50 px-3 py-1.5 text-xs font-medium text-indigo-700 hover:bg-indigo-100 disabled:opacity-50"
            >
              {provisioningPayPal ? 'Creating Plans...' : 'Auto-Create Pro & Studio Plans'}
            </button>
          )}
        </div>
        <div className="grid gap-4 md:grid-cols-3">
          <div>
            <label className="block text-xs text-slate-600">PayPal Mode</label>
            <select
              value={paypalMode}
              onChange={(e) => setPaypalMode(e.target.value as 'sandbox' | 'live')}
              className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900"
            >
              <option value="sandbox">Sandbox (Testing)</option>
              <option value="live">Live (Production)</option>
            </select>
          </div>
          <div>
            <label className="block text-xs text-slate-600">PayPal Client ID</label>
            <input
              type="text"
              placeholder="AZDx..."
              value={paypalClientId}
              onChange={(e) => setPaypalClientId(e.target.value)}
              className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900"
            />
          </div>
          <div>
            <label className="block text-xs text-slate-600">
              PayPal Client Secret{' '}
              {data.config.paypalClientSecretMasked && (
                <span className="text-emerald-600">
                  ({data.config.paypalClientSecretMasked})
                </span>
              )}
            </label>
            <input
              type="password"
              placeholder="Leave blank to keep existing"
              value={paypalClientSecret}
              onChange={(e) => setPaypalClientSecret(e.target.value)}
              className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900"
            />
          </div>
          <div>
            <label className="block text-xs text-slate-600">Pro Monthly Plan ID ($14.90/mo)</label>
            <input
              type="text"
              placeholder="P-... (auto-created if empty)"
              value={paypalProPlanId}
              onChange={(e) => setPaypalProPlanId(e.target.value)}
              className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900"
            />
          </div>
          <div>
            <label className="block text-xs text-slate-600">Studio Annual Plan ID ($118.80/yr)</label>
            <input
              type="text"
              placeholder="P-... (auto-created if empty)"
              value={paypalStudioPlanId}
              onChange={(e) => setPaypalStudioPlanId(e.target.value)}
              className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900"
            />
          </div>
          <div>
            <label className="block text-xs text-slate-600">PayPal Webhook ID</label>
            <input
              type="text"
              placeholder="Webhook ID for /api/billing/paypal/webhook"
              value={paypalWebhookId}
              onChange={(e) => setPaypalWebhookId(e.target.value)}
              className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs text-slate-600">
            B2B CNC / 3D Print Affiliate Quote URL
          </label>
          <input
            type="url"
            placeholder="https://www.pcbway.com/rapid-prototyping/"
            value={affiliateQuoteUrl}
            onChange={(e) => setAffiliateQuoteUrl(e.target.value)}
            className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900"
          />
        </div>

        <button
          type="submit"
          className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-xs font-semibold text-white hover:bg-indigo-500"
        >
          <Save className="h-4 w-4" />
          Save Configuration
        </button>
      </form>

      {/* Users Table */}
      <div className="mt-8 rounded-2xl border border-slate-200 bg-white p-6">
        <h2 className="text-base font-semibold text-slate-900">User Management</h2>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-200 text-slate-600">
              <tr>
                <th className="py-2">Email</th>
                <th className="py-2">Role</th>
                <th className="py-2">Plan</th>
                <th className="py-2">Credits</th>
                <th className="py-2">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 text-slate-800">
              {data.users.map((u) => (
                <tr key={u.id}>
                  <td className="py-2.5">{u.email}</td>
                  <td className="py-2.5 uppercase text-amber-700">{u.role}</td>
                  <td className="py-2.5 uppercase">{u.plan}</td>
                  <td className="py-2.5 font-mono">{u.credits}</td>
                  <td className="py-2.5 space-x-2">
                    <button
                      onClick={() => grantCredits(u.id, 50)}
                      className="inline-flex items-center gap-1 rounded border border-slate-300 px-2 py-1 hover:bg-slate-100"
                    >
                      <Coins className="h-3 w-3 text-amber-600" /> +50
                    </button>
                    <button
                      onClick={() => grantCredits(u.id, 300, 'pro')}
                      className="rounded border border-indigo-500/50 px-2 py-1 text-indigo-700 hover:bg-indigo-500/20"
                    >
                      Set Pro
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

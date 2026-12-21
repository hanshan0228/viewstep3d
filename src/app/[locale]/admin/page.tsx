'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import {
  Activity,
  AlertCircle,
  CheckCircle2,
  Coins,
  Cpu,
  CreditCard,
  DollarSign,
  Eye,
  LayoutDashboard,
  RefreshCw,
  RotateCcw,
  Save,
  Search,
  Settings,
  Shield,
  Sliders,
  Users,
  X,
  Zap,
} from 'lucide-react';

type TabKey = 'overview' | 'users' | 'jobs' | 'billing' | 'settings';
type BillingSubTab = 'orders' | 'subscriptions' | 'ledger';
type PlanType = 'free' | 'starter' | 'pro' | 'studio';

interface AdminUserRow {
  id: string;
  email: string;
  name: string;
  role: 'user' | 'admin' | string;
  plan: PlanType | string;
  monthlyCredits: number;
  topupCredits: number;
  credits: number;
  createdAt: number;
}

interface AdminJobRow {
  id: string;
  userId: string;
  userEmail: string;
  jobType: string;
  provider: string;
  status: string;
  prompt: string;
  costCredits: number;
  previewUrl: string;
  refunded: boolean;
  createdAt: number;
  updatedAt: number;
}

interface AdminOrderRow {
  id: string;
  userId: string;
  userEmail: string;
  plan: string;
  amountCents: number;
  currency: string;
  status: string;
  externalEventId: string;
  createdAt: number;
  paidAt: number | null;
}

interface AdminSubRow {
  id: string;
  userId: string;
  userEmail: string;
  plan: string;
  status: string;
  provider: string;
  externalSubId: string;
  cancelAtPeriodEnd: boolean;
  currentPeriodStart: number;
  currentPeriodEnd: number;
  createdAt: number;
}

interface AdminLedgerRow {
  id: string;
  userId: string;
  userEmail: string;
  delta: number;
  bucket: string;
  balanceAfter: number;
  reason: string;
  refId: string;
  createdAt: number;
}

interface AdminPayload {
  currentAdminId?: string;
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
    waffoWebhookPublicKeyMasked?: string;
    hasWaffoWebhookPublicKey?: boolean;
    waffoEnv?: 'test' | 'prod';
    waffoStarterProductId?: string;
    waffoProProductId?: string;
    waffoStudioProductId?: string;
    hasWaffo?: boolean;
    hasOpenAiKey: boolean;
    hasFalKey: boolean;
    hasTripoKey: boolean;
    hasPayPal: boolean;
    affiliateQuoteUrl?: string;
    gaMeasurementId?: string;
  };
  stats: {
    totalUsers: number;
    proUsers: number;
    newUsers7d?: number;
    totalJobs: number;
    completedJobs?: number;
    failedJobs?: number;
    processingJobs?: number;
    totalRevenueUsd: string;
    paidOrders?: number;
    activeSubscriptions?: number;
    totalCreditsSpent?: number;
  };
  users: AdminUserRow[];
  jobs?: AdminJobRow[];
  orders?: AdminOrderRow[];
  subscriptions?: AdminSubRow[];
  ledger?: AdminLedgerRow[];
}

interface UserDetailPayload {
  user: AdminUserRow & { updatedAt: number };
  jobs: Array<{
    id: string;
    jobType: string;
    provider: string;
    status: string;
    prompt?: string;
    costCredits: number;
    createdAt: number;
  }>;
  orders: Array<{
    id: string;
    plan: string;
    amountCents: number;
    currency: string;
    status: string;
    createdAt: number;
  }>;
  subscriptions: Array<{
    id: string;
    plan: string;
    status: string;
    provider: string;
    cancelAtPeriodEnd: boolean;
    currentPeriodEnd: number;
  }>;
  ledger: Array<{
    id: string;
    delta: number;
    bucket: string;
    balanceAfter: number;
    reason: string;
    refId?: string;
    createdAt: number;
  }>;
}

interface BannerNotice {
  type: 'success' | 'error';
  text: string;
}

function fmtDate(ts?: number | null): string {
  if (!ts) return '—';
  const d = new Date(ts);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function statusBadgeClass(status: string): string {
  switch (status) {
    case 'completed':
    case 'paid':
    case 'active':
      return 'bg-emerald-50 text-emerald-700 border-emerald-200';
    case 'failed':
    case 'refunded':
    case 'expired':
      return 'bg-rose-50 text-rose-700 border-rose-200';
    case 'processing':
    case 'pending':
    case 'canceled':
      return 'bg-amber-50 text-amber-700 border-amber-200';
    default:
      return 'bg-slate-100 text-slate-700 border-slate-200';
  }
}

export default function AdminPage() {
  const [data, setData] = useState<AdminPayload | null>(null);
  const [forbidden, setForbidden] = useState(false);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [notice, setNotice] = useState<BannerNotice | null>(null);
  const [activeTab, setActiveTab] = useState<TabKey>('overview');
  const [billingTab, setBillingTab] = useState<BillingSubTab>('orders');

  // Users tab state
  const [userSearch, setUserSearch] = useState('');
  const [planFilter, setPlanFilter] = useState('all');
  const [roleFilter, setRoleFilter] = useState('all');
  const [userPage, setUserPage] = useState(1);
  const [adjustTarget, setAdjustTarget] = useState<AdminUserRow | null>(null);
  const [adjustDelta, setAdjustDelta] = useState('50');
  const [adjustNote, setAdjustNote] = useState('');
  const [submittingUserId, setSubmittingUserId] = useState<string | null>(null);

  // User detail drawer state
  const [detailLoading, setDetailLoading] = useState(false);
  const [userDetail, setUserDetail] = useState<UserDetailPayload | null>(null);

  // Jobs tab state
  const [jobStatusFilter, setJobStatusFilter] = useState('all');
  const [jobProviderFilter, setJobProviderFilter] = useState('all');
  const [jobSearch, setJobSearch] = useState('');
  const [refundingJobId, setRefundingJobId] = useState<string | null>(null);

  // Settings state
  const [openaiBaseUrl, setOpenaiBaseUrl] = useState('https://api.openai.com/v1');
  const [openaiModel, setOpenaiModel] = useState('gpt-6-luna');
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
  const [waffoWebhookPublicKey, setWaffoWebhookPublicKey] = useState('');
  const [waffoEnv, setWaffoEnv] = useState<'test' | 'prod'>('test');
  const [waffoStarterProductId, setWaffoStarterProductId] = useState('');
  const [waffoProProductId, setWaffoProProductId] = useState('');
  const [waffoStudioProductId, setWaffoStudioProductId] = useState('');
  const [affiliateQuoteUrl, setAffiliateQuoteUrl] = useState('');
  const [gaMeasurementId, setGaMeasurementId] = useState('');
  const [savingConfig, setSavingConfig] = useState(false);
  const [testingProvider, setTestingProvider] = useState<string | null>(null);
  const [testResults, setTestResults] = useState<Record<string, BannerNotice>>({});

  const loadAdmin = useCallback(async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    else setLoading(true);
    try {
      const res = await fetch('/api/admin/config?include=details');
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
      setGaMeasurementId(json.config.gaMeasurementId || '');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadAdmin();
  }, [loadAdmin]);

  const filteredUsers = useMemo(() => {
    const q = userSearch.trim().toLowerCase();
    return (data?.users || []).filter((u) => {
      if (planFilter !== 'all' && u.plan !== planFilter) return false;
      if (roleFilter !== 'all' && u.role !== roleFilter) return false;
      if (q && !u.email.toLowerCase().includes(q) && !u.name.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [data?.users, userSearch, planFilter, roleFilter]);

  const pageSize = 20;
  const totalUserPages = Math.max(1, Math.ceil(filteredUsers.length / pageSize));
  const pagedUsers = useMemo(() => {
    const safePage = Math.min(userPage, totalUserPages);
    const start = (safePage - 1) * pageSize;
    return filteredUsers.slice(start, start + pageSize);
  }, [filteredUsers, userPage, totalUserPages]);

  const jobProviders = useMemo(() => {
    const set = new Set((data?.jobs || []).map((j) => j.provider).filter(Boolean));
    return Array.from(set).sort();
  }, [data?.jobs]);

  const filteredJobs = useMemo(() => {
    const q = jobSearch.trim().toLowerCase();
    return (data?.jobs || []).filter((j) => {
      if (jobStatusFilter !== 'all' && j.status !== jobStatusFilter) return false;
      if (jobProviderFilter !== 'all' && j.provider !== jobProviderFilter) return false;
      if (
        q &&
        !j.userEmail.toLowerCase().includes(q) &&
        !j.prompt.toLowerCase().includes(q) &&
        !j.id.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [data?.jobs, jobStatusFilter, jobProviderFilter, jobSearch]);

  async function handleSaveConfig(e: React.FormEvent) {
    e.preventDefault();
    setNotice(null);
    setSavingConfig(true);
    try {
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
          waffoWebhookPublicKey: waffoWebhookPublicKey || undefined,
          waffoEnv,
          waffoStarterProductId,
          waffoProProductId,
          waffoStudioProductId,
          affiliateQuoteUrl: affiliateQuoteUrl || undefined,
          gaMeasurementId,
        }),
      });
      if (res.ok) {
        setNotice({ type: 'success', text: 'AI & Payment configuration saved.' });
        try {
          sessionStorage.removeItem('vs_public_cfg');
        } catch {}
        setOpenaiApiKey('');
        setFalApiKey('');
        setTripoApiKey('');
        setPaypalClientSecret('');
        setWaffoPrivateKey('');
        setWaffoWebhookPublicKey('');
        loadAdmin(true);
      } else {
        const errJson = (await res.json().catch(() => ({}))) as { error?: string };
        setNotice({ type: 'error', text: errJson.error || 'Failed to save configuration.' });
      }
    } finally {
      setSavingConfig(false);
    }
  }

  async function testProvider(provider: 'openai' | 'fal' | 'tripo' | 'paypal') {
    setTestingProvider(provider);
    setNotice(null);
    try {
      const res = await fetch('/api/admin/test-provider', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ provider }),
      });
      const json = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        detail?: string;
        error?: string;
        latencyMs?: number;
      };
      const result: BannerNotice =
        res.ok && json.ok
          ? {
              type: 'success',
              text: `${provider.toUpperCase()} OK (${json.latencyMs ?? 0}ms): ${json.detail || 'Connected'}`,
            }
          : {
              type: 'error',
              text: `${provider.toUpperCase()} failed${json.latencyMs ? ` (${json.latencyMs}ms)` : ''}: ${
                json.error || `HTTP ${res.status}`
              }`,
            };
      setTestResults((prev) => ({ ...prev, [provider]: result }));
      setNotice(result);
    } catch (err) {
      const result: BannerNotice = {
        type: 'error',
        text: `${provider.toUpperCase()} request error: ${
          err instanceof Error ? err.message : 'Network error'
        }`,
      };
      setTestResults((prev) => ({ ...prev, [provider]: result }));
      setNotice(result);
    } finally {
      setTestingProvider(null);
    }
  }

  async function updateUser(
    userId: string,
    payload: { addCredits?: number; plan?: PlanType; role?: 'user' | 'admin'; note?: string },
    successText: string
  ) {
    setSubmittingUserId(userId);
    setNotice(null);
    try {
      const res = await fetch('/api/admin/users', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId, ...payload }),
      });
      const json = (await res.json().catch(() => ({}))) as { ok?: boolean; error?: string };
      if (res.ok && json.ok) {
        setNotice({ type: 'success', text: successText });
        await loadAdmin(true);
        if (userDetail?.user.id === userId) {
          openUserDetail(userId);
        }
      } else {
        setNotice({ type: 'error', text: json.error || 'Failed to update user.' });
      }
    } finally {
      setSubmittingUserId(null);
    }
  }

  async function openUserDetail(userId: string) {
    setDetailLoading(true);
    try {
      const res = await fetch(`/api/admin/users?userId=${encodeURIComponent(userId)}`);
      if (res.ok) {
        setUserDetail((await res.json()) as UserDetailPayload);
      } else {
        setNotice({ type: 'error', text: 'Failed to load user details.' });
      }
    } finally {
      setDetailLoading(false);
    }
  }

  async function handleRefundJob(jobId: string) {
    setRefundingJobId(jobId);
    setNotice(null);
    try {
      const res = await fetch('/api/admin/jobs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'refund', jobId }),
      });
      const json = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        refundedCredits?: number;
        error?: string;
      };
      if (res.ok && json.ok) {
        setNotice({
          type: 'success',
          text: `Refunded ${json.refundedCredits} credits for job ${jobId.slice(0, 8)}.`,
        });
        loadAdmin(true);
      } else {
        setNotice({ type: 'error', text: json.error || 'Refund failed.' });
      }
    } finally {
      setRefundingJobId(null);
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
        <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
          <Shield className="mx-auto h-8 w-8 text-amber-600" />
          <h1 className="mt-3 text-xl font-bold text-slate-900">Admin Access Required</h1>
          <p className="mt-2 text-xs text-slate-600">
            The first registered account automatically receives Admin privileges. Please sign in with your admin account.
          </p>
          <Link
            href="/login"
            className="mt-5 inline-block rounded-xl bg-indigo-600 px-5 py-2 text-xs font-semibold text-white hover:bg-indigo-500"
          >
            Go to Sign In
          </Link>
        </div>
      </div>
    );
  }

  const totalJobs = data.stats.totalJobs || 0;
  const completedJobs = data.stats.completedJobs || 0;
  const failedJobs = data.stats.failedJobs || 0;
  const successRate = totalJobs > 0 ? Math.round((completedJobs / totalJobs) * 100) : 100;

  const tabs: Array<{ key: TabKey; label: string; icon: React.ReactNode; count?: number }> = [
    { key: 'overview', label: 'Overview', icon: <LayoutDashboard className="h-3.5 w-3.5" /> },
    { key: 'users', label: 'Users', icon: <Users className="h-3.5 w-3.5" />, count: data.stats.totalUsers },
    { key: 'jobs', label: 'AI Jobs', icon: <Cpu className="h-3.5 w-3.5" />, count: data.stats.totalJobs },
    {
      key: 'billing',
      label: 'Billing & Ledger',
      icon: <CreditCard className="h-3.5 w-3.5" />,
      count: data.stats.paidOrders,
    },
    { key: 'settings', label: 'Settings', icon: <Settings className="h-3.5 w-3.5" /> },
  ];

  const integrations = [
    { name: 'OpenAI / CAD LLM', active: data.config.hasOpenAiKey, detail: data.config.openaiModel },
    { name: 'fal.ai (3D AI)', active: data.config.hasFalKey, detail: data.config.falApiKeyMasked || 'Not set' },
    { name: 'Tripo3D', active: data.config.hasTripoKey, detail: data.config.tripoApiKeyMasked || 'Not set' },
    {
      name: 'Waffo MoR',
      active: Boolean(data.config.hasWaffo),
      detail: data.config.hasWaffo ? (data.config.waffoEnv || 'test').toUpperCase() : 'Not set',
    },
    {
      name: 'PayPal',
      active: data.config.hasPayPal,
      detail: data.config.hasPayPal ? data.config.paypalMode.toUpperCase() : 'Not set',
    },
    {
      name: 'Google Analytics 4',
      active: Boolean(data.config.gaMeasurementId),
      detail: data.config.gaMeasurementId || 'Not set',
    },
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold text-slate-900">Admin Control Center</h1>
            <span className="rounded-md bg-amber-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-amber-700">
              ADMIN
            </span>
          </div>
          <p className="mt-0.5 text-sm text-slate-600">
            Monitor revenue, users, AI jobs, credit ledger, and live provider integrations.
          </p>
        </div>
        <button
          type="button"
          onClick={() => loadAdmin(true)}
          disabled={refreshing}
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${refreshing ? 'animate-spin' : ''}`} />
          {refreshing ? 'Refreshing...' : 'Refresh'}
        </button>
      </div>

      {/* Navigation Tabs */}
      <div className="mt-6 flex flex-wrap gap-2 border-b border-slate-200 pb-3">
        {tabs.map((tab) => {
          const active = activeTab === tab.key;
          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => setActiveTab(tab.key)}
              className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
                active
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50 hover:text-slate-900'
              }`}
            >
              {tab.icon}
              <span>{tab.label}</span>
              {typeof tab.count === 'number' && (
                <span
                  className={`rounded-full px-1.5 py-0.5 text-[10px] ${
                    active ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-600'
                  }`}
                >
                  {tab.count}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Global Notice (sticky so it stays visible when scrolled down in Settings) */}
      {notice && (
        <div
          className={`sticky top-16 z-30 mt-4 flex items-center justify-between rounded-xl border px-4 py-2.5 text-xs shadow-sm ${
            notice.type === 'success'
              ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
              : 'border-rose-200 bg-rose-50 text-rose-800'
          }`}
        >
          <div className="flex items-center gap-2">
            {notice.type === 'success' ? (
              <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
            ) : (
              <AlertCircle className="h-4 w-4 shrink-0 text-rose-600" />
            )}
            <span>{notice.text}</span>
          </div>
          <button
            type="button"
            onClick={() => setNotice(null)}
            className="rounded p-0.5 opacity-60 hover:opacity-100"
            aria-label="Dismiss"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {/* TAB 1: OVERVIEW */}
      {activeTab === 'overview' && (
        <div className="mt-6 space-y-6">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-2xl border border-slate-200 bg-white p-4">
              <div className="flex items-center justify-between">
                <Users className="h-4 w-4 text-indigo-600" />
                <span className="rounded-full bg-indigo-50 px-2 py-0.5 text-[10px] font-medium text-indigo-700">
                  +{data.stats.newUsers7d ?? 0} in 7d
                </span>
              </div>
              <p className="mt-3 text-2xl font-bold text-slate-900">{data.stats.totalUsers}</p>
              <p className="text-xs text-slate-600">Total Users</p>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-4">
              <div className="flex items-center justify-between">
                <Shield className="h-4 w-4 text-emerald-600" />
                <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-medium text-emerald-700">
                  {data.stats.activeSubscriptions ?? 0} active subs
                </span>
              </div>
              <p className="mt-3 text-2xl font-bold text-slate-900">{data.stats.proUsers}</p>
              <p className="text-xs text-slate-600">Pro / Studio Members</p>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-4">
              <div className="flex items-center justify-between">
                <DollarSign className="h-4 w-4 text-amber-600" />
                <span className="rounded-full bg-amber-50 px-2 py-0.5 text-[10px] font-medium text-amber-700">
                  {data.stats.paidOrders ?? 0} paid orders
                </span>
              </div>
              <p className="mt-3 text-2xl font-bold text-slate-900">${data.stats.totalRevenueUsd}</p>
              <p className="text-xs text-slate-600">Total Revenue (USD)</p>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-4">
              <div className="flex items-center justify-between">
                <Cpu className="h-4 w-4 text-violet-600" />
                <span
                  className={`rounded-full px-2 py-0.5 text-[10px] font-medium ${
                    failedJobs > 0 ? 'bg-rose-50 text-rose-700' : 'bg-emerald-50 text-emerald-700'
                  }`}
                >
                  {successRate}% success · {failedJobs} failed
                </span>
              </div>
              <p className="mt-3 text-2xl font-bold text-slate-900">{totalJobs}</p>
              <p className="text-xs text-slate-600">
                AI Jobs ({data.stats.totalCreditsSpent ?? 0} credits spent)
              </p>
            </div>
          </div>

          {/* Integration Health */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5">
            <div className="flex items-center justify-between">
              <h2 className="flex items-center gap-2 text-sm font-semibold text-slate-900">
                <Activity className="h-4 w-4 text-indigo-600" />
                Integration Health
              </h2>
              <button
                type="button"
                onClick={() => setActiveTab('settings')}
                className="text-xs font-medium text-indigo-600 hover:text-indigo-700"
              >
                Configure →
              </button>
            </div>
            <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {integrations.map((item) => (
                <div
                  key={item.name}
                  className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5"
                >
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-slate-900">{item.name}</p>
                    <p className="truncate text-[11px] text-slate-500">{item.detail}</p>
                  </div>
                  <span
                    className={`ml-2 shrink-0 rounded-full border px-2 py-0.5 text-[10px] font-semibold ${
                      item.active
                        ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                        : 'border-slate-200 bg-white text-slate-500'
                    }`}
                  >
                    {item.active ? 'ACTIVE' : 'OFF'}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Recent Activity Grid */}
          <div className="grid gap-6 lg:grid-cols-2">
            <div className="rounded-2xl border border-slate-200 bg-white p-5">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-semibold text-slate-900">Recent Users</h2>
                <button
                  type="button"
                  onClick={() => setActiveTab('users')}
                  className="text-xs font-medium text-indigo-600 hover:text-indigo-700"
                >
                  View all →
                </button>
              </div>
              <div className="mt-3 divide-y divide-slate-100 text-xs">
                {data.users.slice(0, 6).map((u) => (
                  <div key={u.id} className="flex items-center justify-between py-2.5">
                    <div className="min-w-0">
                      <p className="truncate font-medium text-slate-900">{u.email}</p>
                      <p className="text-[11px] text-slate-500">{fmtDate(u.createdAt)}</p>
                    </div>
                    <div className="ml-3 flex items-center gap-2">
                      <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-semibold uppercase text-slate-700">
                        {u.plan}
                      </span>
                      <span className="font-mono text-slate-700">{u.credits} cr</span>
                    </div>
                  </div>
                ))}
                {data.users.length === 0 && (
                  <p className="py-4 text-center text-slate-500">No users yet.</p>
                )}
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-semibold text-slate-900">Recent AI Jobs</h2>
                <button
                  type="button"
                  onClick={() => setActiveTab('jobs')}
                  className="text-xs font-medium text-indigo-600 hover:text-indigo-700"
                >
                  View all →
                </button>
              </div>
              <div className="mt-3 divide-y divide-slate-100 text-xs">
                {(data.jobs || []).slice(0, 6).map((j) => (
                  <div key={j.id} className="flex items-center justify-between gap-3 py-2.5">
                    <div className="min-w-0">
                      <p className="truncate font-medium text-slate-900">
                        {j.jobType} · <span className="text-slate-500">{j.provider}</span>
                      </p>
                      <p className="truncate text-[11px] text-slate-500">
                        {j.userEmail || j.userId} · {fmtDate(j.createdAt)}
                      </p>
                    </div>
                    <span
                      className={`shrink-0 rounded-full border px-2 py-0.5 text-[10px] font-semibold uppercase ${statusBadgeClass(
                        j.status
                      )}`}
                    >
                      {j.status}
                    </span>
                  </div>
                ))}
                {(data.jobs || []).length === 0 && (
                  <p className="py-4 text-center text-slate-500">No AI jobs yet.</p>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: USERS */}
      {activeTab === 'users' && (
        <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-base font-semibold text-slate-900">
              User Management ({filteredUsers.length})
            </h2>
            <div className="flex flex-wrap items-center gap-2">
              <div className="relative">
                <Search className="pointer-events-none absolute left-2.5 top-2.5 h-3.5 w-3.5 text-slate-400" />
                <input
                  type="text"
                  placeholder="Search email or name..."
                  value={userSearch}
                  onChange={(e) => {
                    setUserSearch(e.target.value);
                    setUserPage(1);
                  }}
                  className="rounded-xl border border-slate-200 bg-slate-50 py-1.5 pl-8 pr-3 text-xs text-slate-900 focus:border-indigo-400 focus:outline-none"
                />
              </div>
              <select
                value={planFilter}
                onChange={(e) => {
                  setPlanFilter(e.target.value);
                  setUserPage(1);
                }}
                className="rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs text-slate-800"
              >
                <option value="all">All Plans</option>
                <option value="free">Free</option>
                <option value="starter">Starter</option>
                <option value="pro">Pro</option>
                <option value="studio">Studio</option>
              </select>
              <select
                value={roleFilter}
                onChange={(e) => {
                  setRoleFilter(e.target.value);
                  setUserPage(1);
                }}
                className="rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs text-slate-800"
              >
                <option value="all">All Roles</option>
                <option value="admin">Admin</option>
                <option value="user">User</option>
              </select>
            </div>
          </div>

          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-200 text-slate-600">
                <tr>
                  <th className="py-2 pr-3">User</th>
                  <th className="py-2 pr-3">Role</th>
                  <th className="py-2 pr-3">Plan</th>
                  <th className="py-2 pr-3">Credits (M / T)</th>
                  <th className="py-2 pr-3">Joined</th>
                  <th className="py-2">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 text-slate-800">
                {pagedUsers.map((u) => {
                  const isSelf = data.currentAdminId === u.id;
                  const busy = submittingUserId === u.id;
                  return (
                    <tr key={u.id} className="hover:bg-slate-50/70">
                      <td className="py-2.5 pr-3">
                        <p className="font-medium text-slate-900">{u.email}</p>
                        {u.name && <p className="text-[11px] text-slate-500">{u.name}</p>}
                      </td>
                      <td className="py-2.5 pr-3">
                        <select
                          value={u.role}
                          disabled={busy || isSelf}
                          title={isSelf ? 'Cannot change your own role' : 'Change role'}
                          onChange={(e) =>
                            updateUser(
                              u.id,
                              { role: e.target.value as 'user' | 'admin' },
                              `Updated ${u.email} role to ${e.target.value}.`
                            )
                          }
                          className="rounded-lg border border-slate-200 bg-white px-2 py-1 text-[11px] font-semibold uppercase text-slate-700 disabled:opacity-60"
                        >
                          <option value="user">USER</option>
                          <option value="admin">ADMIN</option>
                        </select>
                      </td>
                      <td className="py-2.5 pr-3">
                        <select
                          value={u.plan}
                          disabled={busy}
                          onChange={(e) =>
                            updateUser(
                              u.id,
                              { plan: e.target.value as PlanType },
                              `Updated ${u.email} plan to ${e.target.value.toUpperCase()}.`
                            )
                          }
                          className="rounded-lg border border-slate-200 bg-white px-2 py-1 text-[11px] font-semibold uppercase text-slate-700 disabled:opacity-60"
                        >
                          <option value="free">FREE</option>
                          <option value="starter">STARTER</option>
                          <option value="pro">PRO</option>
                          <option value="studio">STUDIO</option>
                        </select>
                      </td>
                      <td className="py-2.5 pr-3 font-mono">
                        <span className="font-semibold text-slate-900">{u.credits}</span>
                        <span className="ml-1.5 text-[10px] text-slate-500">
                          ({u.monthlyCredits}/{u.topupCredits})
                        </span>
                      </td>
                      <td className="py-2.5 pr-3 text-slate-500">{fmtDate(u.createdAt)}</td>
                      <td className="py-2.5">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <button
                            type="button"
                            disabled={busy}
                            onClick={() =>
                              updateUser(
                                u.id,
                                { addCredits: 50, note: 'quick +50' },
                                `Added +50 credits to ${u.email}.`
                              )
                            }
                            className="inline-flex items-center gap-1 rounded-lg border border-slate-300 px-2 py-1 hover:bg-slate-100 disabled:opacity-50"
                          >
                            <Coins className="h-3 w-3 text-amber-600" /> +50
                          </button>
                          <button
                            type="button"
                            disabled={busy}
                            onClick={() => {
                              setAdjustTarget(u);
                              setAdjustDelta('100');
                              setAdjustNote('');
                            }}
                            className="inline-flex items-center gap-1 rounded-lg border border-indigo-200 bg-indigo-50 px-2 py-1 text-indigo-700 hover:bg-indigo-100"
                          >
                            <Sliders className="h-3 w-3" /> Adjust
                          </button>
                          <button
                            type="button"
                            onClick={() => openUserDetail(u.id)}
                            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2 py-1 text-slate-700 hover:bg-slate-100"
                          >
                            <Eye className="h-3 w-3" /> Details
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
                {pagedUsers.length === 0 && (
                  <tr>
                    <td colSpan={6} className="py-8 text-center text-slate-500">
                      No matching users found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {totalUserPages > 1 && (
            <div className="mt-4 flex items-center justify-between text-xs text-slate-600">
              <span>
                Page {Math.min(userPage, totalUserPages)} of {totalUserPages}
              </span>
              <div className="flex gap-2">
                <button
                  type="button"
                  disabled={userPage <= 1}
                  onClick={() => setUserPage((p) => Math.max(1, p - 1))}
                  className="rounded-lg border border-slate-200 px-3 py-1 hover:bg-slate-50 disabled:opacity-40"
                >
                  Previous
                </button>
                <button
                  type="button"
                  disabled={userPage >= totalUserPages}
                  onClick={() => setUserPage((p) => Math.min(totalUserPages, p + 1))}
                  className="rounded-lg border border-slate-200 px-3 py-1 hover:bg-slate-50 disabled:opacity-40"
                >
                  Next
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* TAB 3: AI JOBS */}
      {activeTab === 'jobs' && (
        <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-base font-semibold text-slate-900">
              AI Jobs Monitor ({filteredJobs.length})
            </h2>
            <div className="flex flex-wrap items-center gap-2">
              <div className="relative">
                <Search className="pointer-events-none absolute left-2.5 top-2.5 h-3.5 w-3.5 text-slate-400" />
                <input
                  type="text"
                  placeholder="Search email, prompt, ID..."
                  value={jobSearch}
                  onChange={(e) => setJobSearch(e.target.value)}
                  className="rounded-xl border border-slate-200 bg-slate-50 py-1.5 pl-8 pr-3 text-xs text-slate-900 focus:border-indigo-400 focus:outline-none"
                />
              </div>
              <select
                value={jobStatusFilter}
                onChange={(e) => setJobStatusFilter(e.target.value)}
                className="rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs text-slate-800"
              >
                <option value="all">All Status</option>
                <option value="completed">Completed</option>
                <option value="processing">Processing</option>
                <option value="failed">Failed</option>
              </select>
              <select
                value={jobProviderFilter}
                onChange={(e) => setJobProviderFilter(e.target.value)}
                className="rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs text-slate-800"
              >
                <option value="all">All Providers</option>
                {jobProviders.map((prov) => (
                  <option key={prov} value={prov}>
                    {prov}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-200 text-slate-600">
                <tr>
                  <th className="py-2 pr-3">Time</th>
                  <th className="py-2 pr-3">User</th>
                  <th className="py-2 pr-3">Type / Provider</th>
                  <th className="py-2 pr-3">Prompt</th>
                  <th className="py-2 pr-3">Status</th>
                  <th className="py-2 pr-3">Cost</th>
                  <th className="py-2">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 text-slate-800">
                {filteredJobs.map((j) => {
                  const canRefund = j.status !== 'completed' && !j.refunded && j.costCredits > 0;
                  return (
                    <tr key={j.id} className="hover:bg-slate-50/70">
                      <td className="whitespace-nowrap py-2.5 pr-3 text-slate-500">
                        {fmtDate(j.createdAt)}
                      </td>
                      <td className="py-2.5 pr-3 font-medium">{j.userEmail || j.userId.slice(0, 8)}</td>
                      <td className="py-2.5 pr-3">
                        <span className="font-medium text-slate-900">{j.jobType}</span>
                        <span className="ml-1.5 rounded bg-slate-100 px-1.5 py-0.5 text-[10px] text-slate-600">
                          {j.provider}
                        </span>
                      </td>
                      <td className="max-w-xs truncate py-2.5 pr-3 text-slate-600" title={j.prompt}>
                        {j.prompt || '—'}
                      </td>
                      <td className="py-2.5 pr-3">
                        <span
                          className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold uppercase ${statusBadgeClass(
                            j.status
                          )}`}
                        >
                          {j.status}
                        </span>
                      </td>
                      <td className="py-2.5 pr-3 font-mono">{j.costCredits}</td>
                      <td className="py-2.5">
                        {j.refunded ? (
                          <span className="text-[11px] font-medium text-slate-400">Refunded</span>
                        ) : canRefund ? (
                          <button
                            type="button"
                            disabled={refundingJobId === j.id}
                            onClick={() => handleRefundJob(j.id)}
                            className="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-rose-50 px-2 py-1 text-[11px] font-medium text-rose-700 hover:bg-rose-100 disabled:opacity-50"
                          >
                            <RotateCcw className="h-3 w-3" />
                            {refundingJobId === j.id ? 'Refunding...' : 'Refund'}
                          </button>
                        ) : (
                          <span className="text-slate-400">—</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
                {filteredJobs.length === 0 && (
                  <tr>
                    <td colSpan={7} className="py-8 text-center text-slate-500">
                      No AI jobs match the current filter.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 4: BILLING & LEDGER */}
      {activeTab === 'billing' && (
        <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex gap-2">
              {(
                [
                  { k: 'orders', label: `Orders (${(data.orders || []).length})` },
                  { k: 'subscriptions', label: `Subscriptions (${(data.subscriptions || []).length})` },
                  { k: 'ledger', label: `Credit Ledger (${(data.ledger || []).length})` },
                ] as const
              ).map((sub) => (
                <button
                  key={sub.k}
                  type="button"
                  onClick={() => setBillingTab(sub.k)}
                  className={`rounded-xl px-3 py-1.5 text-xs font-semibold ${
                    billingTab === sub.k
                      ? 'bg-slate-900 text-white'
                      : 'border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  {sub.label}
                </button>
              ))}
            </div>
          </div>

          {billingTab === 'orders' && (
            <div className="mt-4 overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-slate-200 text-slate-600">
                  <tr>
                    <th className="py-2 pr-3">Created</th>
                    <th className="py-2 pr-3">User</th>
                    <th className="py-2 pr-3">Plan</th>
                    <th className="py-2 pr-3">Amount</th>
                    <th className="py-2 pr-3">Status</th>
                    <th className="py-2">Event ID</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 text-slate-800">
                  {(data.orders || []).map((o) => (
                    <tr key={o.id}>
                      <td className="py-2.5 pr-3 text-slate-500">{fmtDate(o.createdAt)}</td>
                      <td className="py-2.5 pr-3 font-medium">{o.userEmail || o.userId}</td>
                      <td className="py-2.5 pr-3 uppercase">{o.plan}</td>
                      <td className="py-2.5 pr-3 font-mono">
                        ${(o.amountCents / 100).toFixed(2)} {o.currency}
                      </td>
                      <td className="py-2.5 pr-3">
                        <span
                          className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold uppercase ${statusBadgeClass(
                            o.status
                          )}`}
                        >
                          {o.status}
                        </span>
                      </td>
                      <td className="max-w-xs truncate py-2.5 font-mono text-[11px] text-slate-500">
                        {o.externalEventId || '—'}
                      </td>
                    </tr>
                  ))}
                  {(data.orders || []).length === 0 && (
                    <tr>
                      <td colSpan={6} className="py-8 text-center text-slate-500">
                        No payment orders recorded yet.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          )}

          {billingTab === 'subscriptions' && (
            <div className="mt-4 overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-slate-200 text-slate-600">
                  <tr>
                    <th className="py-2 pr-3">User</th>
                    <th className="py-2 pr-3">Plan</th>
                    <th className="py-2 pr-3">Provider</th>
                    <th className="py-2 pr-3">Status</th>
                    <th className="py-2 pr-3">Period End</th>
                    <th className="py-2">Auto-Renew</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 text-slate-800">
                  {(data.subscriptions || []).map((s) => (
                    <tr key={s.id}>
                      <td className="py-2.5 pr-3 font-medium">{s.userEmail || s.userId}</td>
                      <td className="py-2.5 pr-3 uppercase">{s.plan}</td>
                      <td className="py-2.5 pr-3 uppercase text-slate-600">{s.provider}</td>
                      <td className="py-2.5 pr-3">
                        <span
                          className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold uppercase ${statusBadgeClass(
                            s.status
                          )}`}
                        >
                          {s.status}
                        </span>
                      </td>
                      <td className="py-2.5 pr-3 text-slate-600">{fmtDate(s.currentPeriodEnd)}</td>
                      <td className="py-2.5 text-slate-600">
                        {s.cancelAtPeriodEnd ? 'Cancels at end' : 'Enabled'}
                      </td>
                    </tr>
                  ))}
                  {(data.subscriptions || []).length === 0 && (
                    <tr>
                      <td colSpan={6} className="py-8 text-center text-slate-500">
                        No subscriptions yet.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          )}

          {billingTab === 'ledger' && (
            <div className="mt-4 overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-slate-200 text-slate-600">
                  <tr>
                    <th className="py-2 pr-3">Time</th>
                    <th className="py-2 pr-3">User</th>
                    <th className="py-2 pr-3">Delta</th>
                    <th className="py-2 pr-3">Bucket</th>
                    <th className="py-2 pr-3">Balance After</th>
                    <th className="py-2 pr-3">Reason</th>
                    <th className="py-2">Ref / Note</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 text-slate-800">
                  {(data.ledger || []).map((l) => (
                    <tr key={l.id}>
                      <td className="whitespace-nowrap py-2.5 pr-3 text-slate-500">
                        {fmtDate(l.createdAt)}
                      </td>
                      <td className="py-2.5 pr-3 font-medium">{l.userEmail || l.userId}</td>
                      <td
                        className={`py-2.5 pr-3 font-mono font-semibold ${
                          l.delta >= 0 ? 'text-emerald-700' : 'text-rose-700'
                        }`}
                      >
                        {l.delta > 0 ? `+${l.delta}` : l.delta}
                      </td>
                      <td className="py-2.5 pr-3 uppercase text-slate-500">{l.bucket}</td>
                      <td className="py-2.5 pr-3 font-mono">{l.balanceAfter}</td>
                      <td className="py-2.5 pr-3">
                        <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-medium text-slate-700">
                          {l.reason}
                        </span>
                      </td>
                      <td className="max-w-xs truncate py-2.5 font-mono text-[11px] text-slate-500">
                        {l.refId || '—'}
                      </td>
                    </tr>
                  ))}
                  {(data.ledger || []).length === 0 && (
                    <tr>
                      <td colSpan={7} className="py-8 text-center text-slate-500">
                        No credit ledger records yet.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* TAB 5: SETTINGS */}
      {activeTab === 'settings' && (
        <form onSubmit={handleSaveConfig} className="mt-6 space-y-6">
          {/* AI Providers Card */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-base font-semibold text-slate-900">
                AI Model &amp; API Key Configuration
              </h2>
              <div className="flex flex-wrap gap-2">
                {data.config.hasOpenAiKey && (
                  <button
                    type="button"
                    disabled={testingProvider === 'openai'}
                    onClick={() => testProvider('openai')}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100 disabled:opacity-50"
                  >
                    <Zap className="h-3 w-3 text-indigo-600" />
                    {testingProvider === 'openai' ? 'Testing...' : 'Test OpenAI'}
                  </button>
                )}
                {data.config.hasFalKey && (
                  <button
                    type="button"
                    disabled={testingProvider === 'fal'}
                    onClick={() => testProvider('fal')}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100 disabled:opacity-50"
                  >
                    <Zap className="h-3 w-3 text-indigo-600" />
                    {testingProvider === 'fal' ? 'Testing...' : 'Test fal.ai'}
                  </button>
                )}
                {data.config.hasTripoKey && (
                  <button
                    type="button"
                    disabled={testingProvider === 'tripo'}
                    onClick={() => testProvider('tripo')}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100 disabled:opacity-50"
                  >
                    <Zap className="h-3 w-3 text-indigo-600" />
                    {testingProvider === 'tripo' ? 'Testing...' : 'Test Tripo3D'}
                  </button>
                )}
              </div>
            </div>

            <div className="mt-4 grid gap-4 md:grid-cols-2">
              {(['openai', 'fal', 'tripo'] as const).some((k) => testResults[k]) && (
                <div className="space-y-1.5 md:col-span-2">
                  {(['openai', 'fal', 'tripo'] as const).map(
                    (k) =>
                      testResults[k] && (
                        <div
                          key={k}
                          className={`rounded-xl border px-3 py-2 text-xs ${
                            testResults[k].type === 'success'
                              ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                              : 'border-rose-200 bg-rose-50 text-rose-800'
                          }`}
                        >
                          {testResults[k].text}
                        </div>
                      )
                  )}
                </div>
              )}
              <div>
                <label className="block text-xs text-slate-600">OpenAI / Compatible Base URL</label>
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
                  CAD / Text Model ID (e.g. gpt-6-luna, gpt-6.1-sol)
                </label>
                <input
                  type="text"
                  value={openaiModel}
                  onChange={(e) => setOpenaiModel(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900"
                />
              </div>

              <div>
                <label className="block text-xs text-slate-600">Image Render Model ID</label>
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
          </div>

          {/* Waffo Card */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="text-sm font-semibold text-slate-900">
                  Waffo.ai (Pancake MoR) Payment Configuration{' '}
                  {data.config.hasWaffo && (
                    <span className="ml-2 rounded bg-emerald-500/20 px-2 py-0.5 text-[10px] text-emerald-700">
                      ACTIVE ({(data.config.waffoEnv || 'test').toUpperCase()})
                    </span>
                  )}
                </h3>
                <p className="mt-1 text-[11px] text-slate-500">
                  Webhook URL: <code className="text-indigo-600">/api/webhooks/waffo</code> (Select Raw payload format in Waffo Dashboard)
                </p>
              </div>
              {data.config.hasWaffo && (
                <button
                  type="button"
                  disabled={provisioningWaffo}
                  onClick={async () => {
                    setProvisioningWaffo(true);
                    setNotice(null);
                    try {
                      const res = await fetch('/api/admin/waffo/provision', { method: 'POST' });
                      const json = (await res.json()) as {
                        ok?: boolean;
                        error?: string;
                        studioProductId?: string;
                      };
                      if (res.ok && json.ok) {
                        setNotice({
                          type: 'success',
                          text: `Waffo Studio Annual Product ready: ${json.studioProductId}`,
                        });
                        loadAdmin(true);
                      } else {
                        setNotice({
                          type: 'error',
                          text: json.error || 'Failed to provision Waffo Studio product',
                        });
                      }
                    } finally {
                      setProvisioningWaffo(false);
                    }
                  }}
                  className="rounded-lg border border-indigo-200 bg-indigo-50 px-3 py-1.5 text-xs font-medium text-indigo-700 hover:bg-indigo-100 disabled:opacity-50"
                >
                  {provisioningWaffo
                    ? 'Creating Waffo Product...'
                    : 'Auto-Create Studio Product ($118.80/yr)'}
                </button>
              )}
            </div>

            <div className="mt-4 grid gap-4 md:grid-cols-3">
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
                  Waffo Webhook Public Key (PEM){' '}
                  {data.config.hasWaffoWebhookPublicKey && (
                    <span className="text-emerald-600">
                      (Active: {data.config.waffoWebhookPublicKeyMasked})
                    </span>
                  )}
                </label>
                <input
                  type="password"
                  placeholder="-----BEGIN PUBLIC KEY-----... (leave blank to keep existing)"
                  value={waffoWebhookPublicKey}
                  onChange={(e) => setWaffoWebhookPublicKey(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900"
                />
              </div>
            </div>
          </div>

          {/* PayPal Card */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-sm font-semibold text-slate-900">
                PayPal Checkout &amp; Subscriptions{' '}
                {data.config.hasPayPal && (
                  <span className="ml-2 rounded bg-emerald-500/20 px-2 py-0.5 text-[10px] text-emerald-700">
                    ACTIVE ({data.config.paypalMode.toUpperCase()})
                  </span>
                )}
              </h3>
              <div className="flex flex-wrap gap-2">
                {data.config.hasPayPal && (
                  <button
                    type="button"
                    disabled={testingProvider === 'paypal'}
                    onClick={() => testProvider('paypal')}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 disabled:opacity-50"
                  >
                    <Zap className="h-3 w-3 text-indigo-600" />
                    {testingProvider === 'paypal' ? 'Testing...' : 'Test OAuth'}
                  </button>
                )}
                {data.config.hasPayPal && (
                  <button
                    type="button"
                    disabled={provisioningPayPal}
                    onClick={async () => {
                      setProvisioningPayPal(true);
                      setNotice(null);
                      try {
                        const res = await fetch('/api/admin/paypal/provision', { method: 'POST' });
                        const json = (await res.json()) as {
                          ok?: boolean;
                          error?: string;
                          proPlanId?: string;
                          studioPlanId?: string;
                        };
                        if (res.ok && json.ok) {
                          setNotice({
                            type: 'success',
                            text: `PayPal Subscription Plans ready: Pro (${json.proPlanId}), Studio (${json.studioPlanId})`,
                          });
                          loadAdmin(true);
                        } else {
                          setNotice({
                            type: 'error',
                            text: json.error || 'Failed to provision PayPal plans',
                          });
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
            </div>

            {testResults.paypal && (
              <div
                className={`mt-3 rounded-xl border px-3 py-2 text-xs ${
                  testResults.paypal.type === 'success'
                    ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                    : 'border-rose-200 bg-rose-50 text-rose-800'
                }`}
              >
                {testResults.paypal.text}
              </div>
            )}

            <div className="mt-4 grid gap-4 md:grid-cols-3">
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
          </div>

          {/* Growth & Analytics Card */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6">
            <h3 className="text-sm font-semibold text-slate-900">Growth &amp; Analytics</h3>
            <div className="mt-4 grid gap-4 md:grid-cols-2">
              {(['openai', 'fal', 'tripo'] as const).some((k) => testResults[k]) && (
                <div className="space-y-1.5 md:col-span-2">
                  {(['openai', 'fal', 'tripo'] as const).map(
                    (k) =>
                      testResults[k] && (
                        <div
                          key={k}
                          className={`rounded-xl border px-3 py-2 text-xs ${
                            testResults[k].type === 'success'
                              ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                              : 'border-rose-200 bg-rose-50 text-rose-800'
                          }`}
                        >
                          {testResults[k].text}
                        </div>
                      )
                  )}
                </div>
              )}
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
              <div>
                <label className="block text-xs text-slate-600">
                  Google Analytics 4 Measurement ID
                </label>
                <input
                  type="text"
                  placeholder="G-XXXXXXXXXX"
                  value={gaMeasurementId}
                  onChange={(e) => setGaMeasurementId(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900"
                />
              </div>
            </div>
          </div>

          <button
            type="submit"
            disabled={savingConfig}
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-xs font-semibold text-white hover:bg-indigo-500 disabled:opacity-50"
          >
            <Save className="h-4 w-4" />
            {savingConfig ? 'Saving...' : 'Save Configuration'}
          </button>
        </form>
      )}

      {/* Custom Credit Adjust Modal */}
      {adjustTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4">
          <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-semibold text-slate-900">Adjust Credits</h3>
              <button
                type="button"
                onClick={() => setAdjustTarget(null)}
                className="rounded p-1 text-slate-500 hover:bg-slate-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <p className="mt-1 text-xs text-slate-600">
              {adjustTarget.email} · Current: <strong>{adjustTarget.credits}</strong> (Monthly:{' '}
              {adjustTarget.monthlyCredits}, Top-up: {adjustTarget.topupCredits})
            </p>
            <div className="mt-4 space-y-3">
              <div>
                <label className="block text-xs text-slate-600">
                  Delta (positive to add, negative to deduct from top-up credits)
                </label>
                <input
                  type="number"
                  value={adjustDelta}
                  onChange={(e) => setAdjustDelta(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900"
                />
              </div>
              <div>
                <label className="block text-xs text-slate-600">Ledger Note (recorded in audit log)</label>
                <input
                  type="text"
                  placeholder="e.g. Support compensation, beta bonus..."
                  value={adjustNote}
                  onChange={(e) => setAdjustNote(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900"
                />
              </div>
            </div>
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setAdjustTarget(null)}
                className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={async () => {
                  const num = Number(adjustDelta);
                  if (!Number.isFinite(num) || Math.trunc(num) === 0) {
                    setNotice({ type: 'error', text: 'Enter a non-zero integer credit delta.' });
                    return;
                  }
                  const target = adjustTarget;
                  setAdjustTarget(null);
                  await updateUser(
                    target.id,
                    { addCredits: Math.trunc(num), note: adjustNote.trim() || 'manual adjust' },
                    `Adjusted ${target.email} credits by ${Math.trunc(num) > 0 ? `+${Math.trunc(num)}` : Math.trunc(num)}.`
                  );
                }}
                className="rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-500"
              >
                Apply &amp; Record Ledger
              </button>
            </div>
          </div>
        </div>
      )}

      {/* User Detail Modal */}
      {(detailLoading || userDetail) && (
        <div className="fixed inset-0 z-50 flex items-center justify-end bg-slate-900/40">
          <div className="h-full w-full max-w-2xl overflow-y-auto bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-200 pb-4">
              <div>
                <h3 className="text-base font-semibold text-slate-900">
                  {userDetail ? userDetail.user.email : 'Loading user...'}
                </h3>
                {userDetail && (
                  <p className="text-xs text-slate-500">
                    ID: {userDetail.user.id} · Joined {fmtDate(userDetail.user.createdAt)}
                  </p>
                )}
              </div>
              <button
                type="button"
                onClick={() => setUserDetail(null)}
                className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {detailLoading && !userDetail ? (
              <p className="py-12 text-center text-xs text-slate-500">Loading details...</p>
            ) : (
              userDetail && (
                <div className="mt-5 space-y-6 text-xs">
                  <div className="grid grid-cols-3 gap-3">
                    <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
                      <p className="text-slate-500">Plan / Role</p>
                      <p className="mt-1 font-semibold uppercase text-slate-900">
                        {userDetail.user.plan} · {userDetail.user.role}
                      </p>
                    </div>
                    <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
                      <p className="text-slate-500">Monthly Credits</p>
                      <p className="mt-1 font-mono font-semibold text-slate-900">
                        {userDetail.user.monthlyCredits}
                      </p>
                    </div>
                    <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
                      <p className="text-slate-500">Top-up Credits</p>
                      <p className="mt-1 font-mono font-semibold text-slate-900">
                        {userDetail.user.topupCredits}
                      </p>
                    </div>
                  </div>

                  <div>
                    <h4 className="font-semibold text-slate-900">
                      Credit Ledger ({userDetail.ledger.length})
                    </h4>
                    <div className="mt-2 divide-y divide-slate-100 rounded-xl border border-slate-200">
                      {userDetail.ledger.map((l) => (
                        <div key={l.id} className="flex items-center justify-between px-3 py-2">
                          <div>
                            <span className="font-medium text-slate-800">{l.reason}</span>
                            {l.refId && (
                              <span className="ml-1.5 font-mono text-[10px] text-slate-500">
                                ({l.refId})
                              </span>
                            )}
                            <p className="text-[10px] text-slate-400">{fmtDate(l.createdAt)}</p>
                          </div>
                          <div className="text-right font-mono">
                            <span className={l.delta >= 0 ? 'text-emerald-700' : 'text-rose-700'}>
                              {l.delta > 0 ? `+${l.delta}` : l.delta}
                            </span>
                            <span className="ml-2 text-slate-400">→ {l.balanceAfter}</span>
                          </div>
                        </div>
                      ))}
                      {userDetail.ledger.length === 0 && (
                        <p className="p-3 text-center text-slate-500">No ledger entries.</p>
                      )}
                    </div>
                  </div>

                  <div>
                    <h4 className="font-semibold text-slate-900">
                      AI Jobs ({userDetail.jobs.length})
                    </h4>
                    <div className="mt-2 divide-y divide-slate-100 rounded-xl border border-slate-200">
                      {userDetail.jobs.map((j) => (
                        <div key={j.id} className="flex items-center justify-between px-3 py-2">
                          <div className="min-w-0 pr-2">
                            <p className="font-medium text-slate-900">
                              {j.jobType} ({j.provider}) · -{j.costCredits} cr
                            </p>
                            <p className="truncate text-[10px] text-slate-500">
                              {j.prompt || fmtDate(j.createdAt)}
                            </p>
                          </div>
                          <span
                            className={`shrink-0 rounded-full border px-2 py-0.5 text-[10px] font-semibold uppercase ${statusBadgeClass(
                              j.status
                            )}`}
                          >
                            {j.status}
                          </span>
                        </div>
                      ))}
                      {userDetail.jobs.length === 0 && (
                        <p className="p-3 text-center text-slate-500">No AI jobs.</p>
                      )}
                    </div>
                  </div>

                  <div>
                    <h4 className="font-semibold text-slate-900">
                      Orders ({userDetail.orders.length}) &amp; Subscriptions (
                      {userDetail.subscriptions.length})
                    </h4>
                    <div className="mt-2 divide-y divide-slate-100 rounded-xl border border-slate-200">
                      {userDetail.orders.map((o) => (
                        <div key={o.id} className="flex items-center justify-between px-3 py-2">
                          <div>
                            <span className="font-medium uppercase text-slate-900">{o.plan}</span>
                            <span className="ml-2 font-mono text-slate-600">
                              ${(o.amountCents / 100).toFixed(2)}
                            </span>
                            <p className="text-[10px] text-slate-400">{fmtDate(o.createdAt)}</p>
                          </div>
                          <span
                            className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold uppercase ${statusBadgeClass(
                              o.status
                            )}`}
                          >
                            {o.status}
                          </span>
                        </div>
                      ))}
                      {userDetail.orders.length === 0 && (
                        <p className="p-3 text-center text-slate-500">No orders.</p>
                      )}
                    </div>
                  </div>
                </div>
              )
            )}
          </div>
        </div>
      )}
    </div>
  );
}

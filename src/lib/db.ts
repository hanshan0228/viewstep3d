import fs from 'node:fs';
import path from 'node:path';
import { getCloudflareContext } from '@opennextjs/cloudflare';

export type PlanType = 'free' | 'starter' | 'pro' | 'studio';

export interface UserRecord {
  id: string;
  email: string;
  passwordHash: string;
  name: string;
  role: 'user' | 'admin';
  plan: PlanType;
  monthlyCredits: number;
  topupCredits: number;
  createdAt: number;
  updatedAt: number;
}

export interface SubscriptionRecord {
  id: string;
  userId: string;
  plan: 'pro' | 'studio';
  status: 'active' | 'canceled' | 'expired';
  provider: string;
  externalSubId?: string;
  cancelAtPeriodEnd: boolean;
  currentPeriodStart: number;
  currentPeriodEnd: number;
  createdAt: number;
  updatedAt: number;
}

export interface PaymentOrderRecord {
  id: string;
  userId: string;
  plan: PlanType;
  amountCents: number;
  currency: string;
  status: 'pending' | 'paid' | 'refunded';
  externalEventId?: string;
  createdAt: number;
  paidAt?: number;
}

export interface CreditLedgerRecord {
  id: string;
  userId: string;
  delta: number;
  bucket: 'monthly' | 'topup';
  balanceAfter: number;
  reason: 'signup_bonus' | 'ai_job' | 'purchase' | 'monthly_reset' | 'refund_rollback';
  refId?: string;
  createdAt: number;
}

export interface AiJobRecord {
  id: string;
  userId: string;
  jobType: 'image_to_3d' | 'ai_render' | 'cad_ai';
  provider: string;
  providerJobId?: string;
  status: 'pending' | 'processing' | 'completed' | 'failed';
  prompt?: string;
  costCredits: number;
  inputR2Key?: string;
  previewUrl?: string;
  outputR2Key?: string;
  isUnlocked: boolean;
  createdAt: number;
  updatedAt: number;
}

export interface AppConfig {
  openaiApiKey: string;
  openaiBaseUrl: string;
  openaiModel: string;
  openaiImageModel: string;
  falApiKey: string;
  tripoApiKey: string;
  paypalClientId: string;
  paypalClientSecret: string;
  paypalMode: 'sandbox' | 'live';
  paypalProductId: string;
  paypalProPlanId: string;
  paypalStudioPlanId: string;
  paypalWebhookId: string;
  waffoMerchantId: string;
  waffoPrivateKey: string;
  waffoEnv: 'test' | 'prod';
  waffoStarterProductId: string;
  waffoProProductId: string;
  waffoStudioProductId: string;
  waffoWebhookPublicKey: string;
  affiliateQuoteUrl: string;
  gaMeasurementId: string;
}

interface D1Prepared {
  bind(...values: unknown[]): D1Prepared;
  first<T = Record<string, unknown>>(): Promise<T | null>;
  all<T = Record<string, unknown>>(): Promise<{ results?: T[] }>;
  run(): Promise<{ meta?: { changes?: number } }>;
}

interface D1Binding {
  prepare(query: string): D1Prepared;
}

async function getD1(): Promise<D1Binding | null> {
  try {
    const ctx = await getCloudflareContext({ async: true });
    const env = ctx?.env as unknown as { DB?: D1Binding } | undefined;
    return env?.DB || null;
  } catch {
    return null;
  }
}

interface PersistedData {
  users: UserRecord[];
  subscriptions: SubscriptionRecord[];
  orders: PaymentOrderRecord[];
  ledger: CreditLedgerRecord[];
  jobs: AiJobRecord[];
  config?: AppConfig;
}

const DATA_DIR = path.join(process.cwd(), '.data');
const DATA_FILE = path.join(DATA_DIR, 'stepcraft-db.json');
const g = globalThis as unknown as { __stepcraftDb?: PersistedData };

function loadLocal(): PersistedData {
  if (g.__stepcraftDb) return g.__stepcraftDb;
  let loaded: PersistedData | null = null;
  try {
    if (fs.existsSync(DATA_FILE)) {
      loaded = JSON.parse(fs.readFileSync(DATA_FILE, 'utf-8')) as PersistedData;
    }
  } catch {
    loaded = null;
  }
  g.__stepcraftDb = loaded || {
    users: [],
    subscriptions: [],
    orders: [],
    ledger: [],
    jobs: [],
  };
  return g.__stepcraftDb;
}

function saveLocal(state: PersistedData) {
  try {
    if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
    fs.writeFileSync(DATA_FILE, JSON.stringify(state, null, 2), 'utf-8');
  } catch {
    // Ignore on read-only fs
  }
}

function mapD1User(r: Record<string, unknown>): UserRecord {
  return {
    id: String(r.id),
    email: String(r.email),
    passwordHash: String(r.password_hash),
    name: String(r.name || ''),
    role: (r.role as 'user' | 'admin') || 'user',
    plan: (r.plan as PlanType) || 'free',
    monthlyCredits: Number(r.monthly_credits || 0),
    topupCredits: Number(r.topup_credits || 0),
    createdAt: Number(r.created_at),
    updatedAt: Number(r.updated_at),
  };
}

export const db = {
  async getUserById(id: string): Promise<UserRecord | undefined> {
    const d1 = await getD1();
    if (d1) {
      const row = await d1.prepare('SELECT * FROM users WHERE id = ?').bind(id).first();
      return row ? mapD1User(row) : undefined;
    }
    return loadLocal().users.find((u) => u.id === id);
  },

  async getUserByEmail(email: string): Promise<UserRecord | undefined> {
    const norm = email.trim().toLowerCase();
    const d1 = await getD1();
    if (d1) {
      const row = await d1.prepare('SELECT * FROM users WHERE lower(email) = ?').bind(norm).first();
      return row ? mapD1User(row) : undefined;
    }
    return loadLocal().users.find((u) => u.email.toLowerCase() === norm);
  },

  async createUser(user: UserRecord): Promise<UserRecord> {
    const d1 = await getD1();
    if (d1) {
      const cnt = await d1.prepare('SELECT COUNT(*) as c FROM users').first<{ c: number }>();
      if (!cnt || Number(cnt.c) === 0) {
        user.role = 'admin';
      }
      await d1
        .prepare(
          'INSERT INTO users (id, email, password_hash, name, role, plan, monthly_credits, topup_credits, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)'
        )
        .bind(
          user.id,
          user.email,
          user.passwordHash,
          user.name,
          user.role,
          user.plan,
          user.monthlyCredits,
          user.topupCredits,
          user.createdAt,
          user.updatedAt
        )
        .run();

      await d1
        .prepare(
          'INSERT INTO credit_ledger (id, user_id, delta, bucket, balance_after, reason, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)'
        )
        .bind(
          crypto.randomUUID(),
          user.id,
          user.topupCredits,
          'topup',
          user.monthlyCredits + user.topupCredits,
          'signup_bonus',
          Date.now()
        )
        .run();
      return user;
    }

    const state = loadLocal();
    if (state.users.length === 0) user.role = 'admin';
    state.users.push(user);
    state.ledger.unshift({
      id: crypto.randomUUID(),
      userId: user.id,
      delta: user.topupCredits,
      bucket: 'topup',
      balanceAfter: user.monthlyCredits + user.topupCredits,
      reason: 'signup_bonus',
      createdAt: Date.now(),
    });
    saveLocal(state);
    return user;
  },

  async updateUser(id: string, patch: Partial<UserRecord>): Promise<UserRecord | undefined> {
    const d1 = await getD1();
    if (d1) {
      const existing = await this.getUserById(id);
      if (!existing) return undefined;
      const merged = { ...existing, ...patch, updatedAt: Date.now() };
      await d1
        .prepare(
          'UPDATE users SET name = ?, password_hash = ?, plan = ?, monthly_credits = ?, topup_credits = ?, updated_at = ? WHERE id = ?'
        )
        .bind(
          merged.name,
          merged.passwordHash,
          merged.plan,
          merged.monthlyCredits,
          merged.topupCredits,
          merged.updatedAt,
          id
        )
        .run();
      return merged;
    }

    const state = loadLocal();
    const user = state.users.find((u) => u.id === id);
    if (!user) return undefined;
    Object.assign(user, patch, { updatedAt: Date.now() });
    saveLocal(state);
    return user;
  },

  async ensureEffectivePlan(userId: string): Promise<UserRecord | undefined> {
    const user = await this.getUserById(userId);
    if (!user) return undefined;

    if (user.plan === 'pro' || user.plan === 'studio') {
      const sub = await this.getActiveSubscription(userId);
      if (sub && sub.currentPeriodEnd < Date.now()) {
        const d1 = await getD1();
        if (d1) {
          await d1
            .prepare("UPDATE subscriptions SET status = 'expired', updated_at = ? WHERE id = ?")
            .bind(Date.now(), sub.id)
            .run();
        }
        return this.updateUser(userId, { plan: 'free', monthlyCredits: 0 });
      }
    }
    return user;
  },

  async deductCredits(userId: string, amount: number, refId?: string): Promise<number> {
    const user = await this.ensureEffectivePlan(userId);
    if (!user) throw new Error('USER_NOT_FOUND');

    const total = user.monthlyCredits + user.topupCredits;
    if (total < amount) throw new Error('INSUFFICIENT_CREDITS');

    let remainingToDeduct = amount;
    let bucketUsed: 'monthly' | 'topup' = 'topup';
    let monthly = user.monthlyCredits;
    let topup = user.topupCredits;

    if (monthly > 0) {
      const fromMonthly = Math.min(monthly, remainingToDeduct);
      monthly -= fromMonthly;
      remainingToDeduct -= fromMonthly;
      bucketUsed = 'monthly';
    }
    if (remainingToDeduct > 0) {
      topup -= remainingToDeduct;
      bucketUsed = 'topup';
    }

    const newBalance = monthly + topup;
    const d1 = await getD1();
    if (d1) {
      const upd = await d1
        .prepare(
          'UPDATE users SET monthly_credits = ?, topup_credits = ?, updated_at = ? WHERE id = ? AND monthly_credits = ? AND topup_credits = ?'
        )
        .bind(monthly, topup, Date.now(), userId, user.monthlyCredits, user.topupCredits)
        .run();
      if ((upd?.meta?.changes ?? 0) !== 1) throw new Error('INSUFFICIENT_CREDITS');
      await d1
        .prepare(
          'INSERT INTO credit_ledger (id, user_id, delta, bucket, balance_after, reason, ref_id, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)'
        )
        .bind(crypto.randomUUID(), userId, -amount, bucketUsed, newBalance, 'ai_job', refId || '', Date.now())
        .run();
    } else {
      await this.updateUser(userId, { monthlyCredits: monthly, topupCredits: topup });
      const state = loadLocal();
      state.ledger.unshift({
        id: crypto.randomUUID(),
        userId,
        delta: -amount,
        bucket: bucketUsed,
        balanceAfter: newBalance,
        reason: 'ai_job',
        refId,
        createdAt: Date.now(),
      });
      saveLocal(state);
    }
    return newBalance;
  },

  async refundCredits(userId: string, amount: number, refId?: string): Promise<number> {
    const user = await this.getUserById(userId);
    if (!user) throw new Error('USER_NOT_FOUND');

    const bucket: 'monthly' | 'topup' =
      user.plan === 'pro' || user.plan === 'studio' ? 'monthly' : 'topup';
    const monthly = bucket === 'monthly' ? user.monthlyCredits + amount : user.monthlyCredits;
    const topup = bucket === 'topup' ? user.topupCredits + amount : user.topupCredits;
    const newBalance = monthly + topup;

    await this.updateUser(userId, { monthlyCredits: monthly, topupCredits: topup });

    const d1 = await getD1();
    if (d1) {
      await d1
        .prepare(
          'INSERT INTO credit_ledger (id, user_id, delta, bucket, balance_after, reason, ref_id, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)'
        )
        .bind(crypto.randomUUID(), userId, amount, bucket, newBalance, 'refund_rollback', refId || '', Date.now())
        .run();
    } else {
      const state = loadLocal();
      state.ledger.unshift({
        id: crypto.randomUUID(),
        userId,
        delta: amount,
        bucket,
        balanceAfter: newBalance,
        reason: 'refund_rollback',
        refId,
        createdAt: Date.now(),
      });
      saveLocal(state);
    }
    return newBalance;
  },

  async processPaymentIdempotent(input: {
    eventId: string;
    userId: string;
    plan: PlanType;
    amountCents: number;
    orderId?: string;
    provider?: string;
    externalSubId?: string;
  }): Promise<{ deduplicated: boolean; credits: number; plan: PlanType }> {
    const user = await this.getUserById(input.userId);
    if (!user) throw new Error('USER_NOT_FOUND');

    const d1 = await getD1();
    const now = Date.now();

    if (d1) {
      const dup = await d1
        .prepare('SELECT id FROM payment_orders WHERE external_event_id = ?')
        .bind(input.eventId)
        .first();
      if (dup) {
        return {
          deduplicated: true,
          credits: user.monthlyCredits + user.topupCredits,
          plan: user.plan,
        };
      }

      const orderId = input.orderId || crypto.randomUUID();
      await d1
        .prepare(
          `INSERT INTO payment_orders (id, user_id, plan, amount_cents, currency, status, external_event_id, created_at, paid_at)
           VALUES (?, ?, ?, ?, 'USD', 'paid', ?, ?, ?)
           ON CONFLICT(id) DO UPDATE SET status='paid', external_event_id=excluded.external_event_id, paid_at=excluded.paid_at`
        )
        .bind(orderId, input.userId, input.plan, input.amountCents, input.eventId, now, now)
        .run();

      let delta = 50;
      let bucket: 'monthly' | 'topup' = 'topup';
      let nextMonthly = user.monthlyCredits;
      let nextTopup = user.topupCredits;
      let nextPlan: PlanType = user.plan;

      if (input.plan === 'starter') {
        delta = 50;
        nextTopup += delta;
        if (nextPlan === 'free') nextPlan = 'starter';
      } else if (input.plan === 'pro' || input.plan === 'studio') {
        delta = input.plan === 'pro' ? 500 : 1000;
        bucket = 'monthly';
        nextMonthly += delta;
        nextPlan = input.plan;
        const days = input.plan === 'studio' ? 365 : 30;
        await d1
          .prepare(
            'INSERT INTO subscriptions (id, user_id, plan, status, provider, external_sub_id, cancel_at_period_end, current_period_start, current_period_end, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, 0, ?, ?, ?, ?)'
          )
          .bind(
            crypto.randomUUID(),
            input.userId,
            input.plan,
            'active',
            input.provider || 'waffo',
            input.externalSubId || '',
            now,
            now + days * 86400 * 1000,
            now,
            now
          )
          .run();
      }

      await this.updateUser(input.userId, {
        plan: nextPlan,
        monthlyCredits: nextMonthly,
        topupCredits: nextTopup,
      });

      const balanceAfter = nextMonthly + nextTopup;
      await d1
        .prepare(
          'INSERT INTO credit_ledger (id, user_id, delta, bucket, balance_after, reason, ref_id, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)'
        )
        .bind(crypto.randomUUID(), input.userId, delta, bucket, balanceAfter, 'purchase', orderId, now)
        .run();

      return { deduplicated: false, credits: balanceAfter, plan: nextPlan };
    }

    // Local JSON fallback
    const state = loadLocal();
    if (state.orders.some((o) => o.externalEventId === input.eventId)) {
      return {
        deduplicated: true,
        credits: user.monthlyCredits + user.topupCredits,
        plan: user.plan,
      };
    }

    const order: PaymentOrderRecord = (input.orderId
      ? state.orders.find((o) => o.id === input.orderId)
      : undefined) || {
      id: input.orderId || crypto.randomUUID(),
      userId: input.userId,
      plan: input.plan,
      amountCents: input.amountCents,
      currency: 'USD',
      status: 'paid',
      externalEventId: input.eventId,
      createdAt: now,
      paidAt: now,
    };
    order.status = 'paid';
    order.externalEventId = input.eventId;
    order.paidAt = now;
    if (!state.orders.some((o) => o.id === order.id)) state.orders.unshift(order);

    const localUser = state.users.find((u) => u.id === input.userId)!;
    let delta = 50;
    let bucket: 'monthly' | 'topup' = 'topup';
    if (input.plan === 'starter') {
      delta = 50;
      localUser.topupCredits += delta;
      if (localUser.plan === 'free') localUser.plan = 'starter';
    } else if (input.plan === 'pro' || input.plan === 'studio') {
      delta = input.plan === 'pro' ? 500 : 1000;
      bucket = 'monthly';
      localUser.monthlyCredits += delta;
      localUser.plan = input.plan;
      const days = input.plan === 'studio' ? 365 : 30;
      state.subscriptions.unshift({
        id: crypto.randomUUID(),
        userId: input.userId,
        plan: input.plan,
        status: 'active',
        provider: input.provider || 'waffo',
        externalSubId: input.externalSubId || '',
        cancelAtPeriodEnd: false,
        currentPeriodStart: now,
        currentPeriodEnd: now + days * 86400 * 1000,
        createdAt: now,
        updatedAt: now,
      });
    }
    localUser.updatedAt = now;
    const balanceAfter = localUser.monthlyCredits + localUser.topupCredits;
    state.ledger.unshift({
      id: crypto.randomUUID(),
      userId: input.userId,
      delta,
      bucket,
      balanceAfter,
      reason: 'purchase',
      refId: order.id,
      createdAt: now,
    });
    saveLocal(state);
    return { deduplicated: false, credits: balanceAfter, plan: localUser.plan };
  },

  async createOrder(order: PaymentOrderRecord): Promise<PaymentOrderRecord> {
    const d1 = await getD1();
    if (d1) {
      await d1
        .prepare(
          'INSERT INTO payment_orders (id, user_id, plan, amount_cents, currency, status, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)'
        )
        .bind(order.id, order.userId, order.plan, order.amountCents, order.currency, order.status, order.createdAt)
        .run();
      return order;
    }
    const state = loadLocal();
    state.orders.unshift(order);
    saveLocal(state);
    return order;
  },

  async getOrderById(orderId: string): Promise<PaymentOrderRecord | undefined> {
    const d1 = await getD1();
    if (d1) {
      const r = await d1.prepare('SELECT * FROM payment_orders WHERE id = ?').bind(orderId).first();
      if (!r) return undefined;
      return {
        id: String(r.id),
        userId: String(r.user_id),
        plan: r.plan as PlanType,
        amountCents: Number(r.amount_cents),
        currency: String(r.currency),
        status: r.status as 'pending' | 'paid' | 'refunded',
        externalEventId: r.external_event_id ? String(r.external_event_id) : undefined,
        createdAt: Number(r.created_at),
        paidAt: r.paid_at ? Number(r.paid_at) : undefined,
      };
    }
    return loadLocal().orders.find((o) => o.id === orderId);
  },

  async getOrders(userId: string): Promise<PaymentOrderRecord[]> {
    const d1 = await getD1();
    if (d1) {
      const res = await d1
        .prepare('SELECT * FROM payment_orders WHERE user_id = ? ORDER BY created_at DESC LIMIT 30')
        .bind(userId)
        .all();
      return (res.results || []).map((r) => ({
        id: String(r.id),
        userId: String(r.user_id),
        plan: r.plan as PlanType,
        amountCents: Number(r.amount_cents),
        currency: String(r.currency),
        status: r.status as 'pending' | 'paid' | 'refunded',
        externalEventId: r.external_event_id ? String(r.external_event_id) : undefined,
        createdAt: Number(r.created_at),
        paidAt: r.paid_at ? Number(r.paid_at) : undefined,
      }));
    }
    return loadLocal().orders.filter((o) => o.userId === userId);
  },

  async getActiveSubscription(userId: string): Promise<SubscriptionRecord | undefined> {
    const d1 = await getD1();
    if (d1) {
      const r = await d1
        .prepare("SELECT * FROM subscriptions WHERE user_id = ? AND status = 'active' ORDER BY created_at DESC LIMIT 1")
        .bind(userId)
        .first();
      if (!r) return undefined;
      return {
        id: String(r.id),
        userId: String(r.user_id),
        plan: r.plan as 'pro' | 'studio',
        status: r.status as 'active' | 'canceled' | 'expired',
        provider: String(r.provider),
        externalSubId: r.external_sub_id ? String(r.external_sub_id) : '',
        cancelAtPeriodEnd: Boolean(r.cancel_at_period_end),
        currentPeriodStart: Number(r.current_period_start),
        currentPeriodEnd: Number(r.current_period_end),
        createdAt: Number(r.created_at),
        updatedAt: Number(r.updated_at),
      };
    }
    return loadLocal().subscriptions.find((s) => s.userId === userId && s.status === 'active');
  },

  async toggleCancelSubscription(userId: string, cancel: boolean): Promise<SubscriptionRecord | undefined> {
    const sub = await this.getActiveSubscription(userId);
    if (!sub) return undefined;
    const d1 = await getD1();
    if (d1) {
      await d1
        .prepare('UPDATE subscriptions SET cancel_at_period_end = ?, updated_at = ? WHERE id = ?')
        .bind(cancel ? 1 : 0, Date.now(), sub.id)
        .run();
      return { ...sub, cancelAtPeriodEnd: cancel };
    }
    const state = loadLocal();
    const localSub = state.subscriptions.find((s) => s.id === sub.id)!;
    localSub.cancelAtPeriodEnd = cancel;
    localSub.updatedAt = Date.now();
    saveLocal(state);
    return localSub;
  },

  async getLedger(userId: string): Promise<CreditLedgerRecord[]> {
    const d1 = await getD1();
    if (d1) {
      const res = await d1
        .prepare('SELECT * FROM credit_ledger WHERE user_id = ? ORDER BY created_at DESC LIMIT 30')
        .bind(userId)
        .all();
      return (res.results || []).map((r) => ({
        id: String(r.id),
        userId: String(r.user_id),
        delta: Number(r.delta),
        bucket: r.bucket as 'monthly' | 'topup',
        balanceAfter: Number(r.balance_after),
        reason: r.reason as CreditLedgerRecord['reason'],
        refId: r.ref_id ? String(r.ref_id) : undefined,
        createdAt: Number(r.created_at),
      }));
    }
    return loadLocal().ledger.filter((l) => l.userId === userId).slice(0, 30);
  },

  async createJob(job: AiJobRecord): Promise<AiJobRecord> {
    const d1 = await getD1();
    if (d1) {
      await d1
        .prepare(
          'INSERT INTO ai_jobs (id, user_id, job_type, provider, provider_job_id, status, prompt, cost_credits, input_r2_key, preview_url, output_r2_key, is_unlocked, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)'
        )
        .bind(
          job.id,
          job.userId,
          job.jobType,
          job.provider,
          job.providerJobId || '',
          job.status,
          job.prompt || '',
          job.costCredits,
          job.inputR2Key || '',
          job.previewUrl || '',
          job.outputR2Key || '',
          job.isUnlocked ? 1 : 0,
          job.createdAt,
          job.updatedAt
        )
        .run();
      return job;
    }
    const state = loadLocal();
    state.jobs.unshift(job);
    saveLocal(state);
    return job;
  },

  async getJob(jobId: string): Promise<AiJobRecord | undefined> {
    const d1 = await getD1();
    if (d1) {
      const r = await d1.prepare('SELECT * FROM ai_jobs WHERE id = ?').bind(jobId).first();
      if (!r) return undefined;
      return {
        id: String(r.id),
        userId: String(r.user_id),
        jobType: r.job_type as AiJobRecord['jobType'],
        provider: String(r.provider),
        providerJobId: r.provider_job_id ? String(r.provider_job_id) : undefined,
        status: r.status as AiJobRecord['status'],
        prompt: r.prompt ? String(r.prompt) : undefined,
        costCredits: Number(r.cost_credits),
        inputR2Key: r.input_r2_key ? String(r.input_r2_key) : undefined,
        previewUrl: r.preview_url ? String(r.preview_url) : undefined,
        outputR2Key: r.output_r2_key ? String(r.output_r2_key) : undefined,
        isUnlocked: Boolean(r.is_unlocked),
        createdAt: Number(r.created_at),
        updatedAt: Number(r.updated_at),
      };
    }
    return loadLocal().jobs.find((j) => j.id === jobId);
  },

  async getJobsByUser(userId: string): Promise<AiJobRecord[]> {
    const d1 = await getD1();
    if (d1) {
      const res = await d1
        .prepare('SELECT * FROM ai_jobs WHERE user_id = ? ORDER BY created_at DESC LIMIT 25')
        .bind(userId)
        .all();
      return (res.results || []).map((r) => ({
        id: String(r.id),
        userId: String(r.user_id),
        jobType: r.job_type as AiJobRecord['jobType'],
        provider: String(r.provider),
        status: r.status as AiJobRecord['status'],
        prompt: r.prompt ? String(r.prompt) : undefined,
        costCredits: Number(r.cost_credits),
        isUnlocked: Boolean(r.is_unlocked),
        createdAt: Number(r.created_at),
        updatedAt: Number(r.updated_at),
      }));
    }
    return loadLocal().jobs.filter((j) => j.userId === userId).slice(0, 25);
  },

  async updateJob(jobId: string, patch: Partial<AiJobRecord>): Promise<AiJobRecord | undefined> {
    const existing = await this.getJob(jobId);
    if (!existing) return undefined;
    const merged = { ...existing, ...patch, updatedAt: Date.now() };
    const d1 = await getD1();
    if (d1) {
      await d1
        .prepare(
          'UPDATE ai_jobs SET status = ?, preview_url = ?, output_r2_key = ?, is_unlocked = ?, updated_at = ? WHERE id = ?'
        )
        .bind(
          merged.status,
          merged.previewUrl || '',
          merged.outputR2Key || '',
          merged.isUnlocked ? 1 : 0,
          merged.updatedAt,
          jobId
        )
        .run();
      return merged;
    }
    const state = loadLocal();
    const localJob = state.jobs.find((j) => j.id === jobId)!;
    Object.assign(localJob, patch, { updatedAt: Date.now() });
    saveLocal(state);
    return localJob;
  },

  async failAndRefundExpiredJob(jobId: string): Promise<boolean> {
    const existing = await this.getJob(jobId);
    if (!existing || existing.status !== 'processing') return false;
    const now = Date.now();
    const d1 = await getD1();
    if (d1) {
      const res = await d1
        .prepare("UPDATE ai_jobs SET status = 'failed', updated_at = ? WHERE id = ? AND status = 'processing'")
        .bind(now, jobId)
        .run();
      if ((res?.meta?.changes ?? 0) !== 1) return false;
      if (existing.costCredits > 0) {
        await this.refundCredits(existing.userId, existing.costCredits, jobId);
      }
      return true;
    }
    const state = loadLocal();
    const localJob = state.jobs.find((j) => j.id === jobId);
    if (!localJob || localJob.status !== 'processing') return false;
    localJob.status = 'failed';
    localJob.updatedAt = now;
    saveLocal(state);
    if (localJob.costCredits > 0) {
      await this.refundCredits(localJob.userId, localJob.costCredits, jobId);
    }
    return true;
  },

  async getConfig(): Promise<AppConfig> {
    const d1 = await getD1();
    let stored: Partial<AppConfig> = {};
    if (d1) {
      const row = await d1
        .prepare("SELECT value FROM app_config WHERE key = 'main'")
        .first<{ value: string }>();
      if (row?.value) {
        try {
          stored = JSON.parse(row.value) as Partial<AppConfig>;
        } catch {
          stored = {};
        }
      }
    } else {
      stored = loadLocal().config || {};
    }

    return {
      openaiApiKey: stored.openaiApiKey || process.env.OPENAI_API_KEY || '',
      openaiBaseUrl:
        stored.openaiBaseUrl ||
        process.env.OPENAI_BASE_URL ||
        'https://api.openai.com/v1',
      openaiModel: stored.openaiModel || process.env.OPENAI_MODEL || 'gpt-6-luna',
      openaiImageModel:
        stored.openaiImageModel ||
        process.env.OPENAI_IMAGE_MODEL ||
        'gpt-image-1',
      falApiKey: stored.falApiKey || process.env.FAL_KEY || '',
      tripoApiKey: stored.tripoApiKey || process.env.TRIPO_API_KEY || '',
      paypalClientId: stored.paypalClientId || process.env.PAYPAL_CLIENT_ID || '',
      paypalClientSecret: stored.paypalClientSecret || process.env.PAYPAL_CLIENT_SECRET || '',
      paypalMode:
        stored.paypalMode === 'live' || process.env.PAYPAL_MODE === 'live'
          ? 'live'
          : 'sandbox',
      paypalProductId: stored.paypalProductId || process.env.PAYPAL_PRODUCT_ID || '',
      paypalProPlanId: stored.paypalProPlanId || process.env.PAYPAL_PRO_PLAN_ID || '',
      paypalStudioPlanId: stored.paypalStudioPlanId || process.env.PAYPAL_STUDIO_PLAN_ID || '',
      paypalWebhookId: stored.paypalWebhookId || process.env.PAYPAL_WEBHOOK_ID || '',
      waffoMerchantId: stored.waffoMerchantId || process.env.WAFFO_MERCHANT_ID || '',
      waffoPrivateKey: stored.waffoPrivateKey || process.env.WAFFO_PRIVATE_KEY || '',
      waffoEnv:
        stored.waffoEnv === 'prod' || process.env.WAFFO_ENVIRONMENT === 'prod'
          ? 'prod'
          : 'test',
      waffoStarterProductId:
        stored.waffoStarterProductId || process.env.WAFFO_STARTER_PRODUCT_ID || '',
      waffoProProductId:
        stored.waffoProProductId || process.env.WAFFO_PRO_PRODUCT_ID || '',
      waffoStudioProductId:
        stored.waffoStudioProductId || process.env.WAFFO_STUDIO_PRODUCT_ID || '',
      waffoWebhookPublicKey:
        stored.waffoWebhookPublicKey || process.env.WAFFO_WEBHOOK_PUBLIC_KEY || '',
      affiliateQuoteUrl:
        stored.affiliateQuoteUrl ||
        process.env.AFFILIATE_QUOTE_URL ||
        'https://www.pcbway.com/rapid-prototyping/',
      gaMeasurementId:
        stored.gaMeasurementId ??
        process.env.NEXT_PUBLIC_GA_ID ??
        '',
    };
  },

  async updateConfig(patch: Partial<AppConfig>): Promise<AppConfig> {
    const current = await this.getConfig();
    const next = { ...current, ...patch };
    const d1 = await getD1();
    if (d1) {
      await d1
        .prepare(
          "INSERT INTO app_config (key, value, updated_at) VALUES ('main', ?, ?) ON CONFLICT(key) DO UPDATE SET value=excluded.value, updated_at=excluded.updated_at"
        )
        .bind(JSON.stringify(next), Date.now())
        .run();
      return next;
    }
    const state = loadLocal();
    state.config = next;
    saveLocal(state);
    return next;
  },

  async getAdminOverview() {
    const d1 = await getD1();
    if (d1) {
      const usersRes = await d1
        .prepare('SELECT id, email, name, role, plan, monthly_credits, topup_credits, created_at FROM users ORDER BY created_at DESC LIMIT 100')
        .all();
      const jobsCnt = await d1.prepare('SELECT COUNT(*) as c FROM ai_jobs').first<{ c: number }>();
      const revRes = await d1
        .prepare("SELECT COALESCE(SUM(amount_cents), 0) as total FROM payment_orders WHERE status = 'paid'")
        .first<{ total: number }>();
      const users = (usersRes.results || []).map((r) => ({
        id: String(r.id),
        email: String(r.email),
        name: String(r.name || ''),
        role: String(r.role || 'user'),
        plan: String(r.plan || 'free'),
        credits: Number(r.monthly_credits || 0) + Number(r.topup_credits || 0),
        createdAt: Number(r.created_at),
      }));
      return {
        stats: {
          totalUsers: users.length,
          proUsers: users.filter((u) => u.plan === 'pro' || u.plan === 'studio').length,
          totalJobs: Number(jobsCnt?.c || 0),
          totalRevenueUsd: (Number(revRes?.total || 0) / 100).toFixed(2),
        },
        users,
      };
    }

    const state = loadLocal();
    const totalRevenueCents = state.orders
      .filter((o) => o.status === 'paid')
      .reduce((acc, o) => acc + o.amountCents, 0);

    return {
      stats: {
        totalUsers: state.users.length,
        proUsers: state.users.filter((u) => u.plan === 'pro' || u.plan === 'studio').length,
        totalJobs: state.jobs.length,
        totalRevenueUsd: (totalRevenueCents / 100).toFixed(2),
      },
      users: state.users.map((u) => ({
        id: u.id,
        email: u.email,
        name: u.name,
        role: u.role,
        plan: u.plan,
        credits: u.monthlyCredits + u.topupCredits,
        createdAt: u.createdAt,
      })),
    };
  },
};

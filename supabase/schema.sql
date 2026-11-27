-- StepCraft AI Database Schema (Supabase Postgres)
-- Run this in Supabase SQL Editor to initialize tables, RLS, triggers, and atomic credit deduction.

create extension if not exists "pgcrypto";

-- 1. Profiles
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  credits integer not null default 20, -- 20 free signup bonus credits
  plan text not null default 'free' check (plan in ('free', 'starter', 'pro', 'studio')),
  customer_id text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 2. AI Jobs
create table if not exists public.ai_jobs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.profiles(id) on delete cascade not null,
  job_type text not null check (job_type in ('image_to_3d', 'ai_render')),
  provider text not null default 'mock',
  provider_job_id text,
  status text not null default 'pending' check (status in ('pending', 'processing', 'completed', 'failed')),
  prompt text,
  cost_credits integer not null default 10,
  input_r2_key text,
  preview_url text,
  output_r2_key text,
  is_unlocked boolean not null default false,
  error_msg text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 3. Credit Transactions (Idempotent Ledger)
create table if not exists public.credit_transactions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.profiles(id) on delete cascade not null,
  amount integer not null,
  reason text not null check (reason in ('signup_bonus', 'ai_job', 'purchase', 'refund_rollback')),
  external_event_id text unique,
  created_at timestamptz not null default now()
);

-- RLS Policies
alter table public.profiles enable row level security;
alter table public.ai_jobs enable row level security;
alter table public.credit_transactions enable row level security;

create policy "Users can view own profile"
  on public.profiles for select using (auth.uid() = id);

create policy "Users can view own ai_jobs"
  on public.ai_jobs for select using (auth.uid() = user_id);

create policy "Users can view own transactions"
  on public.credit_transactions for select using (auth.uid() = user_id);

-- Auto-create profile & grant 20 signup credits
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, email, credits, plan)
  values (new.id, coalesce(new.email, ''), 20, 'free');

  insert into public.credit_transactions (user_id, amount, reason)
  values (new.id, 20, 'signup_bonus');

  return new;
end;
$$ language plpgsql security definer;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- Atomic credit deduction (prevents race condition / negative balance)
create or replace function public.deduct_credits(p_user_id uuid, p_amount integer)
returns integer as $$
declare
  remaining integer;
begin
  update public.profiles
  set credits = credits - p_amount,
      updated_at = now()
  where id = p_user_id and credits >= p_amount
  returning credits into remaining;

  if remaining is null then
    raise exception 'INSUFFICIENT_CREDITS';
  end if;

  insert into public.credit_transactions (user_id, amount, reason)
  values (p_user_id, -p_amount, 'ai_job');

  return remaining;
end;
$$ language plpgsql security definer;

-- Atomic credit top-up (idempotent via external_event_id)
create or replace function public.add_credits_idempotent(
  p_user_id uuid,
  p_amount integer,
  p_reason text,
  p_event_id text,
  p_plan text default null
)
returns integer as $$
declare
  new_balance integer;
begin
  insert into public.credit_transactions (user_id, amount, reason, external_event_id)
  values (p_user_id, p_amount, p_reason, p_event_id);

  update public.profiles
  set credits = credits + p_amount,
      plan = coalesce(p_plan, plan),
      updated_at = now()
  where id = p_user_id
  returning credits into new_balance;

  return new_balance;
end;
$$ language plpgsql security definer;

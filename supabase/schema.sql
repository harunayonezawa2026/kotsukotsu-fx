-- =============================================================================
-- コツコツFX手帳 — DB Schema
-- 対象：Supabase PostgreSQL
-- 実行場所：Supabase Dashboard → SQL Editor → New query → 全文貼り付け → Run
-- =============================================================================

-- -----------------------------------------------------------------------------
-- 1. trades : トレード記録の本体
-- -----------------------------------------------------------------------------
create table if not exists public.trades (
  id           uuid          primary key default gen_random_uuid(),
  user_id      uuid          not null references auth.users(id) on delete cascade,
  pair         text          not null,        -- USDJPY, GBPJPY etc.
  side         text          not null check (side in ('long','short')),
  entry_at     timestamptz   not null default now(),
  exit_at      timestamptz,
  entry_price  numeric(18,6) not null,
  exit_price   numeric(18,6),
  stop_price   numeric(18,6),
  tp_price     numeric(18,6),
  lot          numeric(10,3) not null,        -- 万通貨単位 (1=1万通貨)
  pnl_jpy      numeric(14,2),                  -- 確定損益（円）NULL=未決済
  pnl_pips     numeric(10,2),
  tags         text[]        not null default '{}',  -- ["BO","Failed BO","H1H2"] など
  rule_check   jsonb         not null default '{}'::jsonb, -- {"rule_id": true/false}
  memo         text,
  screenshot_url text,                          -- Supabase Storage の path
  created_at   timestamptz   not null default now(),
  updated_at   timestamptz   not null default now()
);

create index if not exists trades_user_entry_idx on public.trades(user_id, entry_at desc);

-- -----------------------------------------------------------------------------
-- 2. rules : 各ユーザーのマイルール
-- -----------------------------------------------------------------------------
create table if not exists public.rules (
  id          uuid        primary key default gen_random_uuid(),
  user_id     uuid        not null references auth.users(id) on delete cascade,
  text        text        not null,
  active      boolean     not null default true,
  sort_order  int         not null default 0,
  created_at  timestamptz not null default now()
);

create index if not exists rules_user_idx on public.rules(user_id, sort_order);

-- -----------------------------------------------------------------------------
-- 3. updated_at トリガー
-- -----------------------------------------------------------------------------
create or replace function public.set_updated_at() returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

drop trigger if exists trades_set_updated_at on public.trades;
create trigger trades_set_updated_at
  before update on public.trades
  for each row execute function public.set_updated_at();

-- -----------------------------------------------------------------------------
-- 4. Row Level Security (RLS) — 自分のデータしか見えない設計
-- -----------------------------------------------------------------------------
alter table public.trades enable row level security;
alter table public.rules  enable row level security;

drop policy if exists "trades: own rows select" on public.trades;
drop policy if exists "trades: own rows insert" on public.trades;
drop policy if exists "trades: own rows update" on public.trades;
drop policy if exists "trades: own rows delete" on public.trades;
create policy "trades: own rows select" on public.trades for select using (auth.uid() = user_id);
create policy "trades: own rows insert" on public.trades for insert with check (auth.uid() = user_id);
create policy "trades: own rows update" on public.trades for update using (auth.uid() = user_id);
create policy "trades: own rows delete" on public.trades for delete using (auth.uid() = user_id);

drop policy if exists "rules: own rows select" on public.rules;
drop policy if exists "rules: own rows insert" on public.rules;
drop policy if exists "rules: own rows update" on public.rules;
drop policy if exists "rules: own rows delete" on public.rules;
create policy "rules: own rows select" on public.rules for select using (auth.uid() = user_id);
create policy "rules: own rows insert" on public.rules for insert with check (auth.uid() = user_id);
create policy "rules: own rows update" on public.rules for update using (auth.uid() = user_id);
create policy "rules: own rows delete" on public.rules for delete using (auth.uid() = user_id);

-- -----------------------------------------------------------------------------
-- 5. Storage : screenshots バケット (private)
-- -----------------------------------------------------------------------------
insert into storage.buckets (id, name, public)
values ('screenshots', 'screenshots', false)
on conflict (id) do nothing;

drop policy if exists "screenshots: own files select" on storage.objects;
drop policy if exists "screenshots: own files insert" on storage.objects;
drop policy if exists "screenshots: own files delete" on storage.objects;

-- 各ユーザーは {user_id}/* 配下のみ読み書き可
create policy "screenshots: own files select" on storage.objects for select
  using ( bucket_id = 'screenshots' and auth.uid()::text = (storage.foldername(name))[1] );
create policy "screenshots: own files insert" on storage.objects for insert
  with check ( bucket_id = 'screenshots' and auth.uid()::text = (storage.foldername(name))[1] );
create policy "screenshots: own files delete" on storage.objects for delete
  using ( bucket_id = 'screenshots' and auth.uid()::text = (storage.foldername(name))[1] );

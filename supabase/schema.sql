-- Gooba Client website — Supabase setup
--
-- Run this once in the Supabase SQL editor
-- (Dashboard → Project Settings → SQL Editor → New query).
-- Everything the admin panel and the download counter need lives here.
-- Safe to re-run: all statements are idempotent.

/* -------------------------------------------------------------------------- */
/* 1. private bucket for the client JARs                                      */
/* -------------------------------------------------------------------------- */

-- The bucket stays PRIVATE. Visitors never hit Supabase directly with a
-- permanent URL; the server mints a short-lived signed link instead.
insert into storage.buckets (id, name, public, file_size_limit)
values ('jars', 'jars', false, 134217728) -- 128 MB
on conflict (id) do update
  set public = false,
      file_size_limit = excluded.file_size_limit;

/* -------------------------------------------------------------------------- */
/* 2. durable download log                                                    */
/* -------------------------------------------------------------------------- */
/*
 * One row per download. The total shown in the admin panel is the exact row
 * count, so it survives redeploys, restarts and serverless cold starts —
 * unlike a counter cached in memory or written into a read-only filesystem.
 */
create table if not exists public.download_log (
  id          bigint generated always as identity primary key,
  at          timestamptz  not null default now(),
  release_id  text         not null default '',
  version     text         not null default '',
  file_name   text         not null default ''
);

create index if not exists download_log_at_idx      on public.download_log (at desc);
create index if not exists download_log_version_idx on public.download_log (version);

/* -------------------------------------------------------------------------- */
/* 3. release records (so the admin panel works on a read-only host)           */
/* -------------------------------------------------------------------------- */
/*
 * data/settings.json cannot be written on Vercel. Storing the release list
 * here means "publish", "unpublish" and release notes work from the admin
 * panel in production instead of requiring a redeploy.
 * `body` holds one release as JSON. Exactly one row may be published.
 */
create table if not exists public.release_log (
  id          text primary key,
  published   boolean     not null default false,
  sort_order  integer     not null default 0,
  body        jsonb       not null default '{}'::jsonb,
  updated_at  timestamptz not null default now()
);

create index if not exists release_log_order_idx on public.release_log (sort_order, updated_at desc);

/* -------------------------------------------------------------------------- */
/* 4. row level security                                                       */
/* -------------------------------------------------------------------------- */
/*
 * RLS is ON and no public policies are created. That means the anon key can
 * read nothing and write nothing — only the service-role key used by the
 * server can touch these tables and the bucket.
 */
alter table public.download_log enable row level security;
alter table public.release_log  enable row level security;

revoke all on table public.download_log from anon, authenticated;
revoke all on table public.release_log  from anon, authenticated;

-- Sanity check: with RLS enabled and no policies these return 0 rows, which is
-- correct. If you ever see rows here, a policy was added by mistake.
-- select count(*) from public.download_log;

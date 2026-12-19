-- Nazrene AI — Non-destructive CMS Schema Migration
-- Safe to run on an existing Supabase project.
-- Does NOT modify, drop, or truncate conversations, messages, or leads tables.

create extension if not exists pgcrypto;

-- 1. Canonical website content document (supports separate draft and published states)
create table if not exists public.site_content (
  id text primary key,
  draft_content jsonb not null,
  published_content jsonb not null,
  status text not null default 'published' check (status in ('draft', 'published')),
  updated_by text,
  published_by text,
  updated_at timestamptz not null default now(),
  published_at timestamptz
);

alter table public.site_content enable row level security;

-- Lock down direct public table access.
-- Public visitors receive only published_content through the server endpoint GET /api/content.
-- Authenticated administrators read/write drafts and publish via server routes guarded by requireAdminAuth.
revoke all on public.site_content from anon, authenticated;

-- 2. Media and assets registry
create table if not exists public.media_assets (
  id uuid primary key default gen_random_uuid(),
  label text not null,
  category text not null default 'general' check (category in ('hero', 'logo', 'service', 'illustration', 'general')),
  url text not null,
  storage_path text,
  alt_text text not null default '',
  mime_type text,
  size_bytes integer,
  created_by text,
  created_at timestamptz not null default now()
);

create index if not exists idx_media_assets_created_at on public.media_assets (created_at desc);
create index if not exists idx_media_assets_category on public.media_assets (category);

alter table public.media_assets enable row level security;
revoke all on public.media_assets from anon, authenticated;

-- 3. Administrator activity audit log
create table if not exists public.admin_activity_logs (
  id uuid primary key default gen_random_uuid(),
  admin_email text not null,
  action text not null,
  section text not null,
  summary text not null default '',
  created_at timestamptz not null default now()
);

create index if not exists idx_admin_activity_created_at on public.admin_activity_logs (created_at desc);

alter table public.admin_activity_logs enable row level security;
revoke all on public.admin_activity_logs from anon, authenticated;

-- 4. Optional Supabase Storage bucket for uploaded CMS media assets
-- Public read for published website images; writes happen only via server service_role.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'site-media',
  'site-media',
  true,
  2097152,
  array['image/png', 'image/jpeg', 'image/webp', 'image/gif']
)
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

-- Storage read policy for publicly served website media
do $$
begin
  if not exists (
    select 1 from pg_policies
    where schemaname = 'storage'
      and tablename = 'objects'
      and policyname = 'Public read access for site-media'
  ) then
    create policy "Public read access for site-media"
      on storage.objects for select
      using (bucket_id = 'site-media');
  end if;
end $$;

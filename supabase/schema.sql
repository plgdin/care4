-- Care4 CMS Supabase schema
-- Run this once in the Supabase Dashboard -> SQL Editor.

create table if not exists public.cms_documents (
  key text primary key,
  data jsonb not null,
  etag text not null,
  updated_at timestamptz not null default now()
);

create table if not exists public.cms_backups (
  id text primary key,
  data jsonb not null,
  created_at timestamptz not null default now()
);

-- Lock down direct browser access; the server API uses SUPABASE_SERVICE_ROLE_KEY.
alter table public.cms_documents enable row level security;
alter table public.cms_backups enable row level security;

revoke all on table public.cms_documents from anon, authenticated;
revoke all on table public.cms_backups from anon, authenticated;

grant usage on schema public to service_role;
grant all on table public.cms_documents to service_role;
grant all on table public.cms_backups to service_role;

-- Public media bucket for uploaded CMS images and PDF catalogues
insert into storage.buckets (id, name, public)
values ('care4-media', 'care4-media', true)
on conflict (id) do update set public = true;

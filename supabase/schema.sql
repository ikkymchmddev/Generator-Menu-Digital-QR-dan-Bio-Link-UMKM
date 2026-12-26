-- ============================================================================
-- MenuKita QR — Skema Database & Storage Supabase
-- Jalankan seluruh skrip ini di Supabase Dashboard -> SQL Editor -> Run
-- ============================================================================

-- 1. Tabel stores (1 baris = 1 toko milik user)
create table if not exists public.stores (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users (id) on delete cascade,
  slug text not null unique,
  name text not null,
  tagline text not null default '',
  whatsapp text not null default '',
  address text not null default '',
  maps_url text not null default '',
  hours text not null default '',
  instagram text not null default '',
  tiktok text not null default '',
  logo_url text not null default '',
  theme text not null default 'terracotta',
  custom_color text not null default '#C2410C',
  categories jsonb not null default '[]'::jsonb,
  items jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint stores_slug_format check (
    slug ~ '^[a-z0-9][a-z0-9-]{1,58}[a-z0-9]$'
  ),
  constraint stores_custom_color_format check (
    custom_color ~ '^#[0-9A-Fa-f]{6}$'
  )
);

create index if not exists stores_owner_id_idx on public.stores (owner_id);
create index if not exists stores_slug_idx on public.stores (slug);

-- 2. Trigger updated_at otomatis
create or replace function public.handle_stores_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists on_stores_updated on public.stores;
create trigger on_stores_updated
  before update on public.stores
  for each row
  execute function public.handle_stores_updated_at();

-- 3. Row Level Security (RLS) & Data API Grants
grant select on public.stores to anon, authenticated;
grant insert, update, delete on public.stores to authenticated;

alter table public.stores enable row level security;

-- Publik boleh membaca katalog toko (untuk halaman /s/:slug hasil scan QR)
drop policy if exists "Public can view stores" on public.stores;
create policy "Public can view stores"
  on public.stores
  for select
  to anon, authenticated
  using (true);

-- Hanya user login yang boleh menambah toko atas namanya sendiri
drop policy if exists "Users can create own stores" on public.stores;
create policy "Users can create own stores"
  on public.stores
  for insert
  to authenticated
  with check ((select auth.uid()) = owner_id);

-- Hanya pemilik yang boleh mengubah tokonya sendiri
drop policy if exists "Users can update own stores" on public.stores;
create policy "Users can update own stores"
  on public.stores
  for update
  to authenticated
  using ((select auth.uid()) = owner_id)
  with check ((select auth.uid()) = owner_id);

-- Hanya pemilik yang boleh menghapus tokonya sendiri
drop policy if exists "Users can delete own stores" on public.stores;
create policy "Users can delete own stores"
  on public.stores
  for delete
  to authenticated
  using ((select auth.uid()) = owner_id);

-- 4. Storage bucket untuk logo & foto produk menu
insert into storage.buckets (id, name, public)
values ('menu-images', 'menu-images', true)
on conflict (id) do update set public = true;

-- Publik boleh menampilkan gambar menu
drop policy if exists "Public can view menu images" on storage.objects;
create policy "Public can view menu images"
  on storage.objects
  for select
  to anon, authenticated
  using (bucket_id = 'menu-images');

-- User login hanya boleh upload ke folder auth.uid()/... miliknya sendiri
drop policy if exists "Users can upload own menu images" on storage.objects;
create policy "Users can upload own menu images"
  on storage.objects
  for insert
  to authenticated
  with check (
    bucket_id = 'menu-images'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );

drop policy if exists "Users can update own menu images" on storage.objects;
create policy "Users can update own menu images"
  on storage.objects
  for update
  to authenticated
  using (
    bucket_id = 'menu-images'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );

drop policy if exists "Users can delete own menu images" on storage.objects;
create policy "Users can delete own menu images"
  on storage.objects
  for delete
  to authenticated
  using (
    bucket_id = 'menu-images'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );

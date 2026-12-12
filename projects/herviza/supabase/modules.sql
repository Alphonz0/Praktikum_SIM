-- StaySync: Skema modul terintegrasi (Marketing, Payments, Guest CRM, Promo Reservasi).
-- Jalankan di Supabase > SQL Editor SETELAH supabase/schema.sql, ical.sql, dan app.sql.
--
-- Catatan:
--   * Semua tabel memakai Row Level Security (RLS) berbasis owner_id = auth.uid().
--   * id memakai text agar selaras dengan id yang dibuat klien maupun migrasi lokal.

-- 1. Perluas tabel reservations untuk mendukung kode promo & diskon
alter table reservations add column if not exists promo_code text not null default '';
alter table reservations add column if not exists discount_amount bigint not null default 0 check (discount_amount >= 0);

-- 2. Tabel Campaign & Promosi (Modul Marketing)
create table if not exists campaigns (
  id text primary key,
  owner_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  name text not null check (length(name) between 1 and 120),
  description text not null default '',
  code text not null check (length(code) between 1 and 32),
  discount_type text not null default 'percent' check (discount_type in ('percent', 'fixed')),
  discount_value bigint not null default 0 check (discount_value >= 0),
  start_date date,
  end_date date,
  period text not null default 'Sepanjang tahun',
  status text not null default 'Aktif' check (status in ('Aktif', 'Terjadwal', 'Nonaktif', 'Selesai')),
  usage_count int not null default 0 check (usage_count >= 0),
  created_at timestamptz not null default now(),
  constraint campaigns_dates_check check (end_date is null or start_date is null or end_date >= start_date)
);

create index if not exists campaigns_owner_idx on campaigns (owner_id);
create index if not exists campaigns_code_idx on campaigns (owner_id, code);

alter table campaigns enable row level security;
drop policy if exists own_campaigns on campaigns;
create policy own_campaigns on campaigns for all
  using (owner_id = auth.uid()) with check (owner_id = auth.uid());

-- 3. Tabel Pembayaran (Modul Payment Center, Insights, Laporan)
create table if not exists payments (
  id text primary key,
  owner_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  reservation_id text default '',
  code text not null check (length(code) between 1 and 40),
  guest text not null check (length(guest) between 1 and 120),
  method text not null default 'QRIS',
  amount bigint not null default 0 check (amount >= 0),
  status text not null default 'Menunggu' check (status in ('Berhasil', 'Menunggu', 'Gagal', 'Refund')),
  paid_date date,
  created_at timestamptz not null default now()
);

create index if not exists payments_owner_idx on payments (owner_id);
create index if not exists payments_status_idx on payments (owner_id, status);

alter table payments enable row level security;
drop policy if exists own_payments on payments;
create policy own_payments on payments for all
  using (owner_id = auth.uid()) with check (owner_id = auth.uid());

-- 4. Tabel Pelanggan / Guest CRM (Modul Guest CRM, Marketing Segmentasi, Laporan)
create table if not exists guests (
  id text primary key,
  owner_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  name text not null check (length(name) between 1 and 120),
  contact text not null default '',
  category text not null default 'Tamu Baru' check (category in ('Tamu Baru', 'Tamu Kembali', 'VIP', 'Korporat')),
  stays int not null default 0 check (stays >= 0),
  spend bigint not null default 0 check (spend >= 0),
  tag text not null default '',
  history text not null default '',
  last_stay date,
  created_at timestamptz not null default now()
);

create index if not exists guests_owner_idx on guests (owner_id);

alter table guests enable row level security;
drop policy if exists own_guests on guests;
create policy own_guests on guests for all
  using (owner_id = auth.uid()) with check (owner_id = auth.uid());

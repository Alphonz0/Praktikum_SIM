-- StaySync: skema aplikasi lengkap (reservasi, aturan ketersediaan, saluran).
-- Jalankan di Supabase > SQL Editor SETELAH supabase/schema.sql dan ical.sql.
--
-- Catatan kejujuran (lihat AGENTS.md):
--   * Aplikasi berjalan penuh dalam mode lokal (localStorage) TANPA file ini.
--   * Sinkronisasi Supabase baru aktif bila pengguna MASUK (login.html) dan
--     tabel di bawah sudah dijalankan; tanpa itu, klien tetap memakai mode
--     lokal dan menampilkannya jujur lewat badge "Data: lokal (browser)".
--   * id memakai text (bukan uuid) karena id yang dibuat klien berformat
--     pendek seperti "res1" atau "resm3xk2ab".

create table reservations (
  id text primary key,
  owner_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  guest text not null check (length(guest) between 1 and 120),
  room_type text not null check (room_type in ('Standard','Deluxe','Family Suite')),
  check_in date not null,
  check_out date not null,
  source text not null default 'Langsung',
  payment text not null default 'Belum bayar',
  status text not null default 'Dikonfirmasi',
  total bigint not null default 0 check (total >= 0),
  created_at timestamptz not null default now(),
  constraint reservations_dates_check check (check_out > check_in)
);

create index reservations_owner_idx on reservations (owner_id);
create index reservations_checkin_idx on reservations (check_in);

create table availability_rules (
  id text primary key,
  owner_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  room_type text not null check (room_type in ('Standard','Deluxe','Family Suite')),
  day date not null,
  state text not null default 'Tersedia'
    check (state in ('Tersedia','Sebagian','Penuh','Diblokir')),
  available int not null default 0 check (available >= 0),
  capacity int not null default 1 check (capacity >= 1),
  note text not null default '',
  created_at timestamptz not null default now(),
  constraint availability_rules_unit_check check (available <= capacity)
);

create index availability_rules_owner_idx on availability_rules (owner_id, day);

create table channels (
  id text primary key,
  owner_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  name text not null check (length(name) between 1 and 80),
  status text not null default 'Belum Terhubung'
    check (status in ('Terhubung','Menunggu Akses API','Belum Terhubung')),
  commission int not null default 15 check (commission between 0 and 50),
  last_sync text not null default 'Belum pernah',
  note text not null default '',
  created_at timestamptz not null default now()
);

create index channels_owner_idx on channels (owner_id);

create table admin_profiles (
  owner_id uuid primary key default auth.uid() references auth.users(id) on delete cascade,
  display_name text not null default 'Admin' check (length(display_name) between 1 and 120),
  email text not null default '',
  property_name text not null default 'Villa Asri Ungaran',
  created_at timestamptz not null default now()
);

alter table admin_profiles enable row level security;
create policy own_admin_profile on admin_profiles for all
  using (owner_id = auth.uid()) with check (owner_id = auth.uid());

alter table reservations enable row level security;
alter table availability_rules enable row level security;
alter table channels enable row level security;

create policy own_reservations on reservations for all
  using (owner_id = auth.uid()) with check (owner_id = auth.uid());
create policy own_availability_rules on availability_rules for all
  using (owner_id = auth.uid()) with check (owner_id = auth.uid());
create policy own_channels on channels for all
  using (owner_id = auth.uid()) with check (owner_id = auth.uid());

-- Langkah mengaktifkan sinkronisasi:
--   1. Jalankan file ini di SQL Editor.
--   2. Buat pengguna di Authentication dan masuk lewat login.html.
--   3. Dashboard akan menampilkan badge "Data: Supabase" saat tersambung.

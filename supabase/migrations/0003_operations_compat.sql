-- StaySync: migrasi 0003 — tabel operasional (versi kompatibel app.sql).
-- Latar: operations.sql mendefinisikan reservations/payments yang BERKONFLIK
-- dengan app.sql (klien store.js memakai bentuk app.sql: id text + owner_id).
-- File ini hanya membuat tabel operasional yang TIDAK ada di app.sql, dengan
-- pola owner_id = auth.uid() yang sama agar selaras dengan klien.
-- Tabel reservations/payments milik operations.sql sengaja TIDAK dibuat duplikatnya.

create table if not exists staff_members (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  name text not null check (length(name) between 1 and 80),
  email text not null check (length(email) between 3 and 160),
  role text not null default 'receptionist'
    check (role in ('admin', 'receptionist', 'housekeeper', 'finance')),
  status text not null default 'active'
    check (status in ('active', 'invited', 'inactive')),
  last_active_at timestamptz,
  created_at timestamptz not null default now(),
  unique (owner_id, email)
);
create index if not exists staff_members_owner_idx on staff_members (owner_id);
alter table staff_members enable row level security;
create policy own_staff_members on staff_members for all
  using (owner_id = auth.uid()) with check (owner_id = auth.uid());

-- Tugas housekeeping memakai nomor kamar (text) agar selaras dengan data klien
-- yang belum selalu menyimpan uuid kamar.
create table if not exists housekeeping_tasks (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  room_number text not null check (length(room_number) between 1 and 20),
  assigned_staff text not null default 'Belum ditugaskan',
  title text not null check (length(title) between 1 and 140),
  priority text not null default 'Sedang' check (priority in ('Tinggi', 'Sedang', 'Rendah')),
  status text not null default 'pending'
    check (status in ('pending', 'in_progress', 'review', 'done')),
  deadline text,
  completed_at timestamptz,
  created_at timestamptz not null default now()
);
create index if not exists housekeeping_tasks_owner_idx on housekeeping_tasks (owner_id);
alter table housekeeping_tasks enable row level security;
create policy own_housekeeping_tasks on housekeeping_tasks for all
  using (owner_id = auth.uid()) with check (owner_id = auth.uid());

create table if not exists housekeeping_logs (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  room_number text not null check (length(room_number) between 1 and 20),
  staff_name text not null default 'Sistem',
  previous_status text not null default '-',
  new_status text not null
    check (new_status in ('clean', 'dirty', 'cleaning_in_progress', 'maintenance')),
  action text not null default 'Pembaruan status',
  created_at timestamptz not null default now()
);
create index if not exists housekeeping_logs_owner_idx on housekeeping_logs (owner_id, created_at desc);
alter table housekeeping_logs enable row level security;
create policy own_housekeeping_logs on housekeeping_logs for all
  using (owner_id = auth.uid()) with check (owner_id = auth.uid());

create table if not exists one_time_orders (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  order_code text not null unique check (length(order_code) between 3 and 30),
  package_code text not null,
  package_name text not null,
  amount_idr int not null check (amount_idr >= 0),
  payment_method text not null default 'QRIS',
  status text not null default 'pending'
    check (status in ('pending', 'paid', 'active', 'cancelled')),
  paid_at timestamptz,
  activated_at timestamptz,
  created_at timestamptz not null default now()
);
alter table one_time_orders enable row level security;
create policy own_one_time_orders on one_time_orders for all
  using (owner_id = auth.uid()) with check (owner_id = auth.uid());

-- Data awal langganan: pakai properti pertama milik pemilik.
insert into one_time_orders (owner_id, order_code, package_code, package_name, amount_idr, payment_method, status, paid_at, activated_at)
select p.owner_id, 'OTP-2026-001', 'ACTIVATION_BASIC', 'Aktivasi Sistem StaySync (Sekali Bayar)', 299000, 'QRIS', 'active', now(), now()
from properties p
where not exists (select 1 from one_time_orders where order_code = 'OTP-2026-001')
limit 1;
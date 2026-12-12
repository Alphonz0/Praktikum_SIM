-- StaySync: Skema Operasional Penginapan & Transaksi
-- Jalankan di Supabase > SQL Editor setelah supabase/schema.sql.

-- 1. Reservasi (terhubung ke properties & rooms)
create table if not exists reservations (
  id uuid primary key default gen_random_uuid(),
  property_id uuid not null references properties(id) on delete cascade,
  room_id uuid references rooms(id) on delete set null,
  guest_name text not null check (length(guest_name) between 1 and 120),
  room_type text not null,
  check_in date not null,
  check_out date not null,
  source text not null default 'Langsung',
  payment_status text not null default 'Belum bayar'
    check (payment_status in ('Lunas', 'DP 50%', 'Belum bayar', 'Refund')),
  status text not null default 'Menunggu'
    check (status in ('Dikonfirmasi', 'Check-in hari ini', 'Check-out hari ini', 'Menunggu', 'Dibatalkan')),
  total_idr int not null default 0 check (total_idr >= 0),
  created_at timestamptz not null default now(),
  check (check_out > check_in)
);

-- 2. Pembayaran (terhubung ke reservations)
create table if not exists payments (
  id uuid primary key default gen_random_uuid(),
  reservation_id uuid not null references reservations(id) on delete cascade,
  invoice_code text not null unique check (length(invoice_code) between 3 and 30),
  payment_type text not null default 'dp'
    check (payment_type in ('dp', 'settlement', 'refund', 'cancel')),
  method text not null default 'QRIS',
  amount_idr int not null check (amount_idr >= 0),
  status text not null default 'pending'
    check (status in ('pending', 'paid', 'partial', 'failed', 'refunded')),
  notes text,
  paid_at timestamptz,
  created_at timestamptz not null default now()
);

-- 3. Staf & Hak Akses (RBAC)
create table if not exists staff_members (
  id uuid primary key default gen_random_uuid(),
  property_id uuid not null references properties(id) on delete cascade,
  user_id uuid references auth.users(id) on delete set null,
  name text not null check (length(name) between 1 and 80),
  email text not null check (length(email) between 3 and 160),
  role text not null default 'receptionist'
    check (role in ('admin', 'receptionist', 'housekeeper', 'finance')),
  status text not null default 'active'
    check (status in ('active', 'invited', 'inactive')),
  last_active_at timestamptz,
  created_at timestamptz not null default now(),
  unique (property_id, email)
);

-- 4. Tugas Housekeeping (terhubung ke rooms & staff_members)
create table if not exists housekeeping_tasks (
  id uuid primary key default gen_random_uuid(),
  room_id uuid not null references rooms(id) on delete cascade,
  assigned_staff_id uuid references staff_members(id) on delete set null,
  title text not null check (length(title) between 1 and 140),
  priority text not null default 'Sedang' check (priority in ('Tinggi', 'Sedang', 'Rendah')),
  status text not null default 'pending'
    check (status in ('pending', 'in_progress', 'review', 'done')),
  deadline text,
  completed_at timestamptz,
  created_at timestamptz not null default now()
);

-- 5. Log Riwayat Pembersihan Kamar
create table if not exists housekeeping_logs (
  id uuid primary key default gen_random_uuid(),
  room_id uuid not null references rooms(id) on delete cascade,
  staff_id uuid references staff_members(id) on delete set null,
  previous_status text not null,
  new_status text not null
    check (new_status in ('clean', 'dirty', 'cleaning_in_progress', 'maintenance')),
  action text not null,
  created_at timestamptz not null default now()
);

-- 6. Langganan / Aktivasi Sekali Bayar (One-Time Payment)
create table if not exists one_time_orders (
  id uuid primary key default gen_random_uuid(),
  property_id uuid not null references properties(id) on delete cascade,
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

-- Row Level Security (RLS)
alter table reservations enable row level security;
alter table payments enable row level security;
alter table staff_members enable row level security;
alter table housekeeping_tasks enable row level security;
alter table housekeeping_logs enable row level security;
alter table one_time_orders enable row level security;

create policy own_reservations on reservations for all
  using (exists (select 1 from properties p where p.id = property_id and p.owner_id = auth.uid()))
  with check (exists (select 1 from properties p where p.id = property_id and p.owner_id = auth.uid()));

create policy own_payments on payments for all
  using (exists (
    select 1 from reservations r join properties p on p.id = r.property_id
    where r.id = reservation_id and p.owner_id = auth.uid()
  ))
  with check (exists (
    select 1 from reservations r join properties p on p.id = r.property_id
    where r.id = reservation_id and p.owner_id = auth.uid()
  ));

create policy own_staff_members on staff_members for all
  using (exists (select 1 from properties p where p.id = property_id and p.owner_id = auth.uid()))
  with check (exists (select 1 from properties p where p.id = property_id and p.owner_id = auth.uid()));

create policy own_housekeeping_tasks on housekeeping_tasks for all
  using (exists (
    select 1 from rooms rm join room_types rt on rt.id = rm.room_type_id join properties p on p.id = rt.property_id
    where rm.id = room_id and p.owner_id = auth.uid()
  ))
  with check (exists (
    select 1 from rooms rm join room_types rt on rt.id = rm.room_type_id join properties p on p.id = rt.property_id
    where rm.id = room_id and p.owner_id = auth.uid()
  ));

create policy own_housekeeping_logs on housekeeping_logs for all
  using (exists (
    select 1 from rooms rm join room_types rt on rt.id = rm.room_type_id join properties p on p.id = rt.property_id
    where rm.id = room_id and p.owner_id = auth.uid()
  ))
  with check (exists (
    select 1 from rooms rm join room_types rt on rt.id = rm.room_type_id join properties p on p.id = rt.property_id
    where rm.id = room_id and p.owner_id = auth.uid()
  ));

create policy own_one_time_orders on one_time_orders for all
  using (exists (select 1 from properties p where p.id = property_id and p.owner_id = auth.uid()))
  with check (exists (select 1 from properties p where p.id = property_id and p.owner_id = auth.uid()));

-- Seeder contoh (jalankan setelah ada minimal 1 baris di properties)
insert into one_time_orders (property_id, order_code, package_code, package_name, amount_idr, payment_method, status, paid_at, activated_at)
select p.id, 'OTP-2026-001', 'ACTIVATION_BASIC', 'Aktivasi Sistem StaySync (Sekali Bayar)', 299000, 'QRIS', 'active', now(), now()
from properties p
limit 1
on conflict (order_code) do nothing;

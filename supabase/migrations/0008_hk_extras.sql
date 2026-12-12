-- StaySync: migrasi 0008 — checklist harian & perawatan housekeeping.
-- Selaras dengan data klien (housekeeping.js): id text, status teks Indonesia.
-- RLS berbasis owner_id seperti tabel operasional lainnya.

create table if not exists housekeeping_checklists (
  id text primary key,
  owner_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  task text not null check (length(task) between 1 and 160),
  done boolean not null default false,
  created_at timestamptz not null default now()
);
create index if not exists housekeeping_checklists_owner_idx on housekeeping_checklists (owner_id);
alter table housekeeping_checklists enable row level security;
create policy own_housekeeping_checklists on housekeeping_checklists for all
  using (owner_id = auth.uid()) with check (owner_id = auth.uid());

create table if not exists housekeeping_maintenance (
  id text primary key,
  owner_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  room_number text not null check (length(room_number) between 1 and 20),
  issue text not null check (length(issue) between 1 and 160),
  staff text not null default '-',
  status text not null default 'Menunggu'
    check (status in ('Menunggu', 'Dalam perbaikan', 'Selesai')),
  cost bigint not null default 0 check (cost >= 0),
  created_at timestamptz not null default now()
);
create index if not exists housekeeping_maintenance_owner_idx on housekeeping_maintenance (owner_id);
alter table housekeeping_maintenance enable row level security;
create policy own_housekeeping_maintenance on housekeeping_maintenance for all
  using (owner_id = auth.uid()) with check (owner_id = auth.uid());
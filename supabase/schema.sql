-- StaySync: skema awal (Kelola Kamar). Jalankan di Supabase > SQL Editor.
create table properties (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null default auth.uid() references auth.users(id),
  name text not null check (length(name) between 1 and 120),
  address text,
  created_at timestamptz not null default now()
);
create table room_types (
  id uuid primary key default gen_random_uuid(),
  property_id uuid not null references properties(id) on delete cascade,
  name text not null check (length(name) between 1 and 80),
  capacity int not null check (capacity > 0),
  price_idr int not null check (price_idr >= 0),
  created_at timestamptz not null default now()
);
create table rooms (
  id uuid primary key default gen_random_uuid(),
  room_type_id uuid not null references room_types(id) on delete restrict,
  number text not null check (length(number) between 1 and 20),
  status text not null default 'available' check (status in ('available','occupied','dirty','cleaning','inspected','maintenance')),
  created_at timestamptz not null default now(),
  unique (room_type_id, number)
);
alter table properties enable row level security;
alter table room_types enable row level security;
alter table rooms enable row level security;
create policy own_properties on properties for all using (owner_id = auth.uid()) with check (owner_id = auth.uid());
create policy own_room_types on room_types for all
  using (exists (select 1 from properties p where p.id = property_id and p.owner_id = auth.uid()))
  with check (exists (select 1 from properties p where p.id = property_id and p.owner_id = auth.uid()));
create policy own_rooms on rooms for all
  using (exists (select 1 from room_types t join properties p on p.id = t.property_id where t.id = room_type_id and p.owner_id = auth.uid()))
  with check (exists (select 1 from room_types t join properties p on p.id = t.property_id where t.id = room_type_id and p.owner_id = auth.uid()));

-- StaySync: skema integrasi iCal.
-- Jalankan di Supabase > SQL Editor SETELAH supabase/schema.sql.
-- Berisi tabel feed, log sinkronisasi, dan token feed ekspor publik.

create table ical_feeds (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  property_id uuid references properties(id) on delete cascade,
  name text not null check (length(name) between 1 and 120),
  channel text not null default 'other'
    check (channel in ('airbnb','booking','agoda','traveloka','tiket','vrbo','direct','other')),
  room_type text not null default 'Standard' check (length(room_type) between 1 and 80),
  -- url kosong berarti feed dibuat lewat impor manual (tempel isi .ics).
  url text,
  manual boolean not null default false,
  enabled boolean not null default true,
  blocks jsonb not null default '[]'::jsonb,
  event_count int not null default 0 check (event_count >= 0),
  last_sync timestamptz,
  last_status text not null default 'never' check (last_status in ('never','ok','error')),
  last_error text not null default '',
  created_at timestamptz not null default now(),
  constraint ical_feeds_url_atau_manual check (manual or (url is not null and length(url) > 8))
);

create index ical_feeds_owner_idx on ical_feeds (owner_id);
create index ical_feeds_channel_idx on ical_feeds (channel);

create table ical_sync_log (
  id bigserial primary key,
  owner_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  feed_id uuid references ical_feeds(id) on delete cascade,
  feed_name text not null default '',
  status text not null check (status in ('ok','error')),
  message text not null default '',
  via text not null default '',
  created_at timestamptz not null default now()
);

create index ical_sync_log_owner_time_idx on ical_sync_log (owner_id, created_at desc);

-- Token untuk membagikan feed .ics keluar (dibaca OTA, bukan pengguna login).
create table ical_export_tokens (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  property_id uuid references properties(id) on delete cascade,
  token text not null unique,
  room_type text,
  active boolean not null default true,
  created_at timestamptz not null default now()
);

alter table ical_feeds enable row level security;
alter table ical_sync_log enable row level security;
alter table ical_export_tokens enable row level security;

create policy own_ical_feeds on ical_feeds for all
  using (owner_id = auth.uid()) with check (owner_id = auth.uid());

create policy own_ical_sync_log on ical_sync_log for all
  using (owner_id = auth.uid()) with check (owner_id = auth.uid());

create policy own_ical_export_tokens on ical_export_tokens for all
  using (owner_id = auth.uid()) with check (owner_id = auth.uid());

-- Catatan keamanan:
--   * Tabel ical_export_tokens sengaja TIDAK punya policy untuk anon.
--     Pembacaan feed publik dilakukan oleh Edge Function memakai service_role.
--   * Blok feed (kolom blocks) hanya berisi tanggal terisi, bukan data tamu.
--     Jangan menambahkan nama tamu atau harga ke kolom ini karena feed .ics
--     milik OTA bisa dibaca pihak lain.

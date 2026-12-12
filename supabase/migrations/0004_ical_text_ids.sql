-- StaySync: migrasi 0004 — selaraskan tipe id tabel iCal dengan klien.
-- Latar: modul iCal membuat id pendek berformat text ('f…', 'm…'), sedangkan
-- skema awal memakai uuid. Database masih kosong, jadi perubahan ini aman.
alter table ical_sync_log drop constraint ical_sync_log_feed_id_fkey;
alter table ical_feeds drop constraint ical_feeds_pkey;
alter table ical_feeds alter column id type text using id::text;
alter table ical_feeds add primary key (id);
alter table ical_sync_log alter column feed_id type text using feed_id::text;
alter table ical_sync_log add constraint ical_sync_log_feed_id_fkey
  foreign key (feed_id) references ical_feeds(id) on delete cascade;
alter table ical_export_tokens alter column id type text using id::text;
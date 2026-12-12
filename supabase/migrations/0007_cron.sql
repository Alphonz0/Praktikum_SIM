-- StaySync: migrasi 0007 — cron sinkronisasi feed iCal berkala.
-- Mengaktifkan pg_net (panggil HTTP dari database) dan pg_cron (penjadwal),
-- lalu menjadwalkan pemanggilan Edge Function ical-sync tiap 6 jam.
-- Fungsi dideploy dengan --no-verify-jwt sehingga apikey anon cukup.

create extension if not exists pg_net;
create extension if not exists pg_cron;

-- Jalankan segera satu kali juga agar feed yang sudah ada ikut tersinkron
-- saat migrasi dijalankan (bila pg_net siap).
select net.http_get(
  'https://kfvekizmygcpkajaarmn.supabase.co/functions/v1/ical-sync',
  '{}'::jsonb,
  '{}'::jsonb,
  jsonb_build_object('apikey', 'sb_publishable_92GaMYMoXzJBR6_0Tuoiig_vmvL-zQa')
) where exists (select 1 from ical_feeds where enabled is true and url is not null and manual is false);

-- Jadwal berulang: setiap 6 jam.
select cron.schedule(
  'staysync-ical-sync',
  '0 */6 * * *',
  $$
  select net.http_get(
    'https://kfvekizmygcpkajaarmn.supabase.co/functions/v1/ical-sync',
    '{}'::jsonb,
    '{}'::jsonb,
    jsonb_build_object('apikey', 'sb_publishable_92GaMYMoXzJBR6_0Tuoiig_vmvL-zQa')
  )
  $$
);
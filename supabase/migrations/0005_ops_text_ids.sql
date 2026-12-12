-- StaySync: migrasi 0005 — selaraskan tipe id tabel ops dengan id klien.
-- Latar: ops-store.js membuat id text ('t…', 'hkl…', 'otp…'), skema 0003
-- memakai uuid. Database masih kosong untuk tabel-tabel ini, jadi aman.
alter table staff_members drop constraint staff_members_pkey;
alter table staff_members alter column id type text using id::text;
alter table staff_members add primary key (id);

alter table housekeeping_tasks drop constraint housekeeping_tasks_pkey;
alter table housekeeping_tasks alter column id type text using id::text;
alter table housekeeping_tasks add primary key (id);

alter table housekeeping_logs drop constraint housekeeping_logs_pkey;
alter table housekeeping_logs alter column id type text using id::text;
alter table housekeeping_logs add primary key (id);

alter table one_time_orders drop constraint one_time_orders_pkey;
alter table one_time_orders alter column id type text using id::text;
alter table one_time_orders add primary key (id);
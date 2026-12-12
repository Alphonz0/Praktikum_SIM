-- StaySync: migrasi inkremental 0002 — atribut per kamar + data awal.
-- Latar: modul Kelola Kamar (web/js/rooms.js) mengelola kapasitas dan harga
-- per UNIT kamar, sedangkan skema awal menyimpannya hanya di room_types.
-- Kolom baru bersifat backward-compatible (punya default).
alter table rooms add column if not exists capacity int not null default 2 check (capacity > 0);
alter table rooms add column if not exists price_idr int not null default 0 check (price_idr >= 0);

-- Data awal: satu properti + tiga tipe kamar, dimiliki user admin.
-- owner_id harus diisi eksplisit karena skrip ini dijalankan sebagai postgres
-- (di luar RLS); nilai mengikuti user Supabase Auth yang dibuat lewat setup.
insert into properties (id, owner_id, name)
values ('00000000-0000-4000-8000-0000000000a1',
        'a41707cc-8835-442f-a595-ecc1e92520d9',
        'Villa Asri Ungaran')
on conflict (id) do nothing;

insert into room_types (id, property_id, name, capacity, price_idr)
values ('00000000-0000-4000-8000-0000000000b1', '00000000-0000-4000-8000-0000000000a1', 'Standard', 2, 350000),
       ('00000000-0000-4000-8000-0000000000b2', '00000000-0000-4000-8000-0000000000a1', 'Deluxe', 3, 550000),
       ('00000000-0000-4000-8000-0000000000b3', '00000000-0000-4000-8000-0000000000a1', 'Family Suite', 5, 850000)
on conflict (id) do nothing;

-- Empat kamar awal, sesuai data contoh modul Kelola Kamar.
insert into rooms (id, room_type_id, number, status, capacity, price_idr)
values ('00000000-0000-4000-8000-0000000000c1', '00000000-0000-4000-8000-0000000000b1', '101', 'available', 2, 350000),
       ('00000000-0000-4000-8000-0000000000c2', '00000000-0000-4000-8000-0000000000b1', '102', 'occupied', 2, 350000),
       ('00000000-0000-4000-8000-0000000000c3', '00000000-0000-4000-8000-0000000000b2', '201', 'maintenance', 3, 550000),
       ('00000000-0000-4000-8000-0000000000c4', '00000000-0000-4000-8000-0000000000b3', '301', 'available', 5, 850000)
on conflict (id) do nothing;

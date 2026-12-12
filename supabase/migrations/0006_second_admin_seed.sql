-- StaySync: migrasi 0006 — seed properti/kamar untuk akun admin kedua.
-- Latar: akun aufanoorfalah@gmail.com dibuat setelah seed awal; RLS
-- menyembunyikan data milik user lain, jadi ia butuh data miliknya sendiri.
insert into properties (id, owner_id, name)
values ('00000000-0000-4000-8000-0000000000a2',
        '48d7f83a-6ff6-48f1-bf06-d56b6c046e7b',
        'Villa Asri Ungaran')
on conflict (id) do nothing;

insert into room_types (id, property_id, name, capacity, price_idr)
values ('00000000-0000-4000-8000-0000000000d1', '00000000-0000-4000-8000-0000000000a2', 'Standard', 2, 350000),
       ('00000000-0000-4000-8000-0000000000d2', '00000000-0000-4000-8000-0000000000a2', 'Deluxe', 3, 550000),
       ('00000000-0000-4000-8000-0000000000d3', '00000000-0000-4000-8000-0000000000a2', 'Family Suite', 5, 850000)
on conflict (id) do nothing;

insert into rooms (id, room_type_id, number, status, capacity, price_idr)
values ('00000000-0000-4000-8000-0000000000e1', '00000000-0000-4000-8000-0000000000d1', '101', 'available', 2, 350000),
       ('00000000-0000-4000-8000-0000000000e2', '00000000-0000-4000-8000-0000000000d1', '102', 'occupied', 2, 350000),
       ('00000000-0000-4000-8000-0000000000e3', '00000000-0000-4000-8000-0000000000d1', '103', 'available', 2, 350000),
       ('00000000-0000-4000-8000-0000000000e4', '00000000-0000-4000-8000-0000000000d2', '201', 'available', 3, 550000),
       ('00000000-0000-4000-8000-0000000000e5', '00000000-0000-4000-8000-0000000000d2', '202', 'maintenance', 3, 550000),
       ('00000000-0000-4000-8000-0000000000e6', '00000000-0000-4000-8000-0000000000d3', '301', 'available', 5, 850000)
on conflict (id) do nothing;

-- Data kontoh reservasi (relatif terhadap hari ini) agar dashboard hidup.
insert into reservations (id, owner_id, guest, room_type, check_in, check_out, source, payment, status, total)
values
  ('seed-r1', '48d7f83a-6ff6-48f1-bf06-d56b6c046e7b', 'Budi Santoso', 'Deluxe', current_date, current_date + 2, 'Booking.com', 'Lunas', 'Check-in hari ini', 1100000),
  ('seed-r2', '48d7f83a-6ff6-48f1-bf06-d56b6c046e7b', 'Siti Rahmawati', 'Standard', current_date + 1, current_date + 3, 'Agoda', 'DP 50%', 'Dikonfirmasi', 700000),
  ('seed-r3', '48d7f83a-6ff6-48f1-bf06-d56b6c046e7b', 'Andi Pratama', 'Family Suite', current_date - 1, current_date, 'Langsung', 'Lunas', 'Check-out hari ini', 765000),
  ('seed-r4', '48d7f83a-6ff6-48f1-bf06-d56b6c046e7b', 'Maya Putri', 'Deluxe', current_date + 4, current_date + 7, 'Traveloka', 'Belum bayar', 'Menunggu', 1650000)
on conflict (id) do nothing;

insert into one_time_orders (id, owner_id, order_code, package_code, package_name, amount_idr, payment_method, status, paid_at, activated_at)
values ('00000000-0000-4000-8000-0000000000f1', '48d7f83a-6ff6-48f1-bf06-d56b6c046e7b', 'OTP-2026-002', 'ACTIVATION_BASIC', 'Aktivasi Sistem StaySync (Sekali Bayar)', 299000, 'QRIS', 'active', now(), now())
on conflict (id) do nothing;
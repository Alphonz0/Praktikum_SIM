-- StaySync: migrasi 0009 — data contoh (dummy) agar aplikasi tidak kosong
-- bagi pengunjung pertama. Untuk KEDUA akun admin. Id memakai prefiks 'dummy-'
-- agar tidak bentrok dengan seed lain, dan idempotent (on conflict do nothing).
-- Tanggal relatif terhadap hari ini.

-- Reservasi contoh
insert into reservations (id, owner_id, guest, room_type, check_in, check_out, source, payment, status, total, promo_code, discount_amount)
values
  ('dummy-r1', 'a41707cc-8835-442f-a595-ecc1e92520d9', 'Budi Santoso',    'Deluxe',       current_date,     current_date + 2, 'Booking.com', 'Lunas',      'Check-in hari ini',  1100000, '', 0),
  ('dummy-r2', 'a41707cc-8835-442f-a595-ecc1e92520d9', 'Siti Rahmawati',  'Standard',     current_date + 1, current_date + 3, 'Agoda',       'DP 50%',     'Dikonfirmasi',        700000, '', 0),
  ('dummy-r3', 'a41707cc-8835-442f-a595-ecc1e92520d9', 'Andi Pratama',    'Family Suite', current_date - 1, current_date,     'Langsung',    'Lunas',      'Check-out hari ini',  765000, 'AKHIRPEKAN10', 85000),
  ('dummy-r4', 'a41707cc-8835-442f-a595-ecc1e92520d9', 'Maya Putri',      'Deluxe',       current_date + 4, current_date + 7, 'Traveloka',   'Belum bayar','Menunggu',           1650000, '', 0),
  ('dummy-r5', 'a41707cc-8835-442f-a595-ecc1e92520d9', 'Rudi Hartono',    'Standard',     current_date - 3, current_date - 1, 'Airbnb',      'Lunas',      'Dikonfirmasi',        700000, '', 0),
  ('dummy-r6', '48d7f83a-6ff6-48f1-bf06-d56b6c046e7b', 'Budi Santoso',    'Deluxe',       current_date,     current_date + 2, 'Booking.com', 'Lunas',      'Check-in hari ini',  1100000, '', 0),
  ('dummy-r7', '48d7f83a-6ff6-48f1-bf06-d56b6c046e7b', 'Siti Rahmawati',  'Standard',     current_date + 1, current_date + 3, 'Agoda',       'DP 50%',     'Dikonfirmasi',        700000, '', 0),
  ('dummy-r8', '48d7f83a-6ff6-48f1-bf06-d56b6c046e7b', 'Andi Pratama',    'Family Suite', current_date - 1, current_date,     'Langsung',    'Lunas',      'Check-out hari ini',  765000, 'AKHIRPEKAN10', 85000),
  ('dummy-r9', '48d7f83a-6ff6-48f1-bf06-d56b6c046e7b', 'Maya Putri',      'Deluxe',       current_date + 4, current_date + 7, 'Traveloka',   'Belum bayar','Menunggu',           1650000, '', 0),
  ('dummy-ra', '48d7f83a-6ff6-48f1-bf06-d56b6c046e7b', 'Rudi Hartono',    'Standard',     current_date - 3, current_date - 1, 'Airbnb',      'Lunas',      'Dikonfirmasi',        700000, '', 0)
on conflict (id) do nothing;
-- Pembayaran contoh
insert into payments (id, owner_id, reservation_id, code, guest, method, amount, status, paid_date)
values
  ('dummy-p1', 'a41707cc-8835-442f-a595-ecc1e92520d9', 'dummy-r1', 'INV-2001', 'Budi Santoso',   'QRIS',            1100000, 'Berhasil', current_date),
  ('dummy-p2', 'a41707cc-8835-442f-a595-ecc1e92520d9', 'dummy-r2', 'INV-2002', 'Siti Rahmawati', 'Virtual Account',  350000, 'Menunggu', current_date),
  ('dummy-p3', 'a41707cc-8835-442f-a595-ecc1e92520d9', 'dummy-r3', 'INV-2003', 'Andi Pratama',   'Transfer Bank',    765000, 'Berhasil', current_date),
  ('dummy-p4', 'a41707cc-8835-442f-a595-ecc1e92520d9', 'dummy-r4', 'INV-2004', 'Maya Putri',     'Tautan Bayar',    1650000, 'Gagal',    current_date),
  ('dummy-p5', '48d7f83a-6ff6-48f1-bf06-d56b6c046e7b', 'dummy-r6', 'INV-2001', 'Budi Santoso',   'QRIS',            1100000, 'Berhasil', current_date),
  ('dummy-p6', '48d7f83a-6ff6-48f1-bf06-d56b6c046e7b', 'dummy-r7', 'INV-2002', 'Siti Rahmawati', 'Virtual Account',  350000, 'Menunggu', current_date),
  ('dummy-p7', '48d7f83a-6ff6-48f1-bf06-d56b6c046e7b', 'dummy-r8', 'INV-2003', 'Andi Pratama',   'Transfer Bank',    765000, 'Berhasil', current_date),
  ('dummy-p8', '48d7f83a-6ff6-48f1-bf06-d56b6c046e7b', 'dummy-r9', 'INV-2004', 'Maya Putri',     'Tautan Bayar',    1650000, 'Gagal',    current_date)
on conflict (id) do nothing;

-- Tamu (CRM) contoh
insert into guests (id, owner_id, name, contact, category, stays, spend, tag, history, last_stay)
values
  ('dummy-g1', 'a41707cc-8835-442f-a595-ecc1e92520d9', 'Budi Santoso',   '0812-****-3456', 'Tamu Kembali', 3, 3300000,  'lantai bawah',      'Hari ini · Deluxe · Booking.com', current_date),
  ('dummy-g2', 'a41707cc-8835-442f-a595-ecc1e92520d9', 'Siti Rahmawati', '0857-****-1209', 'Tamu Baru',    1, 700000,   '',                  'Besok · Standard · Agoda', current_date + 1),
  ('dummy-g3', 'a41707cc-8835-442f-a595-ecc1e92520d9', 'Andi Pratama',   '0813-****-7721', 'Tamu Kembali', 2, 1615000,  'promo akhir pekan', 'Hari ini · Family Suite · Langsung', current_date),
  ('dummy-g4', 'a41707cc-8835-442f-a595-ecc1e92520d9', 'PT Maju Jaya',   '021-****-880',   'Korporat',     8, 12800000, 'faktur bulanan',    '75 hari lalu · Kunjungan dinas bulanan', current_date - 75),
  ('dummy-g5', '48d7f83a-6ff6-48f1-bf06-d56b6c046e7b', 'Budi Santoso',   '0812-****-3456', 'Tamu Kembali', 3, 3300000,  'lantai bawah',      'Hari ini · Deluxe · Booking.com', current_date),
  ('dummy-g6', '48d7f83a-6ff6-48f1-bf06-d56b6c046e7b', 'Siti Rahmawati', '0857-****-1209', 'Tamu Baru',    1, 700000,   '',                  'Besok · Standard · Agoda', current_date + 1),
  ('dummy-g7', '48d7f83a-6ff6-48f1-bf06-d56b6c046e7b', 'Andi Pratama',   '0813-****-7721', 'Tamu Kembali', 2, 1615000,  'promo akhir pekan', 'Hari ini · Family Suite · Langsung', current_date),
  ('dummy-g8', '48d7f83a-6ff6-48f1-bf06-d56b6c046e7b', 'PT Maju Jaya',   '021-****-880',   'Korporat',     8, 12800000, 'faktur bulanan',    '75 hari lalu · Kunjungan dinas bulanan', current_date - 75)
on conflict (id) do nothing;
-- Kampanye / promosi contoh
insert into campaigns (id, owner_id, name, description, code, discount_type, discount_value, start_date, end_date, period, status, usage_count)
values
  ('dummy-c1', 'a41707cc-8835-442f-a595-ecc1e92520d9', 'Diskon Akhir Pekan 10%', 'Potongan 10% untuk menginap akhir pekan (Jumat–Minggu) via Direct Booking.', 'AKHIRPEKAN10', 'percent', 10, current_date - 30, current_date + 60, 'Jum–Min', 'Aktif', 12),
  ('dummy-c2', 'a41707cc-8835-442f-a595-ecc1e92520d9', 'Paket Menginap 3 Malam', 'Potongan langsung Rp150.000 untuk reservasi minimal 3 malam.', 'LONGSTAY', 'fixed', 150000, current_date - 60, current_date + 180, 'Sepanjang tahun', 'Aktif', 5),
  ('dummy-c3', 'a41707cc-8835-442f-a595-ecc1e92520d9', 'Pesan Lebih Awal (Early Bird)', 'Diskon 15% untuk pemesanan 14 hari sebelum check-in.', 'AWAL15', 'percent', 15, current_date + 5, current_date + 90, 'Musim Liburan', 'Terjadwal', 0),
  ('dummy-c4', '48d7f83a-6ff6-48f1-bf06-d56b6c046e7b', 'Diskon Akhir Pekan 10%', 'Potongan 10% untuk menginap akhir pekan (Jumat–Minggu) via Direct Booking.', 'AKHIRPEKAN10', 'percent', 10, current_date - 30, current_date + 60, 'Jum–Min', 'Aktif', 12),
  ('dummy-c5', '48d7f83a-6ff6-48f1-bf06-d56b6c046e7b', 'Paket Menginap 3 Malam', 'Potongan langsung Rp150.000 untuk reservasi minimal 3 malam.', 'LONGSTAY', 'fixed', 150000, current_date - 60, current_date + 180, 'Sepanjang tahun', 'Aktif', 5),
  ('dummy-c6', '48d7f83a-6ff6-48f1-bf06-d56b6c046e7b', 'Pesan Lebih Awal (Early Bird)', 'Diskon 15% untuk pemesanan 14 hari sebelum check-in.', 'AWAL15', 'percent', 15, current_date + 5, current_date + 90, 'Musim Liburan', 'Terjadwal', 0)
on conflict (id) do nothing;

-- Saluran OTA contoh
insert into channels (id, owner_id, name, status, commission, last_sync, note)
values
  ('dummy-ch1', 'a41707cc-8835-442f-a595-ecc1e92520d9', 'Booking.com', 'Terhubung', 15, 'Hari ini, 09:30', 'Sinkronisasi stok & tarif aktif via iCal.'),
  ('dummy-ch2', 'a41707cc-8835-442f-a595-ecc1e92520d9', 'Agoda', 'Menunggu Akses API', 15, 'Belum pernah', 'Menunggu persetujuan mitra API resmi.'),
  ('dummy-ch3', 'a41707cc-8835-442f-a595-ecc1e92520d9', 'Traveloka', 'Belum Terhubung', 17, 'Belum pernah', 'Siap dihubungkan via iCal atau API.'),
  ('dummy-ch4', 'a41707cc-8835-442f-a595-ecc1e92520d9', 'Airbnb', 'Terhubung', 14, 'Hari ini, 08:45', 'Terhubung melalui feed iCal.'),
  ('dummy-ch5', '48d7f83a-6ff6-48f1-bf06-d56b6c046e7b', 'Booking.com', 'Terhubung', 15, 'Hari ini, 09:30', 'Sinkronisasi stok & tarif aktif via iCal.'),
  ('dummy-ch6', '48d7f83a-6ff6-48f1-bf06-d56b6c046e7b', 'Agoda', 'Menunggu Akses API', 15, 'Belum pernah', 'Menunggu persetujuan mitra API resmi.'),
  ('dummy-ch7', '48d7f83a-6ff6-48f1-bf06-d56b6c046e7b', 'Traveloka', 'Belum Terhubung', 17, 'Belum pernah', 'Siap dihubungkan via iCal atau API.'),
  ('dummy-ch8', '48d7f83a-6ff6-48f1-bf06-d56b6c046e7b', 'Airbnb', 'Terhubung', 14, 'Hari ini, 08:45', 'Terhubung melalui feed iCal.')
on conflict (id) do nothing;
-- Aturan ketersediaan (kalender) contoh
insert into availability_rules (id, owner_id, room_type, day, state, available, capacity, note)
values
  ('dummy-cb1', 'a41707cc-8835-442f-a595-ecc1e92520d9', 'Deluxe', current_date + 3, 'Diblokir', 0, 6, 'Perawatan AC rutin'),
  ('dummy-cb2', 'a41707cc-8835-442f-a595-ecc1e92520d9', 'Standard', current_date + 4, 'Penuh', 0, 6, 'Rombongan keluarga'),
  ('dummy-cb3', 'a41707cc-8835-442f-a595-ecc1e92520d9', 'Family Suite', current_date + 4, 'Penuh', 0, 5, 'Akhir pekan penuh'),
  ('dummy-cb4', '48d7f83a-6ff6-48f1-bf06-d56b6c046e7b', 'Deluxe', current_date + 3, 'Diblokir', 0, 6, 'Perawatan AC rutin'),
  ('dummy-cb5', '48d7f83a-6ff6-48f1-bf06-d56b6c046e7b', 'Standard', current_date + 4, 'Penuh', 0, 6, 'Rombongan keluarga'),
  ('dummy-cb6', '48d7f83a-6ff6-48f1-bf06-d56b6c046e7b', 'Family Suite', current_date + 4, 'Penuh', 0, 5, 'Akhir pekan penuh')
on conflict (id) do nothing;

-- Profil admin (nama tampilan shell)
insert into admin_profiles (owner_id, display_name, email, property_name)
values
  ('a41707cc-8835-442f-a595-ecc1e92520d9', 'Aufa Nur Falah', 'aufanoorfalah@gmail.com', 'Villa Asri Ungaran'),
  ('48d7f83a-6ff6-48f1-bf06-d56b6c046e7b', 'Aufa Nur Falah', 'aufanoorfalah@gmail.com', 'Villa Asri Ungaran')
on conflict (owner_id) do nothing;
-- Initial Seed Data for QurbanTrack v2.0
-- Run AFTER 001_init.sql in Supabase SQL Editor

INSERT INTO public.organization_settings (
  id, organization_name, organization_subtitle, year, location, contact_phone, contact_email
) VALUES (
  1,
  'Yayasan Al-Amanah',
  'Panitia Pelaksana Qurban Masjid Al-Amanah Kebayoran',
  2027,
  'Jl. Masjid Raya No. 14, Kebayoran Baru, Jakarta Selatan',
  '+62 812-8810-4400',
  'sekretariat@alamanah.or.id'
) ON CONFLICT (id) DO NOTHING;

INSERT INTO public.animals (
  code, species, name, photo_url, price, weight_kg, age_months, health_status, availability_status, capacity, year
) VALUES
  ('QBR-2027-0001', 'sapi', 'Sapi Limosin Nusantara', '/images/animal-sapi.webp', 28000000, 430, 28, 'Sehat, surat layak dinas peternakan', 'tersedia', 7, 2027),
  ('QBR-2027-0002', 'sapi', 'Sapi Bali Pilihan', '/images/animal-sapi.webp', 24500000, 365, 26, 'Sehat, bebas PMK', 'proses', 7, 2027),
  ('QBR-2027-0003', 'kambing', 'Kambing Etawa A', '/images/animal-kambing.webp', 3800000, 38, 14, 'Sehat & cukup umur', 'tersedia', 1, 2027),
  ('QBR-2027-0004', 'kambing', 'Kambing Jawa Randu B', '/images/animal-kambing.webp', 3200000, 32, 13, 'Sehat & cukup umur', 'proses', 1, 2027),
  ('QBR-2027-0005', 'domba', 'Domba Garut Unggulan', '/images/animal-domba.webp', 3600000, 36, 14, 'Sehat & cukup umur', 'tersedia', 1, 2027),
  ('QBR-2027-0006', 'sapi', 'Sapi PO Kebumen', '/images/animal-sapi.webp', 26600000, 395, 27, 'Sehat, surat layak dinas peternakan', 'tersedia', 7, 2027)
ON CONFLICT (code) DO NOTHING;

INSERT INTO public.slaughter_records (animal_id, stage, stage_label, location, officer_name, notes)
SELECT id, 1, 'Terjadwal', 'Halaman Masjid Al-Amanah', 'H. Ahmad Fauzi', 'Hewan siap dan terjadwal untuk penyembelihan'
FROM public.animals
ON CONFLICT (animal_id) DO NOTHING;

INSERT INTO public.regions (rw, rt, coordinator_name, notes, target_packages, packages_distributed, updated_by) VALUES
  ('RW 01', 'RT 01', 'Pak Slamet', 'Gang Mawar & sekitar mushola', 35, 35, 'Ridwan Hakim'),
  ('RW 01', 'RT 02', 'Bu Halimah', 'Sekitar Masjid Al-Amanah', 40, 32, 'Ridwan Hakim'),
  ('RW 01', 'RT 03', 'Pak Supardi', 'Blok Barat', 30, 18, 'Ridwan Hakim'),
  ('RW 02', 'RT 01', 'Pak Yanto', 'Gg. Kenanga', 28, 28, 'Ridwan Hakim'),
  ('RW 02', 'RT 02', 'Bu Ningsih', 'Dekat Posyandu', 25, 10, 'Ridwan Hakim'),
  ('RW 02', 'RT 03', 'Pak Rahmat', 'Ujung Selatan', 22, 0, '')
ON CONFLICT (rw, rt) DO NOTHING;

INSERT INTO public.announcements (title, body, category, author_name, is_pinned) VALUES
  (
    'Pengantaran pesanan Sapi 2 (QBR-2027-0002) sedang berlangsung',
    'Tim mobil bak sedang mengantarkan paket sesuai request bagian daging ke alamat masing-masing shohibul qurban di area Gandaria, Barito, dan Wijaya.',
    'Distribusi',
    'Ridwan Hakim',
    true
  ),
  (
    'Pembagian daging warga RW 01 & RW 02 dimulai pukul 13.00 WIB',
    'Setelah hak shohibul qurban selesai diantar, panitia akan membagikan paket daging secara langsung door-to-door ke rumah warga di RW 01 dan RW 02.',
    'Pelaksanaan',
    'H. Ahmad Fauzi',
    false
  ),
  (
    'Jadwal penyembelihan Idul Adha 1448 H / 2027 M',
    'Penyembelihan hewan qurban dimulai pukul 07.30 WIB di halaman Masjid Al-Amanah. Peserta dapat memantau kode hewannya di halaman Lacak Hewan.',
    'Jadwal',
    'H. Ahmad Fauzi',
    false
  );


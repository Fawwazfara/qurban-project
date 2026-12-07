# PRODUCT REQUIREMENTS DOCUMENT (PRD)

## 1. Informasi Produk

**Nama Produk:** QurbanTrack (Qurban Management & Transparency System)  
**Versi:** 2.0  
**Jenis Produk:** Web Application  
**Model Operasional:** Single Organization (Masjid / Yayasan Penyelenggara)  
**Target Pengguna:** Pengurus yayasan (Admin), Panitia Distribusi (packing & pengantaran mobil bak), dan User / Peserta Qurban.

### 1.1 Deskripsi Produk

QurbanTrack merupakan aplikasi web untuk membantu panitia qurban dalam mengelola pendaftaran peserta, pembagian 7 slot patungan sapi, pembayaran QRIS, pencatatan permintaan potongan daging & alamat pengantaran *shohibul qurban*, daftar cetak label plastik (spidol) untuk tim mobil bak, serta pengumuman dan rekap total penyaluran daging per wilayah RT/RW.

### 1.2 Latar Belakang Penyederhanaan Alur (Realita Lapangan)

Berdasarkan evaluasi operasional panitia qurban di lapangan:
1. Tukang jagal, pemotong, dan penimbang daging bekerja dalam kondisi basah/sibuk sehingga tidak realistis membuka ponsel untuk mencatat setiap tahapan atau timbangan di tempat.
2. Setelah penyembelihan, pekerjaan utama yang paling krusial dan rawan tertukar adalah **menulis nama dan permintaan bagian daging pada plastik kemasan dengan spidol** berdasarkan daftar per hewan (misalnya Sapi 1 isi 7 nama beserta request bagian daging dan alamatnya), lalu mengantarkannya menggunakan mobil bak dengan ceklis kertas/HP.
3. Pembagian daging sisa untuk warga sekitar dilakukan secara langsung *door-to-door* ke rumah-rumah setelah pesanan peserta selesai diantar, sehingga panitia tidak perlu menginput data pribadi setiap warga satu per satu—cukup mencatat total paket yang dibagikan per RT untuk pengumuman.

---

## 2. Pengguna dan Hak Akses

Sistem hanya memiliki **3 peran utama**:

### 2.1 Administrator (`admin`)
Pengelola utama aplikasi dan koordinator panitia.
- Mengelola akun panitia distribusi.
- Mengelola data hewan qurban (kambing, domba, sapi, harga, bobot, kapasitas slot).
- Memantau seluruh transaksi pembayaran QRIS peserta.
- Memperbarui status ringkas pelaksanaan hewan (4 tahap: *Terjadwal → Selesai disembelih → Pengantaran pesanan → Selesai dibagikan*).
- Menerbitkan pengumuman resmi kegiatan qurban.
- Mengakses daftar packing & pengantaran, rekap paket RT, log audit, dan konfigurasi organisasi.
- *(Catatan: Admin tidak memiliki menu pendaftaran patungan/QRIS pribadi).*

### 2.2 Panitia Distribusi (`panitia`)
Petugas packing, penulisan label plastik, dan pengantaran pesanan dengan mobil bak.
- Melihat **Daftar Packing & Label Spidol per Hewan** (kelompok per sapi/kambing: nomor bagian, nama *shohibul qurban*, request bagian daging, opsi antar/ambil, alamat, no. HP).
- Mencetak daftar packing & pengantaran ke kertas/PDF untuk dibawa di lapangan.
- Memperbarui status pengantaran pesanan pekurban (*Belum dibungkus → Siap diantar → Sudah diantar*).
- Mencatat rekap total paket yang telah dibagikan *door-to-door* per wilayah RT/RW.
- *(Catatan: Panitia tidak memiliki menu QRIS pribadi maupun konfigurasi admin).*

### 2.3 User / Peserta Qurban (`peserta`)
Masyarakat atau calon pekurban yang membuat akun.
- Melihat katalog hewan beserta harga dan sisa slot.
- Mendaftar qurban (pilih kambing/domba atau slot patungan sapi 1–7).
- Mengisi **request bagian daging** (misalnya *Campur*, *Paha*, *Iga & Sandung Lamur*, *Daging saja tanpa jeroan*, atau catatan khusus), **opsi pengambilan** (*Diantar ke rumah* / *Ambil di masjid*), **alamat pengantaran**, dan **nomor HP**.
- Melakukan pembayaran melalui Midtrans Snap QRIS dan memantau status pembayarannya.
- Memantau progres hewan yang diikuti, melihat pengumuman panitia, dan melihat rekap distribusi di dalam dashboard maupun halaman publik.

---

## 3. Modul Aplikasi

### 3.1 Halaman Publik (Tanpa Login)
- Hero informasi program & pratinjau slot sapi langsung.
- Katalog hewan & harga (dapat dilihat masyarakat sebelum mendaftar).
- Kisah dan makna ibadah qurban.
- Pengumuman kegiatan qurban dari panitia.
- Rekap pelaksanaan & jumlah paket tersalurkan per wilayah RT/RW (tanpa data pribadi warga).
- Pelacakan status hewan via kode unik (`QBR-2027-0001`).
- FAQ & kontak sekretariat masjid.

### 3.2 Authentication
- Registrasi mandiri khusus role `peserta` (`/register`).
- Login (`/login`), Logout, Lupa & Reset Password.
- Akun `panitia` dibuat oleh Administrator.

### 3.3 Pendaftaran, Request Daging & Penguncian Slot Sapi
- Satu kambing/domba = 1 slot; satu sapi = maksimal 7 slot.
- Penguncian slot menggunakan transaksi atomik agar tidak terjadi *double booking*.
- Data pesanan peserta menyimpan: `behalfOf`, `meatPreference`, `requestNotes`, `deliveryOption`, `deliveryAddress`, dan `phone`.

### 3.4 Payment Gateway (Midtrans Snap QRIS)
- Pembuatan transaksi QRIS unik per pendaftaran (`ORD-QBR-...`).
- Verifikasi webhook Midtrans dengan signature SHA-512 dan sifat idempoten (pembayaran `PAID` tidak pernah turun statusnya akibat notifikasi ulang).
- Mode simulator Sandbox tersedia otomatis saat kredensial Midtrans belum diisi.

### 3.5 Packing, Label Spidol & Pengantaran Mobil Bak
- Tampilan khusus per hewan (misal `QBR-2027-0001 — Sapi Limosin Nusantara`) yang menampilkan daftar seluruh *shohibul qurban* (Slot 1–7) lengkap dengan request bagian daging, alamat antar, dan no. HP.
- Mode **Cetak Daftar Kertas (Print View)** yang rapi agar panitia bisa langsung memakainya untuk menulis plastik dengan spidol dan mengecek di mobil bak.
- Ceklis status pengantaran per pesanan: `BELUM_DIBUNGKUS`, `SIAP_DIANTAR`, `SUDAH_DIANTAR`.

### 3.6 Pengumuman & Rekap Paket Warga per RT/RW
- Setelah pesanan pekurban selesai diantar, pembagian daging sisa ke warga dilakukan *door-to-door* langsung tanpa input biodata warga satu per satu.
- Panitia/Admin cukup mencatat **total paket yang dibagikan per RT/RW** dan memposting **pengumuman** (misalnya *"Pengantaran pesanan Sapi 1 selesai, pembagian warga RT 01–03 berlangsung"*).

---

## 4. Arsitektur Teknologi & Database

- **Stack:** Next.js App Router, TypeScript, Tailwind CSS, Zod, Midtrans Snap, Supabase PostgreSQL / Auth / Storage, Docker + Nginx.
- **Database Schema:** Disimpan pada [supabase/migrations/001_init.sql](file:///home/phaethon/Documents/kumpulan%20web/management-qurban/supabase/migrations/001_init.sql) dengan penyesuaian kolom permintaan daging & status pengantaran pada `qurban_registrations`, tabel `announcements`, serta rekap agregat `region_recaps` tanpa menyimpan PII penerima warga.

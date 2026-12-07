# QurbanTrack

Sistem pencatatan, pembayaran, penyembelihan, dan transparansi distribusi qurban berbasis Next.js App Router, TypeScript, dan Tailwind CSS sesuai `PRD.md`.

## Menjalankan Secara Lokal

Aplikasi berjalan langsung dengan penyimpanan persisten lokal (`data/qurbantrack-db.json`) dan simulator Midtrans Sandbox QRIS tanpa konfigurasi eksternal tambahan:

```bash
npm install
npm run dev
```

Buka `http://localhost:3005`.

### Akun Uji Coba

Semua akun uji coba menggunakan kata sandi `password123`:

- **Administrator**: `admin@alamanah.or.id`
- **Panitia Qurban**: `panitia@alamanah.or.id`
- **Peserta Qurban**: `peserta@alamanah.or.id`

## Konfigurasi Produksi (Supabase & Midtrans)

Salin `.env.example` menjadi `.env` dan isi kredensial:

- Skema database PostgreSQL dan kebijakan Row Level Security (13 entitas + fungsi atomik `book_qurban_slot`) tersedia di `supabase/migrations/001_init.sql`.
- Untuk Midtrans Snap Sandbox/Produksi, isi `MIDTRANS_SERVER_KEY` dan `NEXT_PUBLIC_MIDTRANS_CLIENT_KEY`, lalu arahkan webhook Midtrans ke `/api/webhooks/midtrans`.

## Deployment Docker & Nginx

```bash
docker compose up -d --build
```


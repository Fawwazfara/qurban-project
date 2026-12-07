-- QurbanTrack Database Schema v2.0 (Supabase PostgreSQL)
-- Aligned with field workflow: Admin, Panitia Distribusi (packing & mobil bak), and Peserta

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 1. roles
CREATE TABLE IF NOT EXISTS public.roles (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL UNIQUE,
  description TEXT
);

INSERT INTO public.roles (id, name, description) VALUES
  ('admin', 'Administrator', 'Pengelola utama aplikasi, hewan, pengumuman, dan konfigurasi'),
  ('panitia', 'Panitia Distribusi', 'Petugas packing spidol, pengantaran mobil bak, dan rekap RT'),
  ('peserta', 'Peserta Qurban', 'Masyarakat peserta ibadah qurban')
ON CONFLICT (id) DO NOTHING;

-- 2. profiles
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  auth_user_id UUID UNIQUE,
  email TEXT NOT NULL UNIQUE,
  full_name TEXT NOT NULL,
  phone TEXT,
  address TEXT,
  role_id TEXT NOT NULL REFERENCES public.roles(id) DEFAULT 'peserta',
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 3. animals
CREATE TABLE IF NOT EXISTS public.animals (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code TEXT NOT NULL UNIQUE,
  species TEXT NOT NULL CHECK (species IN ('kambing', 'domba', 'sapi')),
  name TEXT NOT NULL,
  photo_url TEXT,
  price BIGINT NOT NULL CHECK (price > 0),
  weight_kg NUMERIC(8,2) NOT NULL CHECK (weight_kg > 0),
  age_months INTEGER NOT NULL CHECK (age_months > 0),
  health_status TEXT NOT NULL DEFAULT 'Sehat & layak syariat',
  availability_status TEXT NOT NULL DEFAULT 'tersedia' CHECK (availability_status IN ('tersedia', 'penuh', 'proses', 'selesai')),
  capacity INTEGER NOT NULL DEFAULT 1 CHECK (capacity >= 1),
  year INTEGER NOT NULL DEFAULT 2027,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 4. qurban_registrations (includes meat request + delivery info + pickup truck checklist status)
CREATE TABLE IF NOT EXISTS public.qurban_registrations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  registration_code TEXT NOT NULL UNIQUE,
  participant_id UUID NOT NULL REFERENCES public.profiles(id),
  animal_id UUID NOT NULL REFERENCES public.animals(id),
  participant_name TEXT NOT NULL,
  behalf_of TEXT NOT NULL,
  slot_number INTEGER NOT NULL CHECK (slot_number >= 1),
  amount BIGINT NOT NULL CHECK (amount > 0),
  status TEXT NOT NULL DEFAULT 'menunggu_pembayaran' CHECK (status IN ('menunggu_pembayaran', 'terdaftar', 'dibatalkan')),
  meat_preference TEXT NOT NULL DEFAULT 'Campur',
  request_notes TEXT DEFAULT '',
  delivery_option TEXT NOT NULL DEFAULT 'diantar' CHECK (delivery_option IN ('diantar', 'ambil_di_masjid')),
  delivery_address TEXT NOT NULL DEFAULT '',
  phone TEXT NOT NULL DEFAULT '',
  delivery_status TEXT NOT NULL DEFAULT 'BELUM_DIBUNGKUS' CHECK (delivery_status IN ('BELUM_DIBUNGKUS', 'SIAP_DIANTAR', 'SUDAH_DIANTAR')),
  delivered_at TIMESTAMPTZ,
  delivered_by TEXT DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 5. animal_participants (enforces unique slot per animal -> prevents double booking)
CREATE TABLE IF NOT EXISTS public.animal_participants (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  animal_id UUID NOT NULL REFERENCES public.animals(id) ON DELETE CASCADE,
  registration_id UUID NOT NULL UNIQUE REFERENCES public.qurban_registrations(id) ON DELETE CASCADE,
  participant_id UUID NOT NULL REFERENCES public.profiles(id),
  slot_number INTEGER NOT NULL CHECK (slot_number >= 1),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT uq_animal_slot UNIQUE (animal_id, slot_number)
);

-- 6. payments
CREATE TABLE IF NOT EXISTS public.payments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id TEXT NOT NULL UNIQUE,
  registration_id UUID NOT NULL REFERENCES public.qurban_registrations(id),
  participant_id UUID NOT NULL REFERENCES public.profiles(id),
  amount BIGINT NOT NULL CHECK (amount > 0),
  method TEXT NOT NULL DEFAULT 'qris',
  status TEXT NOT NULL DEFAULT 'PENDING' CHECK (status IN ('PENDING', 'PAID', 'EXPIRED', 'CANCELLED', 'FAILED')),
  snap_token TEXT,
  snap_redirect_url TEXT,
  midtrans_transaction_id TEXT,
  paid_at TIMESTAMPTZ,
  raw_notification JSONB,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 7. slaughter_records (4 concise stages updated by Admin)
CREATE TABLE IF NOT EXISTS public.slaughter_records (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  animal_id UUID NOT NULL UNIQUE REFERENCES public.animals(id) ON DELETE CASCADE,
  stage INTEGER NOT NULL DEFAULT 1 CHECK (stage BETWEEN 1 AND 4),
  stage_label TEXT NOT NULL DEFAULT 'Terjadwal',
  slaughter_date TIMESTAMPTZ,
  location TEXT,
  officer_name TEXT,
  notes TEXT,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 8. regions (aggregate RT/RW package recap for door-to-door distribution — zero resident PII)
CREATE TABLE IF NOT EXISTS public.regions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  rw TEXT NOT NULL,
  rt TEXT NOT NULL,
  coordinator_name TEXT,
  notes TEXT,
  target_packages INTEGER NOT NULL DEFAULT 0,
  packages_distributed INTEGER NOT NULL DEFAULT 0,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_by TEXT DEFAULT '',
  is_active BOOLEAN NOT NULL DEFAULT true,
  CONSTRAINT uq_region_rw_rt UNIQUE (rw, rt)
);

-- 9. announcements
CREATE TABLE IF NOT EXISTS public.announcements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  body TEXT NOT NULL,
  category TEXT NOT NULL DEFAULT 'Pelaksanaan' CHECK (category IN ('Jadwal', 'Pelaksanaan', 'Distribusi')),
  author_name TEXT NOT NULL,
  is_pinned BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 10. organization_settings
CREATE TABLE IF NOT EXISTS public.organization_settings (
  id INTEGER PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  organization_name TEXT NOT NULL DEFAULT 'Yayasan Al-Amanah',
  organization_subtitle TEXT NOT NULL DEFAULT 'Panitia Pelaksana Qurban Masjid Al-Amanah Kebayoran',
  year INTEGER NOT NULL DEFAULT 2027,
  location TEXT NOT NULL DEFAULT 'Jl. Masjid Raya No. 14, Kebayoran Baru, Jakarta Selatan',
  contact_phone TEXT NOT NULL DEFAULT '+62 812-8810-4400',
  contact_email TEXT NOT NULL DEFAULT 'sekretariat@alamanah.or.id',
  cow_default_capacity INTEGER NOT NULL DEFAULT 7,
  sheep_goat_default_capacity INTEGER NOT NULL DEFAULT 1,
  payment_mode TEXT NOT NULL DEFAULT 'sandbox'
);

-- 11. audit_logs
CREATE TABLE IF NOT EXISTS public.audit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  actor_id UUID REFERENCES public.profiles(id),
  actor_name TEXT NOT NULL,
  actor_role TEXT NOT NULL,
  action TEXT NOT NULL,
  entity_type TEXT NOT NULL,
  entity_id TEXT NOT NULL,
  summary TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Atomic slot booking function
CREATE OR REPLACE FUNCTION public.book_qurban_slot(
  p_participant_id UUID,
  p_animal_id UUID,
  p_slot_number INTEGER,
  p_participant_name TEXT,
  p_behalf_of TEXT,
  p_meat_preference TEXT DEFAULT 'Campur',
  p_request_notes TEXT DEFAULT '',
  p_delivery_option TEXT DEFAULT 'diantar',
  p_delivery_address TEXT DEFAULT '',
  p_phone TEXT DEFAULT ''
) RETURNS UUID
LANGUAGE plpgsql
AS $$
DECLARE
  v_animal RECORD;
  v_reg_id UUID;
  v_unit_price BIGINT;
  v_reg_code TEXT;
BEGIN
  SELECT * INTO v_animal FROM public.animals WHERE id = p_animal_id FOR UPDATE;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Hewan tidak ditemukan';
  END IF;
  IF p_slot_number < 1 OR p_slot_number > v_animal.capacity THEN
    RAISE EXCEPTION 'Nomor slot tidak valid';
  END IF;

  v_unit_price := ROUND(v_animal.price::NUMERIC / v_animal.capacity);
  v_reg_code := 'REG-' || TO_CHAR(now(), 'YYYYMMDD') || '-' || SUBSTRING(gen_random_uuid()::TEXT, 1, 6);

  INSERT INTO public.qurban_registrations (
    registration_code, participant_id, animal_id, participant_name, behalf_of,
    slot_number, amount, meat_preference, request_notes, delivery_option, delivery_address, phone
  ) VALUES (
    UPPER(v_reg_code), p_participant_id, p_animal_id, p_participant_name, p_behalf_of,
    p_slot_number, v_unit_price, p_meat_preference, p_request_notes, p_delivery_option, p_delivery_address, p_phone
  ) RETURNING id INTO v_reg_id;

  INSERT INTO public.animal_participants (
    animal_id, registration_id, participant_id, slot_number
  ) VALUES (
    p_animal_id, v_reg_id, p_participant_id, p_slot_number
  );

  RETURN v_reg_id;
END;
$$;

-- Enable Row Level Security
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.animals ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.qurban_registrations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.animal_participants ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.slaughter_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.regions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.announcements ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.organization_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public read animals" ON public.animals FOR SELECT USING (true);
CREATE POLICY "Public read slaughter" ON public.slaughter_records FOR SELECT USING (true);
CREATE POLICY "Public read announcements" ON public.announcements FOR SELECT USING (true);
CREATE POLICY "Public read region recaps" ON public.regions FOR SELECT USING (true);
CREATE POLICY "Public read org settings" ON public.organization_settings FOR SELECT USING (true);
CREATE POLICY "Participant reads own registrations" ON public.qurban_registrations
  FOR SELECT USING (participant_id = auth.uid());
CREATE POLICY "Participant reads own payments" ON public.payments
  FOR SELECT USING (participant_id = auth.uid());

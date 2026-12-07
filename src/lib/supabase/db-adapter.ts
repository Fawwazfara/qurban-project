import crypto from "crypto";
import { createSupabaseAdminClient } from "./admin";
import { createSupabaseServerClient } from "./server";
import type {
  Animal,
  AnimalAvailability,
  AnimalParticipantSlot,
  Announcement,
  AuditLog,
  DatabaseState,
  MeatPreference,
  OrderDeliveryStatus,
  OrganizationSettings,
  Payment,
  PaymentStatus,
  Profile,
  PublicProfile,
  QurbanRegistration,
  Region,
  RoleId,
  SlaughterRecord,
} from "../types";
import { SLAUGHTER_STAGES } from "../types";

type Row = Record<string, unknown>;

function mapProfile(row: Row): Profile {
  return {
    id: String(row.id),
    email: String(row.email),
    passwordHash: "",
    fullName: String(row.full_name || ""),
    phone: String(row.phone || ""),
    address: String(row.address || ""),
    roleId: (row.role_id as RoleId) || "peserta",
    isActive: Boolean(row.is_active ?? true),
    createdAt: String(row.created_at || new Date().toISOString()),
    updatedAt: String(row.updated_at || new Date().toISOString()),
  };
}

function mapAnimal(row: Row): Animal {
  return {
    id: String(row.id),
    code: String(row.code),
    species: row.species as Animal["species"],
    name: String(row.name),
    photoUrl: String(row.photo_url || `/images/animal-${row.species}.webp`),
    price: Number(row.price),
    weightKg: Number(row.weight_kg),
    ageMonths: Number(row.age_months),
    healthStatus: String(row.health_status || ""),
    availabilityStatus: (row.availability_status as AnimalAvailability) || "tersedia",
    capacity: Number(row.capacity || 1),
    year: Number(row.year || 2027),
    createdAt: String(row.created_at || new Date().toISOString()),
    updatedAt: String(row.updated_at || new Date().toISOString()),
  };
}

function mapRegistration(row: Row): QurbanRegistration {
  return {
    id: String(row.id),
    registrationCode: String(row.registration_code),
    participantId: String(row.participant_id),
    animalId: String(row.animal_id),
    participantName: String(row.participant_name || ""),
    behalfOf: String(row.behalf_of || ""),
    slotNumber: Number(row.slot_number || 1),
    amount: Number(row.amount || 0),
    status: (row.status as QurbanRegistration["status"]) || "menunggu_pembayaran",
    meatPreference: (row.meat_preference as MeatPreference) || "Campur",
    requestNotes: String(row.request_notes || ""),
    deliveryOption: (row.delivery_option as QurbanRegistration["deliveryOption"]) || "diantar",
    deliveryAddress: String(row.delivery_address || ""),
    phone: String(row.phone || ""),
    deliveryStatus: (row.delivery_status as OrderDeliveryStatus) || "BELUM_DIBUNGKUS",
    deliveredAt: row.delivered_at ? String(row.delivered_at) : null,
    deliveredBy: String(row.delivered_by || ""),
    createdAt: String(row.created_at || new Date().toISOString()),
    updatedAt: String(row.updated_at || new Date().toISOString()),
  };
}

function mapPayment(row: Row): Payment {
  return {
    id: String(row.id),
    orderId: String(row.order_id),
    registrationId: String(row.registration_id),
    participantId: String(row.participant_id),
    amount: Number(row.amount || 0),
    method: "qris",
    status: (row.status as PaymentStatus) || "PENDING",
    snapToken: String(row.snap_token || ""),
    snapRedirectUrl: String(row.snap_redirect_url || ""),
    midtransTransactionId: row.midtrans_transaction_id
      ? String(row.midtrans_transaction_id)
      : undefined,
    paidAt: row.paid_at ? String(row.paid_at) : undefined,
    createdAt: String(row.created_at || new Date().toISOString()),
    updatedAt: String(row.updated_at || new Date().toISOString()),
  };
}

function mapSlaughter(row: Row): SlaughterRecord {
  return {
    id: String(row.id),
    animalId: String(row.animal_id),
    stage: Number(row.stage || 1),
    stageLabel: String(row.stage_label || SLAUGHTER_STAGES[0].label),
    slaughterDate: row.slaughter_date ? String(row.slaughter_date) : null,
    location: String(row.location || ""),
    officerName: String(row.officer_name || ""),
    notes: String(row.notes || ""),
    updatedAt: String(row.updated_at || new Date().toISOString()),
  };
}

function mapRegion(row: Row): Region {
  return {
    id: String(row.id),
    rw: String(row.rw),
    rt: String(row.rt),
    coordinatorName: String(row.coordinator_name || ""),
    notes: String(row.notes || ""),
    targetPackages: Number(row.target_packages || 0),
    packagesDistributed: Number(row.packages_distributed || 0),
    updatedAt: String(row.updated_at || new Date().toISOString()),
    updatedBy: String(row.updated_by || ""),
    isActive: Boolean(row.is_active ?? true),
  };
}

function mapAnnouncement(row: Row): Announcement {
  return {
    id: String(row.id),
    title: String(row.title),
    body: String(row.body),
    category: (row.category as Announcement["category"]) || "Pelaksanaan",
    authorName: String(row.author_name || ""),
    isPinned: Boolean(row.is_pinned),
    createdAt: String(row.created_at || new Date().toISOString()),
  };
}

function mapAudit(row: Row): AuditLog {
  return {
    id: String(row.id),
    actorId: String(row.actor_id || ""),
    actorName: String(row.actor_name || ""),
    actorRole: (row.actor_role as RoleId) || "admin",
    action: String(row.action || ""),
    entityType: String(row.entity_type || ""),
    entityId: String(row.entity_id || ""),
    summary: String(row.summary || ""),
    createdAt: String(row.created_at || new Date().toISOString()),
  };
}

function mapSettings(row: Row | null): OrganizationSettings {
  if (!row) {
    return {
      organizationName: "Yayasan Al-Amanah",
      organizationSubtitle: "Panitia Pelaksana Qurban Masjid Al-Amanah Kebayoran",
      year: 2027,
      location: "Jl. Masjid Raya No. 14, Kebayoran Baru, Jakarta Selatan",
      contactPhone: "+62 812-8810-4400",
      contactEmail: "sekretariat@alamanah.or.id",
      cowDefaultCapacity: 7,
      sheepGoatDefaultCapacity: 1,
      paymentMode: "sandbox",
    };
  }
  return {
    organizationName: String(row.organization_name),
    organizationSubtitle: String(row.organization_subtitle),
    year: Number(row.year),
    location: String(row.location),
    contactPhone: String(row.contact_phone),
    contactEmail: String(row.contact_email),
    cowDefaultCapacity: Number(row.cow_default_capacity || 7),
    sheepGoatDefaultCapacity: Number(row.sheep_goat_default_capacity || 1),
    paymentMode: (row.payment_mode as "sandbox" | "simulator") || "sandbox",
  };
}

export async function sbAppendAudit(
  actor: { id?: string | null; fullName: string; roleId: RoleId },
  action: string,
  entityType: string,
  entityId: string,
  summary: string
): Promise<void> {
  const sb = createSupabaseAdminClient();
  const isUuid =
    actor.id && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(actor.id);
  await sb.from("audit_logs").insert({
    actor_id: isUuid ? actor.id : null,
    actor_name: actor.fullName,
    actor_role: actor.roleId,
    action,
    entity_type: entityType,
    entity_id: entityId,
    summary,
  });
}

export async function sbReadDatabaseState(): Promise<DatabaseState> {
  const sb = createSupabaseAdminClient();
  const [
    settingsRes,
    profilesRes,
    animalsRes,
    regsRes,
    slotsRes,
    paymentsRes,
    slaughterRes,
    regionsRes,
    annRes,
    auditRes,
  ] = await Promise.all([
    sb.from("organization_settings").select("*").eq("id", 1).maybeSingle(),
    sb.from("profiles").select("*").order("created_at", { ascending: true }),
    sb.from("animals").select("*").order("code", { ascending: true }),
    sb.from("qurban_registrations").select("*").order("created_at", { ascending: false }),
    sb.from("animal_participants").select("*"),
    sb.from("payments").select("*").order("created_at", { ascending: false }),
    sb.from("slaughter_records").select("*"),
    sb.from("regions").select("*").order("rw", { ascending: true }).order("rt", { ascending: true }),
    sb.from("announcements").select("*").order("created_at", { ascending: false }),
    sb.from("audit_logs").select("*").order("created_at", { ascending: false }).limit(200),
  ]);

  const registrations = (regsRes.data || []).map(mapRegistration);
  const payments = (paymentsRes.data || []).map(mapPayment);

  const animalParticipants: AnimalParticipantSlot[] = (slotsRes.data || []).map((row: Row) => {
    const reg = registrations.find((r) => r.id === String(row.registration_id));
    const pay = payments.find((p) => p.registrationId === String(row.registration_id));
    return {
      id: String(row.id),
      animalId: String(row.animal_id),
      registrationId: String(row.registration_id),
      participantId: String(row.participant_id),
      slotNumber: Number(row.slot_number),
      behalfOf: reg?.behalfOf || "Peserta",
      paymentStatus: pay?.status || (reg?.status === "terdaftar" ? "PAID" : "PENDING"),
      createdAt: String(row.created_at || new Date().toISOString()),
    };
  });

  return {
    settings: mapSettings(settingsRes.data as Row | null),
    profiles: (profilesRes.data || []).map(mapProfile),
    animals: (animalsRes.data || []).map(mapAnimal),
    registrations,
    animalParticipants,
    payments,
    slaughterRecords: (slaughterRes.data || []).map(mapSlaughter),
    regions: (regionsRes.data || []).map(mapRegion),
    announcements: (annRes.data || []).map(mapAnnouncement),
    auditLogs: (auditRes.data || []).map(mapAudit),
    resetTokens: [],
  };
}

export async function sbSyncAnimalAvailability(animalId: string): Promise<void> {
  const sb = createSupabaseAdminClient();
  const [{ data: animal }, { count: slotCount }, { data: slaughter }] = await Promise.all([
    sb.from("animals").select("id, capacity").eq("id", animalId).maybeSingle(),
    sb
      .from("animal_participants")
      .select("*", { count: "exact", head: true })
      .eq("animal_id", animalId),
    sb.from("slaughter_records").select("stage").eq("animal_id", animalId).maybeSingle(),
  ]);

  if (!animal) return;
  let availability: AnimalAvailability = "tersedia";
  if (slaughter && Number(slaughter.stage) >= 4) {
    availability = "selesai";
  } else if (slaughter && Number(slaughter.stage) >= 2) {
    availability = "proses";
  } else if ((slotCount || 0) >= Number(animal.capacity)) {
    availability = "penuh";
  }

  await sb
    .from("animals")
    .update({ availability_status: availability, updated_at: new Date().toISOString() })
    .eq("id", animalId);
}

// --- Supabase Auth Operations ---

export async function sbGetCurrentUser(): Promise<Profile | null> {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const admin = createSupabaseAdminClient();
  const { data: prof } = await admin
    .from("profiles")
    .select("*")
    .or(`auth_user_id.eq.${user.id},email.eq.${(user.email || "").toLowerCase()}`)
    .maybeSingle();

  if (!prof || !prof.is_active) return null;
  if (!prof.auth_user_id) {
    await admin.from("profiles").update({ auth_user_id: user.id }).eq("id", prof.id);
  }
  return mapProfile(prof as Row);
}

export async function sbLogin(
  email: string,
  password: string
): Promise<{ user?: PublicProfile; error?: string; status?: number }> {
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase.auth.signInWithPassword({
    email: email.trim().toLowerCase(),
    password,
  });

  if (error || !data.user) {
    return { error: "Email atau kata sandi tidak sesuai", status: 401 };
  }

  const admin = createSupabaseAdminClient();
  const { data: prof } = await admin
    .from("profiles")
    .select("*")
    .or(`auth_user_id.eq.${data.user.id},email.eq.${email.trim().toLowerCase()}`)
    .maybeSingle();

  if (!prof) {
    return { error: "Profil pengguna belum tersedia", status: 403 };
  }
  if (!prof.is_active) {
    await supabase.auth.signOut();
    return { error: "Akun sedang dinonaktifkan oleh administrator", status: 403 };
  }

  const mapped = mapProfile(prof as Row);
  const { passwordHash: _p, ...pub } = mapped;
  void _p;
  return { user: pub };
}

export async function sbRegister(input: {
  fullName: string;
  email: string;
  password: string;
  phone: string;
  address: string;
}): Promise<{ user?: PublicProfile; error?: string; status?: number }> {
  const admin = createSupabaseAdminClient();
  const email = input.email.trim().toLowerCase();

  const { data: existing } = await admin
    .from("profiles")
    .select("id")
    .eq("email", email)
    .maybeSingle();
  if (existing) {
    return { error: "Email sudah terdaftar", status: 409 };
  }

  // Create confirmed user via admin API so user can immediately sign in without email wait
  const { data: created, error: createErr } = await admin.auth.admin.createUser({
    email,
    password: input.password,
    email_confirm: true,
    user_metadata: { full_name: input.fullName.trim(), role_id: "peserta" },
  });

  if (createErr || !created.user) {
    if (createErr?.message?.toLowerCase().includes("already")) {
      return { error: "Email sudah terdaftar", status: 409 };
    }
    return { error: createErr?.message || "Gagal mendaftarkan akun", status: 400 };
  }

  const { data: prof, error: profErr } = await admin
    .from("profiles")
    .insert({
      auth_user_id: created.user.id,
      email,
      full_name: input.fullName.trim(),
      phone: input.phone.trim(),
      address: input.address.trim(),
      role_id: "peserta",
      is_active: true,
    })
    .select()
    .single();

  if (profErr || !prof) {
    return { error: "Gagal membuat profil peserta", status: 500 };
  }

  // Sign in SSR cookies immediately
  const serverClient = await createSupabaseServerClient();
  await serverClient.auth.signInWithPassword({ email, password: input.password });

  const mapped = mapProfile(prof as Row);
  await sbAppendAudit(
    mapped,
    "REGISTER_PARTICIPANT",
    "profile",
    mapped.id,
    `Peserta baru mendaftar: ${mapped.fullName} (${mapped.email})`
  );

  const { passwordHash: _p, ...pub } = mapped;
  void _p;
  return { user: pub };
}

export async function sbLogout(): Promise<void> {
  const supabase = await createSupabaseServerClient();
  await supabase.auth.signOut();
}

export async function sbForgotPassword(email: string, redirectTo: string): Promise<void> {
  const supabase = await createSupabaseServerClient();
  await supabase.auth.resetPasswordForEmail(email.trim().toLowerCase(), { redirectTo });
}

export async function sbUpdateProfile(
  profileId: string,
  patch: { fullName: string; phone: string; address: string }
): Promise<PublicProfile | null> {
  const admin = createSupabaseAdminClient();
  const { data, error } = await admin
    .from("profiles")
    .update({
      full_name: patch.fullName.trim(),
      phone: patch.phone.trim(),
      address: patch.address.trim(),
      updated_at: new Date().toISOString(),
    })
    .eq("id", profileId)
    .select()
    .maybeSingle();

  if (error || !data) return null;
  const mapped = mapProfile(data as Row);
  const { passwordHash: _p, ...pub } = mapped;
  void _p;
  return pub;
}

// --- Domain Mutations ---

export async function sbBookQurbanSlot(
  user: Profile,
  input: {
    animalId: string;
    slotNumber?: number;
    behalfOf: string;
    meatPreference: string;
    requestNotes: string;
    deliveryOption: "diantar" | "ambil_di_masjid";
    deliveryAddress: string;
    phone: string;
  }
): Promise<{ registration?: QurbanRegistration; error?: string; status?: number }> {
  const admin = createSupabaseAdminClient();

  const { data: animal } = await admin
    .from("animals")
    .select("*")
    .eq("id", input.animalId)
    .maybeSingle();

  if (!animal) {
    return { error: "Hewan tidak ditemukan", status: 404 };
  }

  let slotNumber = input.slotNumber;
  if (Number(animal.capacity) === 1) {
    slotNumber = 1;
  } else if (!slotNumber) {
    const { data: taken } = await admin
      .from("animal_participants")
      .select("slot_number")
      .eq("animal_id", animal.id);
    const takenSet = new Set((taken || []).map((t) => Number(t.slot_number)));
    for (let i = 1; i <= Number(animal.capacity); i++) {
      if (!takenSet.has(i)) {
        slotNumber = i;
        break;
      }
    }
  }

  if (!slotNumber || slotNumber < 1 || slotNumber > Number(animal.capacity)) {
    return { error: "Slot tidak tersedia atau melebihi kapasitas hewan", status: 400 };
  }

  const finalAddress =
    input.deliveryOption === "ambil_di_masjid"
      ? "Ambil di Sekretariat Masjid"
      : input.deliveryAddress.trim();

  const { data: regId, error: rpcErr } = await admin.rpc("book_qurban_slot", {
    p_participant_id: user.id,
    p_animal_id: animal.id,
    p_slot_number: slotNumber,
    p_participant_name: user.fullName,
    p_behalf_of: input.behalfOf.trim(),
    p_meat_preference: input.meatPreference,
    p_request_notes: input.requestNotes.trim(),
    p_delivery_option: input.deliveryOption,
    p_delivery_address: finalAddress,
    p_phone: (input.phone || user.phone || "").trim(),
  });

  if (rpcErr) {
    const msg = rpcErr.message || "";
    if (rpcErr.code === "23505" || msg.toLowerCase().includes("uq_animal_slot") || msg.toLowerCase().includes("duplicate")) {
      return {
        error: `Slot ${slotNumber} pada ${animal.code} sudah dipilih peserta lain`,
        status: 409,
      };
    }
    return { error: msg || "Gagal memesan slot", status: 400 };
  }

  await sbSyncAnimalAvailability(String(animal.id));
  const { data: regRow } = await admin
    .from("qurban_registrations")
    .select("*")
    .eq("id", regId)
    .single();

  const mapped = mapRegistration(regRow as Row);
  await sbAppendAudit(
    user,
    "BOOK_QURBAN_SLOT",
    "registration",
    mapped.registrationCode,
    `${user.fullName} memesan slot ${slotNumber}/${animal.capacity} pada ${animal.code} (${input.meatPreference})`
  );

  return { registration: mapped };
}

export async function sbCreatePayment(
  user: Profile,
  input: {
    orderId: string;
    registrationId: string;
    participantId: string;
    amount: number;
    snapToken: string;
    snapRedirectUrl: string;
  }
): Promise<Payment> {
  const admin = createSupabaseAdminClient();
  const { data, error } = await admin
    .from("payments")
    .insert({
      order_id: input.orderId,
      registration_id: input.registrationId,
      participant_id: input.participantId,
      amount: Math.round(input.amount),
      method: "qris",
      status: "PENDING",
      snap_token: input.snapToken,
      snap_redirect_url: input.snapRedirectUrl,
    })
    .select()
    .single();

  if (error || !data) {
    throw new Error(error?.message || "Gagal menyimpan pembayaran");
  }

  await sbAppendAudit(
    user,
    "CREATE_PAYMENT",
    "payment",
    input.orderId,
    `Membuat transaksi QRIS ${input.orderId} sebesar Rp${input.amount}`
  );
  return mapPayment(data as Row);
}

export async function sbApplyMidtransWebhook(params: {
  orderId: string;
  nextStatus: PaymentStatus;
  transactionId?: string;
  rawPayload?: unknown;
}): Promise<{ ok: true; payment: Payment; idempotent: boolean } | { ok: false; status: number; error: string }> {
  const admin = createSupabaseAdminClient();
  const { data: payRow } = await admin
    .from("payments")
    .select("*")
    .eq("order_id", params.orderId)
    .maybeSingle();

  if (!payRow) {
    return { ok: false, status: 404, error: "Transaksi tidak ditemukan" };
  }

  const existing = mapPayment(payRow as Row);
  if (existing.status === "PAID") {
    return { ok: true, payment: existing, idempotent: true };
  }

  const now = new Date().toISOString();
  const { data: updatedPay, error: upErr } = await admin
    .from("payments")
    .update({
      status: params.nextStatus,
      midtrans_transaction_id: params.transactionId || existing.midtransTransactionId || null,
      paid_at: params.nextStatus === "PAID" ? now : null,
      raw_notification: params.rawPayload ?? null,
      updated_at: now,
    })
    .eq("id", existing.id)
    .select()
    .single();

  if (upErr || !updatedPay) {
    return { ok: false, status: 500, error: "Gagal memperbarui pembayaran" };
  }

  const { data: regRow } = await admin
    .from("qurban_registrations")
    .select("id, animal_id")
    .eq("id", existing.registrationId)
    .maybeSingle();

  if (regRow) {
    const nextRegStatus =
      params.nextStatus === "PAID"
        ? "terdaftar"
        : ["EXPIRED", "CANCELLED", "FAILED"].includes(params.nextStatus)
        ? "dibatalkan"
        : "menunggu_pembayaran";

    await admin
      .from("qurban_registrations")
      .update({ status: nextRegStatus, updated_at: now })
      .eq("id", regRow.id);

    if (nextRegStatus === "dibatalkan") {
      // Free slot when payment expires or is cancelled
      await admin.from("animal_participants").delete().eq("registration_id", regRow.id);
    }

    await sbSyncAnimalAvailability(String(regRow.animal_id));
  }

  await sbAppendAudit(
    { id: null, fullName: "Midtrans Webhook", roleId: "admin" },
    "PAYMENT_WEBHOOK",
    "payment",
    existing.orderId,
    `Status pembayaran ${existing.orderId} diperbarui menjadi ${params.nextStatus}`
  );

  return { ok: true, payment: mapPayment(updatedPay as Row), idempotent: false };
}

export async function sbCreateAnimal(
  user: Profile,
  input: {
    code: string;
    species: "kambing" | "domba" | "sapi";
    name: string;
    photoUrl?: string;
    price: number;
    weightKg: number;
    ageMonths: number;
    healthStatus: string;
    capacity: number;
    year?: number;
  }
) {
  const admin = createSupabaseAdminClient();
  const code = input.code.trim().toUpperCase();

  const { data: dup } = await admin
    .from("animals")
    .select("id")
    .ilike("code", code)
    .maybeSingle();
  if (dup) return { conflict: true as const };

  const { data: settingsRow } = await admin
    .from("organization_settings")
    .select("year, location")
    .eq("id", 1)
    .maybeSingle();

  const { data: animalRow, error: insErr } = await admin
    .from("animals")
    .insert({
      code,
      species: input.species,
      name: input.name.trim(),
      photo_url: input.photoUrl?.trim() || `/images/animal-${input.species}.webp`,
      price: Math.round(input.price),
      weight_kg: input.weightKg,
      age_months: input.ageMonths,
      health_status: input.healthStatus.trim(),
      availability_status: "tersedia",
      capacity: input.capacity,
      year: input.year || Number(settingsRow?.year || 2027),
    })
    .select()
    .single();

  if (insErr || !animalRow) {
    throw new Error(insErr?.message || "Gagal menambah hewan");
  }

  await admin.from("slaughter_records").insert({
    animal_id: animalRow.id,
    stage: 1,
    stage_label: SLAUGHTER_STAGES[0].label,
    location: String(settingsRow?.location || "Halaman Masjid"),
    officer_name: user.fullName,
    notes: "Hewan baru didaftarkan",
  });

  await sbAppendAudit(
    user,
    "CREATE_ANIMAL",
    "animal",
    code,
    `Menambahkan hewan ${code} (${input.name.trim()}, kapasitas ${input.capacity})`
  );

  return { conflict: false as const, animal: mapAnimal(animalRow as Row) };
}

export async function sbUpdateAnimal(
  user: Profile,
  id: string,
  patch: Partial<{
    name: string;
    price: number;
    weightKg: number;
    ageMonths: number;
    healthStatus: string;
    availabilityStatus: AnimalAvailability;
    capacity: number;
  }>
): Promise<Animal | null> {
  const admin = createSupabaseAdminClient();
  const updateBody: Record<string, unknown> = { updated_at: new Date().toISOString() };
  if (patch.name !== undefined) updateBody.name = patch.name.trim();
  if (patch.price !== undefined) updateBody.price = Math.round(patch.price);
  if (patch.weightKg !== undefined) updateBody.weight_kg = patch.weightKg;
  if (patch.ageMonths !== undefined) updateBody.age_months = patch.ageMonths;
  if (patch.healthStatus !== undefined) updateBody.health_status = patch.healthStatus.trim();
  if (patch.availabilityStatus !== undefined) updateBody.availability_status = patch.availabilityStatus;
  if (patch.capacity !== undefined) updateBody.capacity = patch.capacity;

  const { data, error } = await admin
    .from("animals")
    .update(updateBody)
    .eq("id", id)
    .select()
    .maybeSingle();

  if (error || !data) return null;
  await sbAppendAudit(
    user,
    "UPDATE_ANIMAL",
    "animal",
    String(data.code),
    `Memperbarui data hewan ${data.code} (${data.name})`
  );
  return mapAnimal(data as Row);
}

export async function sbDeleteAnimal(
  user: Profile,
  id: string
): Promise<{ status: "ok" | "not_found" | "has_participants" }> {
  const admin = createSupabaseAdminClient();
  const { data: animal } = await admin.from("animals").select("id, code").eq("id", id).maybeSingle();
  if (!animal) return { status: "not_found" };

  const { count } = await admin
    .from("animal_participants")
    .select("*", { count: "exact", head: true })
    .eq("animal_id", id);

  if ((count || 0) > 0) return { status: "has_participants" };

  await admin.from("animals").delete().eq("id", id);
  await sbAppendAudit(user, "DELETE_ANIMAL", "animal", String(animal.code), `Menghapus hewan ${animal.code}`);
  return { status: "ok" };
}

export async function sbUpdateDeliveryStatus(
  user: Profile,
  regId: string,
  deliveryStatus: OrderDeliveryStatus
): Promise<QurbanRegistration | null> {
  const admin = createSupabaseAdminClient();
  const now = new Date().toISOString();

  const { data, error } = await admin
    .from("qurban_registrations")
    .update({
      delivery_status: deliveryStatus,
      delivered_at: deliveryStatus === "SUDAH_DIANTAR" ? now : null,
      delivered_by: deliveryStatus === "SUDAH_DIANTAR" ? user.fullName : "",
      updated_at: now,
    })
    .eq("id", regId)
    .select()
    .maybeSingle();

  if (error || !data) return null;
  const mapped = mapRegistration(data as Row);
  await sbAppendAudit(
    user,
    "UPDATE_DELIVERY",
    "registration",
    mapped.registrationCode,
    `Status pengantaran ${mapped.behalfOf} -> ${mapped.deliveryStatus}`
  );
  return mapped;
}

export async function sbUpdateSlaughterStage(
  user: Profile,
  input: {
    animalId: string;
    stage: number;
    slaughterDate?: string | null;
    location?: string;
    notes?: string;
  }
): Promise<SlaughterRecord | null> {
  const admin = createSupabaseAdminClient();
  const { data: animal } = await admin
    .from("animals")
    .select("id, code, name")
    .eq("id", input.animalId)
    .maybeSingle();

  if (!animal) return null;
  const stageInfo = SLAUGHTER_STAGES.find((s) => s.stage === input.stage) || SLAUGHTER_STAGES[0];
  const now = new Date().toISOString();

  const { data: existing } = await admin
    .from("slaughter_records")
    .select("*")
    .eq("animal_id", animal.id)
    .maybeSingle();

  const payload = {
    animal_id: animal.id,
    stage: input.stage,
    stage_label: stageInfo.label,
    slaughter_date: input.slaughterDate !== undefined ? input.slaughterDate : existing?.slaughter_date || null,
    location: input.location !== undefined ? input.location.trim() : existing?.location || "Halaman Masjid",
    officer_name: user.fullName,
    notes: input.notes !== undefined ? input.notes.trim() : existing?.notes || "",
    updated_at: now,
  };

  const { data: saved } = await admin
    .from("slaughter_records")
    .upsert(payload, { onConflict: "animal_id" })
    .select()
    .single();

  await sbSyncAnimalAvailability(String(animal.id));
  await sbAppendAudit(
    user,
    "UPDATE_ANIMAL_STAGE",
    "animal",
    String(animal.code),
    `Status ${animal.code} (${animal.name}) diperbarui ke "${stageInfo.label}"`
  );

  return mapSlaughter(saved as Row);
}

export async function sbCreateAnnouncement(
  user: Profile,
  input: { title: string; body: string; category: "Jadwal" | "Pelaksanaan" | "Distribusi"; isPinned?: boolean }
): Promise<Announcement> {
  const admin = createSupabaseAdminClient();
  const { data, error } = await admin
    .from("announcements")
    .insert({
      title: input.title.trim(),
      body: input.body.trim(),
      category: input.category,
      author_name: user.fullName,
      is_pinned: Boolean(input.isPinned),
    })
    .select()
    .single();

  if (error || !data) throw new Error(error?.message || "Gagal menerbitkan pengumuman");
  const mapped = mapAnnouncement(data as Row);
  await sbAppendAudit(user, "POST_ANNOUNCEMENT", "announcement", mapped.id, `Menerbitkan pengumuman: ${mapped.title}`);
  return mapped;
}

export async function sbUpdateRegionRecap(
  user: Profile,
  input: { regionId: string; targetPackages?: number; packagesDistributed: number; notes?: string }
): Promise<Region | null> {
  const admin = createSupabaseAdminClient();
  const patch: Record<string, unknown> = {
    packages_distributed: input.packagesDistributed,
    updated_at: new Date().toISOString(),
    updated_by: user.fullName,
  };
  if (input.targetPackages !== undefined) patch.target_packages = input.targetPackages;
  if (input.notes !== undefined) patch.notes = input.notes.trim();

  const { data, error } = await admin
    .from("regions")
    .update(patch)
    .eq("id", input.regionId)
    .select()
    .maybeSingle();

  if (error || !data) return null;
  const mapped = mapRegion(data as Row);
  await sbAppendAudit(
    user,
    "UPDATE_RT_RECAP",
    "region",
    mapped.id,
    `Memperbarui rekap ${mapped.rw}/${mapped.rt}: ${mapped.packagesDistributed} paket dibagikan`
  );
  return mapped;
}

export async function sbAdminCreateUser(
  actor: Profile,
  input: { fullName: string; email: string; password: string; phone: string; roleId: RoleId }
): Promise<{ conflict: true } | { conflict: false; user: PublicProfile }> {
  const admin = createSupabaseAdminClient();
  const email = input.email.trim().toLowerCase();

  const { data: existing } = await admin
    .from("profiles")
    .select("id")
    .eq("email", email)
    .maybeSingle();
  if (existing) return { conflict: true };

  const { data: created, error: createErr } = await admin.auth.admin.createUser({
    email,
    password: input.password,
    email_confirm: true,
    user_metadata: { full_name: input.fullName.trim(), role_id: input.roleId },
  });
  if (createErr || !created.user) {
    if (createErr?.message?.toLowerCase().includes("already")) return { conflict: true };
    throw new Error(createErr?.message || "Gagal membuat akun");
  }

  const { data: prof, error: profErr } = await admin
    .from("profiles")
    .insert({
      auth_user_id: created.user.id,
      email,
      full_name: input.fullName.trim(),
      phone: input.phone.trim(),
      address: "",
      role_id: input.roleId,
      is_active: true,
    })
    .select()
    .single();

  if (profErr || !prof) throw new Error(profErr?.message || "Gagal menyimpan profil");

  const mapped = mapProfile(prof as Row);
  await sbAppendAudit(
    actor,
    "CREATE_USER",
    "profile",
    mapped.id,
    `Administrator membuat akun ${mapped.roleId}: ${mapped.fullName}`
  );
  const { passwordHash: _p, ...pub } = mapped;
  void _p;
  return { conflict: false, user: pub };
}

export async function sbAdminUpdateUser(
  actor: Profile,
  input: { id: string; isActive?: boolean; roleId?: RoleId }
): Promise<PublicProfile | null> {
  const admin = createSupabaseAdminClient();
  const patch: Record<string, unknown> = { updated_at: new Date().toISOString() };
  if (input.isActive !== undefined) patch.is_active = input.isActive;
  if (input.roleId !== undefined) patch.role_id = input.roleId;

  const { data, error } = await admin
    .from("profiles")
    .update(patch)
    .eq("id", input.id)
    .select()
    .maybeSingle();

  if (error || !data) return null;
  const mapped = mapProfile(data as Row);
  await sbAppendAudit(actor, "UPDATE_USER", "profile", mapped.id, `Mengubah akses akun ${mapped.fullName}`);
  const { passwordHash: _p, ...pub } = mapped;
  void _p;
  return pub;
}

export async function sbAdminCreateRegion(
  actor: Profile,
  input: { rw: string; rt: string; coordinatorName: string; notes: string }
): Promise<{ conflict: true } | { conflict: false; region: Region }> {
  const admin = createSupabaseAdminClient();
  const rw = input.rw.trim().toUpperCase();
  const rt = input.rt.trim().toUpperCase();

  const { data: existing } = await admin
    .from("regions")
    .select("id")
    .ilike("rw", rw)
    .ilike("rt", rt)
    .maybeSingle();

  if (existing) return { conflict: true };

  const { data, error } = await admin
    .from("regions")
    .insert({
      rw,
      rt,
      coordinator_name: input.coordinatorName.trim(),
      notes: input.notes.trim(),
      target_packages: 25,
      packages_distributed: 0,
      updated_by: actor.fullName,
      is_active: true,
    })
    .select()
    .single();

  if (error || !data) throw new Error(error?.message || "Gagal menambah wilayah");
  const mapped = mapRegion(data as Row);
  await sbAppendAudit(actor, "CREATE_REGION", "region", mapped.id, `Menambahkan wilayah ${mapped.rw}/${mapped.rt}`);
  return { conflict: false, region: mapped };
}

export async function sbAdminUpdateSettings(
  actor: Profile,
  patch: Partial<OrganizationSettings>
): Promise<OrganizationSettings> {
  const admin = createSupabaseAdminClient();
  const body: Record<string, unknown> = {};
  if (patch.organizationName !== undefined) body.organization_name = patch.organizationName;
  if (patch.organizationSubtitle !== undefined) body.organization_subtitle = patch.organizationSubtitle;
  if (patch.year !== undefined) body.year = patch.year;
  if (patch.location !== undefined) body.location = patch.location;
  if (patch.contactPhone !== undefined) body.contact_phone = patch.contactPhone;
  if (patch.contactEmail !== undefined) body.contact_email = patch.contactEmail;

  const { data } = await admin
    .from("organization_settings")
    .update(body)
    .eq("id", 1)
    .select()
    .single();

  await sbAppendAudit(actor, "UPDATE_SETTINGS", "settings", "global", "Memperbarui konfigurasi aplikasi");
  return mapSettings((data as Row) || null);
}

export function generateSafeCode(prefix: string): string {
  return `${prefix}-${crypto.randomBytes(3).toString("hex").toUpperCase()}`;
}


import crypto from "crypto";
import {
  clearSessionCookie,
  hashPassword,
  setSessionCookie,
  toPublicProfile,
  verifyPassword,
} from "./auth";
import {
  appendAudit,
  buildPublicTransparencyReport,
  computeAnimalSlotSummary,
  mutateDb,
  readDb,
  syncAnimalAvailability,
} from "./store";
import { isSupabaseConfigured } from "./supabase/config";
import {
  sbAdminCreateRegion,
  sbAdminCreateUser,
  sbAdminUpdateSettings,
  sbAdminUpdateUser,
  sbApplyMidtransWebhook,
  sbBookQurbanSlot,
  sbCreateAnimal,
  sbCreateAnnouncement,
  sbCreatePayment,
  sbDeleteAnimal,
  sbForgotPassword,
  sbGetCurrentUser,
  sbLogin,
  sbLogout,
  sbReadDatabaseState,
  sbRegister,
  sbUpdateAnimal,
  sbUpdateDeliveryStatus,
  sbUpdateProfile,
  sbUpdateRegionRecap,
  sbUpdateSlaughterStage,
} from "./supabase/db-adapter";
import type {
  AnimalAvailability,
  DatabaseState,
  OrderDeliveryStatus,
  OrganizationSettings,
  PaymentStatus,
  Profile,
  PublicProfile,
  RoleId,
} from "./types";
import { MEAT_PREFERENCES, SLAUGHTER_STAGES } from "./types";

export { buildPublicTransparencyReport, computeAnimalSlotSummary };

export async function getDbState(): Promise<DatabaseState> {
  if (isSupabaseConfigured()) {
    return sbReadDatabaseState();
  }
  return readDb();
}

export async function authGetCurrentUser(localUserFn: () => Promise<Profile | null>): Promise<Profile | null> {
  if (isSupabaseConfigured()) {
    return sbGetCurrentUser();
  }
  return localUserFn();
}

export async function authLogin(
  email: string,
  password: string
): Promise<{ user?: PublicProfile; error?: string; status?: number }> {
  if (isSupabaseConfigured()) {
    return sbLogin(email, password);
  }
  const db = readDb();
  const user = db.profiles.find((p) => p.email.toLowerCase() === email.trim().toLowerCase());
  if (!user || !verifyPassword(password, user.passwordHash)) {
    return { error: "Email atau kata sandi tidak sesuai", status: 401 };
  }
  if (!user.isActive) {
    return { error: "Akun sedang dinonaktifkan oleh administrator", status: 403 };
  }
  await setSessionCookie(user.id, user.roleId);
  return { user: toPublicProfile(user) };
}

export async function authRegister(input: {
  fullName: string;
  email: string;
  password: string;
  phone: string;
  address: string;
}): Promise<{ user?: PublicProfile; error?: string; status?: number }> {
  if (isSupabaseConfigured()) {
    return sbRegister(input);
  }
  const email = input.email.trim().toLowerCase();
  const now = new Date().toISOString();
  const created = await mutateDb((db) => {
    if (db.profiles.some((p) => p.email.toLowerCase() === email)) {
      return { conflict: true as const };
    }
    const newUser: Profile = {
      id: `usr-${crypto.randomBytes(6).toString("hex")}`,
      email,
      passwordHash: hashPassword(input.password),
      fullName: input.fullName.trim(),
      phone: input.phone.trim(),
      address: input.address.trim(),
      roleId: "peserta",
      isActive: true,
      createdAt: now,
      updatedAt: now,
    };
    db.profiles.push(newUser);
    appendAudit(
      db,
      newUser,
      "REGISTER_PARTICIPANT",
      "profile",
      newUser.id,
      `Peserta baru mendaftar: ${newUser.fullName} (${newUser.email})`
    );
    return { conflict: false as const, user: newUser };
  });

  if (created.conflict) {
    return { error: "Email sudah terdaftar", status: 409 };
  }
  await setSessionCookie(created.user.id, created.user.roleId);
  return { user: toPublicProfile(created.user) };
}

export async function authLogout(): Promise<void> {
  if (isSupabaseConfigured()) {
    await sbLogout();
    return;
  }
  await clearSessionCookie();
}

export async function authForgotPassword(email: string, origin: string): Promise<{ demoResetToken?: string }> {
  if (isSupabaseConfigured()) {
    await sbForgotPassword(email, `${origin}/reset-password`);
    return {};
  }
  const token = crypto.randomBytes(16).toString("hex");
  const expiresAt = new Date(Date.now() + 60 * 60 * 1000).toISOString();
  const found = await mutateDb((db) => {
    const user = db.profiles.find((p) => p.email.toLowerCase() === email.trim().toLowerCase());
    if (!user) return false;
    db.resetTokens.push({ token, email: email.trim().toLowerCase(), expiresAt, used: false });
    return true;
  });
  return found && process.env.NODE_ENV !== "production" ? { demoResetToken: token } : {};
}

export async function authUpdateProfile(
  profileId: string,
  patch: { fullName: string; phone: string; address: string }
): Promise<PublicProfile | null> {
  if (isSupabaseConfigured()) {
    return sbUpdateProfile(profileId, patch);
  }
  return mutateDb((db) => {
    const user = db.profiles.find((p) => p.id === profileId);
    if (!user) return null;
    user.fullName = patch.fullName.trim();
    user.phone = patch.phone.trim();
    user.address = patch.address.trim();
    user.updatedAt = new Date().toISOString();
    return toPublicProfile(user);
  });
}

export async function dataBookQurbanSlot(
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
) {
  if (isSupabaseConfigured()) {
    return sbBookQurbanSlot(user, input);
  }
  return mutateDb((db) => {
    const animal = db.animals.find((a) => a.id === input.animalId);
    if (!animal) return { error: "Hewan tidak ditemukan", status: 404 };

    const activeSlots = db.animalParticipants.filter(
      (s) =>
        s.animalId === animal.id &&
        s.paymentStatus !== "EXPIRED" &&
        s.paymentStatus !== "CANCELLED" &&
        s.paymentStatus !== "FAILED"
    );
    const occupiedSet = new Set(activeSlots.map((s) => s.slotNumber));
    let chosenSlot = input.slotNumber;
    if (animal.capacity === 1) {
      chosenSlot = 1;
    } else if (!chosenSlot) {
      for (let i = 1; i <= animal.capacity; i++) {
        if (!occupiedSet.has(i)) {
          chosenSlot = i;
          break;
        }
      }
    }
    if (!chosenSlot || chosenSlot < 1 || chosenSlot > animal.capacity) {
      return { error: "Slot tidak tersedia atau melebihi kapasitas hewan", status: 400 };
    }
    if (occupiedSet.has(chosenSlot)) {
      return { error: `Slot ${chosenSlot} pada ${animal.code} sudah dipilih peserta lain`, status: 409 };
    }

    const now = new Date().toISOString();
    const regCode = `REG-${db.settings.year}-${crypto.randomBytes(3).toString("hex").toUpperCase()}`;
    const regId = `reg-${crypto.randomBytes(5).toString("hex")}`;
    const amount = Math.round(animal.price / animal.capacity);
    const registration = {
      id: regId,
      registrationCode: regCode,
      participantId: user.id,
      animalId: animal.id,
      participantName: user.fullName,
      behalfOf: input.behalfOf.trim(),
      slotNumber: chosenSlot,
      amount,
      status: "menunggu_pembayaran" as const,
      meatPreference: input.meatPreference as (typeof MEAT_PREFERENCES)[number],
      requestNotes: input.requestNotes.trim(),
      deliveryOption: input.deliveryOption,
      deliveryAddress:
        input.deliveryOption === "ambil_di_masjid"
          ? "Ambil di Sekretariat Masjid"
          : input.deliveryAddress.trim(),
      phone: (input.phone || user.phone || "").trim(),
      deliveryStatus: "BELUM_DIBUNGKUS" as const,
      deliveredAt: null,
      deliveredBy: "",
      createdAt: now,
      updatedAt: now,
    };
    db.registrations.push(registration);
    db.animalParticipants.push({
      id: `slot-${regId}`,
      animalId: animal.id,
      registrationId: regId,
      participantId: user.id,
      slotNumber: chosenSlot,
      behalfOf: input.behalfOf.trim(),
      paymentStatus: "PENDING",
      createdAt: now,
    });
    syncAnimalAvailability(db, animal.id);
    appendAudit(
      db,
      user,
      "BOOK_QURBAN_SLOT",
      "registration",
      regCode,
      `${user.fullName} memesan slot ${chosenSlot}/${animal.capacity} pada ${animal.code} (${input.meatPreference})`
    );
    return { registration };
  });
}

export async function dataCreatePayment(
  user: Profile,
  input: {
    orderId: string;
    registrationId: string;
    participantId: string;
    amount: number;
    snapToken: string;
    snapRedirectUrl: string;
  }
) {
  if (isSupabaseConfigured()) {
    return sbCreatePayment(user, input);
  }
  const now = new Date().toISOString();
  return mutateDb((state) => {
    const newPayment = {
      id: `pay-${crypto.randomBytes(5).toString("hex")}`,
      orderId: input.orderId,
      registrationId: input.registrationId,
      participantId: input.participantId,
      amount: input.amount,
      method: "qris" as const,
      status: "PENDING" as const,
      snapToken: input.snapToken,
      snapRedirectUrl: input.snapRedirectUrl,
      createdAt: now,
      updatedAt: now,
    };
    state.payments.push(newPayment);
    appendAudit(
      state,
      user,
      "CREATE_PAYMENT",
      "payment",
      input.orderId,
      `Membuat transaksi QRIS ${input.orderId} sebesar Rp${input.amount}`
    );
    return newPayment;
  });
}

export async function dataApplyMidtransWebhook(params: {
  orderId: string;
  nextStatus: PaymentStatus;
  transactionId?: string;
  rawPayload?: unknown;
}) {
  if (isSupabaseConfigured()) {
    return sbApplyMidtransWebhook(params);
  }
  return mutateDb((db) => {
    const payment = db.payments.find((p) => p.orderId === params.orderId);
    if (!payment) return { ok: false as const, status: 404, error: "Transaksi tidak ditemukan" };
    if (payment.status === "PAID") return { ok: true as const, payment, idempotent: true };

    const now = new Date().toISOString();
    payment.status = params.nextStatus;
    payment.midtransTransactionId = params.transactionId || payment.midtransTransactionId;
    if (params.nextStatus === "PAID" && !payment.paidAt) payment.paidAt = now;
    payment.updatedAt = now;

    const reg = db.registrations.find((r) => r.id === payment.registrationId);
    const slot = db.animalParticipants.find((s) => s.registrationId === payment.registrationId);
    if (reg) {
      if (params.nextStatus === "PAID") reg.status = "terdaftar";
      else if (["EXPIRED", "CANCELLED", "FAILED"].includes(params.nextStatus)) reg.status = "dibatalkan";
      reg.updatedAt = now;
    }
    if (slot) slot.paymentStatus = params.nextStatus;
    if (reg) syncAnimalAvailability(db, reg.animalId);
    appendAudit(
      db,
      { id: "system-midtrans", fullName: "Midtrans Webhook", roleId: "admin" },
      "PAYMENT_WEBHOOK",
      "payment",
      payment.orderId,
      `Status pembayaran ${payment.orderId} diperbarui menjadi ${params.nextStatus}`
    );
    return { ok: true as const, payment, idempotent: false };
  });
}

export async function dataCreateAnimal(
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
  if (isSupabaseConfigured()) {
    const res = await sbCreateAnimal(user, input);
    if (res.conflict) return { conflict: true as const };
    const state = await sbReadDatabaseState();
    return { conflict: false as const, animal: computeAnimalSlotSummary(state, res.animal) };
  }
  const now = new Date().toISOString();
  return mutateDb((db) => {
    if (db.animals.some((a) => a.code.toLowerCase() === input.code.trim().toLowerCase())) {
      return { conflict: true as const };
    }
    const animalId = `ani-${crypto.randomBytes(5).toString("hex")}`;
    const animal = {
      id: animalId,
      code: input.code.trim().toUpperCase(),
      species: input.species,
      name: input.name.trim(),
      photoUrl: input.photoUrl?.trim() || `/images/animal-${input.species}.webp`,
      price: Math.round(input.price),
      weightKg: input.weightKg,
      ageMonths: input.ageMonths,
      healthStatus: input.healthStatus.trim(),
      availabilityStatus: "tersedia" as const,
      capacity: input.capacity,
      year: input.year || db.settings.year,
      createdAt: now,
      updatedAt: now,
    };
    db.animals.push(animal);
    db.slaughterRecords.push({
      id: `slg-${crypto.randomBytes(5).toString("hex")}`,
      animalId,
      stage: 1,
      stageLabel: SLAUGHTER_STAGES[0].label,
      slaughterDate: null,
      location: db.settings.location,
      officerName: user.fullName,
      notes: "Hewan baru didaftarkan",
      updatedAt: now,
    });
    appendAudit(db, user, "CREATE_ANIMAL", "animal", animal.code, `Menambahkan hewan ${animal.code}`);
    return { conflict: false as const, animal: computeAnimalSlotSummary(db, animal) };
  });
}

export async function dataUpdateAnimal(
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
) {
  if (isSupabaseConfigured()) {
    const updated = await sbUpdateAnimal(user, id, patch);
    if (!updated) return null;
    const state = await sbReadDatabaseState();
    return computeAnimalSlotSummary(state, updated);
  }
  return mutateDb((db) => {
    const animal = db.animals.find((a) => a.id === id);
    if (!animal) return null;
    if (patch.name !== undefined) animal.name = patch.name.trim();
    if (patch.price !== undefined) animal.price = Math.round(patch.price);
    if (patch.weightKg !== undefined) animal.weightKg = patch.weightKg;
    if (patch.ageMonths !== undefined) animal.ageMonths = patch.ageMonths;
    if (patch.healthStatus !== undefined) animal.healthStatus = patch.healthStatus.trim();
    if (patch.availabilityStatus !== undefined) animal.availabilityStatus = patch.availabilityStatus;
    if (patch.capacity !== undefined && animal.species === "sapi") animal.capacity = patch.capacity;
    animal.updatedAt = new Date().toISOString();
    appendAudit(db, user, "UPDATE_ANIMAL", "animal", animal.code, `Memperbarui data hewan ${animal.code}`);
    return computeAnimalSlotSummary(db, animal);
  });
}

export async function dataDeleteAnimal(user: Profile, id: string) {
  if (isSupabaseConfigured()) {
    return sbDeleteAnimal(user, id);
  }
  return mutateDb((db) => {
    const idx = db.animals.findIndex((a) => a.id === id);
    if (idx === -1) return { status: "not_found" as const };
    const hasActiveSlots = db.animalParticipants.some(
      (s) => s.animalId === id && (s.paymentStatus === "PAID" || s.paymentStatus === "PENDING")
    );
    if (hasActiveSlots) return { status: "has_participants" as const };
    const [removed] = db.animals.splice(idx, 1);
    db.slaughterRecords = db.slaughterRecords.filter((s) => s.animalId !== id);
    appendAudit(db, user, "DELETE_ANIMAL", "animal", removed.code, `Menghapus hewan ${removed.code}`);
    return { status: "ok" as const };
  });
}

export async function dataUpdateDeliveryStatus(
  user: Profile,
  regId: string,
  deliveryStatus: OrderDeliveryStatus
) {
  if (isSupabaseConfigured()) {
    return sbUpdateDeliveryStatus(user, regId, deliveryStatus);
  }
  return mutateDb((db) => {
    const reg = db.registrations.find((r) => r.id === regId);
    if (!reg) return null;
    const now = new Date().toISOString();
    reg.deliveryStatus = deliveryStatus;
    if (deliveryStatus === "SUDAH_DIANTAR") {
      reg.deliveredAt = now;
      reg.deliveredBy = user.fullName;
    } else {
      reg.deliveredAt = null;
      reg.deliveredBy = "";
    }
    reg.updatedAt = now;
    appendAudit(
      db,
      user,
      "UPDATE_DELIVERY",
      "registration",
      reg.registrationCode,
      `Status pengantaran ${reg.behalfOf} -> ${reg.deliveryStatus}`
    );
    return reg;
  });
}

export async function dataUpdateSlaughterStage(
  user: Profile,
  input: { animalId: string; stage: number; slaughterDate?: string | null; location?: string; notes?: string }
) {
  if (isSupabaseConfigured()) {
    return sbUpdateSlaughterStage(user, input);
  }
  const stageInfo = SLAUGHTER_STAGES.find((s) => s.stage === input.stage) || SLAUGHTER_STAGES[0];
  const now = new Date().toISOString();
  return mutateDb((db) => {
    const animal = db.animals.find((a) => a.id === input.animalId);
    if (!animal) return null;
    let rec = db.slaughterRecords.find((s) => s.animalId === animal.id);
    if (!rec) {
      rec = {
        id: `slg-${crypto.randomBytes(5).toString("hex")}`,
        animalId: animal.id,
        stage: input.stage,
        stageLabel: stageInfo.label,
        slaughterDate: input.slaughterDate ?? null,
        location: input.location || db.settings.location,
        officerName: user.fullName,
        notes: input.notes ?? "",
        updatedAt: now,
      };
      db.slaughterRecords.push(rec);
    } else {
      rec.stage = input.stage;
      rec.stageLabel = stageInfo.label;
      if (input.slaughterDate !== undefined) rec.slaughterDate = input.slaughterDate;
      if (input.location !== undefined) rec.location = input.location.trim();
      rec.officerName = user.fullName;
      if (input.notes !== undefined) rec.notes = input.notes.trim();
      rec.updatedAt = now;
    }
    syncAnimalAvailability(db, animal.id);
    appendAudit(
      db,
      user,
      "UPDATE_ANIMAL_STAGE",
      "animal",
      animal.code,
      `Status ${animal.code} (${animal.name}) diperbarui ke "${stageInfo.label}"`
    );
    return rec;
  });
}

export async function dataCreateAnnouncement(
  user: Profile,
  input: { title: string; body: string; category: "Jadwal" | "Pelaksanaan" | "Distribusi"; isPinned?: boolean }
) {
  if (isSupabaseConfigured()) {
    return sbCreateAnnouncement(user, input);
  }
  const now = new Date().toISOString();
  return mutateDb((db) => {
    const item = {
      id: `ann-${crypto.randomBytes(4).toString("hex")}`,
      title: input.title.trim(),
      body: input.body.trim(),
      category: input.category,
      authorName: user.fullName,
      isPinned: Boolean(input.isPinned),
      createdAt: now,
    };
    db.announcements.unshift(item);
    appendAudit(db, user, "POST_ANNOUNCEMENT", "announcement", item.id, `Menerbitkan pengumuman: ${item.title}`);
    return item;
  });
}

export async function dataUpdateRegionRecap(
  user: Profile,
  input: { regionId: string; targetPackages?: number; packagesDistributed: number; notes?: string }
) {
  if (isSupabaseConfigured()) {
    return sbUpdateRegionRecap(user, input);
  }
  return mutateDb((db) => {
    const region = db.regions.find((r) => r.id === input.regionId);
    if (!region) return null;
    if (input.targetPackages !== undefined) region.targetPackages = input.targetPackages;
    region.packagesDistributed = input.packagesDistributed;
    if (input.notes !== undefined) region.notes = input.notes.trim();
    region.updatedAt = new Date().toISOString();
    region.updatedBy = user.fullName;
    appendAudit(
      db,
      user,
      "UPDATE_RT_RECAP",
      "region",
      region.id,
      `Memperbarui rekap ${region.rw}/${region.rt}: ${region.packagesDistributed} paket dibagikan`
    );
    return region;
  });
}

export async function dataAdminCreateUser(
  actor: Profile,
  input: { fullName: string; email: string; password: string; phone: string; roleId: RoleId }
) {
  if (isSupabaseConfigured()) {
    return sbAdminCreateUser(actor, input);
  }
  const email = input.email.trim().toLowerCase();
  const now = new Date().toISOString();
  return mutateDb((db) => {
    if (db.profiles.some((p) => p.email.toLowerCase() === email)) {
      return { conflict: true as const };
    }
    const user: Profile = {
      id: `usr-${crypto.randomBytes(5).toString("hex")}`,
      email,
      passwordHash: hashPassword(input.password),
      fullName: input.fullName.trim(),
      phone: input.phone.trim(),
      address: "",
      roleId: input.roleId,
      isActive: true,
      createdAt: now,
      updatedAt: now,
    };
    db.profiles.push(user);
    appendAudit(db, actor, "CREATE_USER", "profile", user.id, `Administrator membuat akun ${user.roleId}: ${user.fullName}`);
    return { conflict: false as const, user: toPublicProfile(user) };
  });
}

export async function dataAdminUpdateUser(
  actor: Profile,
  input: { id: string; isActive?: boolean; roleId?: RoleId }
) {
  if (isSupabaseConfigured()) {
    return sbAdminUpdateUser(actor, input);
  }
  return mutateDb((db) => {
    const user = db.profiles.find((p) => p.id === input.id);
    if (!user) return null;
    if (input.isActive !== undefined) user.isActive = input.isActive;
    if (input.roleId !== undefined) user.roleId = input.roleId;
    user.updatedAt = new Date().toISOString();
    appendAudit(db, actor, "UPDATE_USER", "profile", user.id, `Mengubah akses akun ${user.fullName}`);
    return toPublicProfile(user);
  });
}

export async function dataAdminCreateRegion(
  actor: Profile,
  input: { rw: string; rt: string; coordinatorName: string; notes: string }
) {
  if (isSupabaseConfigured()) {
    return sbAdminCreateRegion(actor, input);
  }
  return mutateDb((db) => {
    const exists = db.regions.some(
      (r) =>
        r.rw.toLowerCase() === input.rw.trim().toLowerCase() &&
        r.rt.toLowerCase() === input.rt.trim().toLowerCase()
    );
    if (exists) return { conflict: true as const };
    const region = {
      id: `regn-${crypto.randomBytes(4).toString("hex")}`,
      rw: input.rw.trim().toUpperCase(),
      rt: input.rt.trim().toUpperCase(),
      coordinatorName: input.coordinatorName.trim(),
      notes: input.notes.trim(),
      targetPackages: 25,
      packagesDistributed: 0,
      updatedAt: new Date().toISOString(),
      updatedBy: actor.fullName,
      isActive: true,
    };
    db.regions.push(region);
    appendAudit(db, actor, "CREATE_REGION", "region", region.id, `Menambahkan wilayah ${region.rw}/${region.rt}`);
    return { conflict: false as const, region };
  });
}

export async function dataAdminUpdateSettings(
  actor: Profile,
  patch: Partial<OrganizationSettings>
) {
  if (isSupabaseConfigured()) {
    return sbAdminUpdateSettings(actor, patch);
  }
  return mutateDb((db) => {
    Object.assign(db.settings, patch);
    appendAudit(db, actor, "UPDATE_SETTINGS", "settings", "global", "Memperbarui konfigurasi aplikasi");
    return db.settings;
  });
}


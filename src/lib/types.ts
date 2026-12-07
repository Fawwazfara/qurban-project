export type RoleId = "admin" | "panitia" | "peserta";

export type AnimalSpecies = "kambing" | "domba" | "sapi";

export type AnimalAvailability = "tersedia" | "penuh" | "proses" | "selesai";

export type PaymentStatus = "PENDING" | "PAID" | "EXPIRED" | "CANCELLED" | "FAILED";

export type RegistrationStatus = "menunggu_pembayaran" | "terdaftar" | "dibatalkan";

export type MeatPreference =
  | "Campur"
  | "Paha"
  | "Iga & Sandung Lamur"
  | "Daging Saja (Tanpa Jeroan)"
  | "Lainnya";

export type DeliveryOption = "diantar" | "ambil_di_masjid";

export type OrderDeliveryStatus =
  | "BELUM_DIBUNGKUS"
  | "SIAP_DIANTAR"
  | "SUDAH_DIANTAR";

export const MEAT_PREFERENCES: MeatPreference[] = [
  "Campur",
  "Paha",
  "Iga & Sandung Lamur",
  "Daging Saja (Tanpa Jeroan)",
  "Lainnya",
];

export const SLAUGHTER_STAGES: { stage: number; label: string; description: string }[] = [
  { stage: 1, label: "Terjadwal", description: "Hewan tercatat dan terjadwal untuk penyembelihan" },
  { stage: 2, label: "Selesai disembelih", description: "Penyembelihan dan pemotongan di lokasi selesai" },
  { stage: 3, label: "Pengantaran pesanan", description: "Label plastik ditulis dan pesanan pekurban diantar" },
  { stage: 4, label: "Selesai dibagikan", description: "Pesanan pekurban & pembagian warga door-to-door selesai" },
];

export interface Profile {
  id: string;
  email: string;
  passwordHash: string;
  fullName: string;
  phone: string;
  address: string;
  roleId: RoleId;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export type PublicProfile = Omit<Profile, "passwordHash">;

export interface Animal {
  id: string;
  code: string;
  species: AnimalSpecies;
  name: string;
  photoUrl: string;
  price: number;
  weightKg: number;
  ageMonths: number;
  healthStatus: string;
  availabilityStatus: AnimalAvailability;
  capacity: number;
  year: number;
  createdAt: string;
  updatedAt: string;
}

export interface AnimalParticipantSlot {
  id: string;
  animalId: string;
  registrationId: string;
  participantId: string;
  slotNumber: number;
  behalfOf: string;
  paymentStatus: PaymentStatus;
  createdAt: string;
}

export interface QurbanRegistration {
  id: string;
  registrationCode: string;
  participantId: string;
  animalId: string;
  participantName: string;
  behalfOf: string;
  slotNumber: number;
  amount: number;
  status: RegistrationStatus;
  meatPreference: MeatPreference;
  requestNotes: string;
  deliveryOption: DeliveryOption;
  deliveryAddress: string;
  phone: string;
  deliveryStatus: OrderDeliveryStatus;
  deliveredAt: string | null;
  deliveredBy: string;
  createdAt: string;
  updatedAt: string;
}

export interface Payment {
  id: string;
  orderId: string;
  registrationId: string;
  participantId: string;
  amount: number;
  method: "qris";
  status: PaymentStatus;
  snapToken: string;
  snapRedirectUrl: string;
  midtransTransactionId?: string;
  paidAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface SlaughterRecord {
  id: string;
  animalId: string;
  stage: number;
  stageLabel: string;
  slaughterDate: string | null;
  location: string;
  officerName: string;
  notes: string;
  updatedAt: string;
}

export interface Region {
  id: string;
  rw: string;
  rt: string;
  coordinatorName: string;
  notes: string;
  targetPackages: number;
  packagesDistributed: number;
  updatedAt: string;
  updatedBy: string;
  isActive: boolean;
}

export interface Announcement {
  id: string;
  title: string;
  body: string;
  category: "Jadwal" | "Pelaksanaan" | "Distribusi";
  authorName: string;
  isPinned: boolean;
  createdAt: string;
}

export interface AuditLog {
  id: string;
  actorId: string;
  actorName: string;
  actorRole: RoleId;
  action: string;
  entityType: string;
  entityId: string;
  summary: string;
  createdAt: string;
}

export interface OrganizationSettings {
  organizationName: string;
  organizationSubtitle: string;
  year: number;
  location: string;
  contactPhone: string;
  contactEmail: string;
  cowDefaultCapacity: number;
  sheepGoatDefaultCapacity: number;
  paymentMode: "sandbox" | "simulator";
}

export interface PasswordResetToken {
  token: string;
  email: string;
  expiresAt: string;
  used: boolean;
}

export interface DatabaseState {
  settings: OrganizationSettings;
  profiles: Profile[];
  animals: Animal[];
  registrations: QurbanRegistration[];
  animalParticipants: AnimalParticipantSlot[];
  payments: Payment[];
  slaughterRecords: SlaughterRecord[];
  regions: Region[];
  announcements: Announcement[];
  auditLogs: AuditLog[];
  resetTokens: PasswordResetToken[];
}

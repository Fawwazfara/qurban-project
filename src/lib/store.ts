import fs from "fs";
import path from "path";
import crypto from "crypto";
import { hashPassword } from "./auth";
import type {
  Animal,
  AnimalAvailability,
  Announcement,
  DatabaseState,
  Payment,
  PaymentStatus,
  Profile,
  QurbanRegistration,
  Region,
  RoleId,
  SlaughterRecord,
} from "./types";
import { SLAUGHTER_STAGES } from "./types";

const DATA_DIR = path.join(process.cwd(), "data");
const DB_PATH = path.join(DATA_DIR, "qurbantrack-db.json");

let writeQueue: Promise<unknown> = Promise.resolve();

function createSeedDatabase(): DatabaseState {
  const now = "2027-05-12T08:00:00.000Z";
  const defaultPass = hashPassword("password123");

  const profiles: Profile[] = [
    {
      id: "usr-admin-1",
      email: "admin@alamanah.or.id",
      passwordHash: defaultPass,
      fullName: "H. Ahmad Fauzi",
      phone: "081288104400",
      address: "Jl. Masjid Raya No. 14, Kebayoran Baru",
      roleId: "admin",
      isActive: true,
      createdAt: now,
      updatedAt: now,
    },
    {
      id: "usr-panitia-1",
      email: "panitia@alamanah.or.id",
      passwordHash: defaultPass,
      fullName: "Ridwan Hakim",
      phone: "081399201122",
      address: "Jl. Gandaria Tengah III No. 8",
      roleId: "panitia",
      isActive: true,
      createdAt: now,
      updatedAt: now,
    },
    {
      id: "usr-peserta-1",
      email: "peserta@alamanah.or.id",
      passwordHash: defaultPass,
      fullName: "Budi Santoso",
      phone: "081234567890",
      address: "Jl. Wijaya IX No. 12, RT 02/RW 01",
      roleId: "peserta",
      isActive: true,
      createdAt: now,
      updatedAt: now,
    },
  ];

  const animals: Animal[] = [
    {
      id: "ani-1",
      code: "QBR-2027-0001",
      species: "sapi",
      name: "Sapi Limosin Nusantara",
      photoUrl: "/images/animal-sapi.webp",
      price: 28000000,
      weightKg: 430,
      ageMonths: 28,
      healthStatus: "Sehat, surat layak dinas peternakan",
      availabilityStatus: "tersedia",
      capacity: 7,
      year: 2027,
      createdAt: now,
      updatedAt: now,
    },
    {
      id: "ani-2",
      code: "QBR-2027-0002",
      species: "sapi",
      name: "Sapi Bali Pilihan",
      photoUrl: "/images/animal-sapi.webp",
      price: 24500000,
      weightKg: 365,
      ageMonths: 26,
      healthStatus: "Sehat, bebas PMK",
      availabilityStatus: "proses",
      capacity: 7,
      year: 2027,
      createdAt: now,
      updatedAt: now,
    },
    {
      id: "ani-3",
      code: "QBR-2027-0003",
      species: "kambing",
      name: "Kambing Etawa A",
      photoUrl: "/images/animal-kambing.webp",
      price: 3800000,
      weightKg: 38,
      ageMonths: 14,
      healthStatus: "Sehat & cukup umur",
      availabilityStatus: "tersedia",
      capacity: 1,
      year: 2027,
      createdAt: now,
      updatedAt: now,
    },
    {
      id: "ani-4",
      code: "QBR-2027-0004",
      species: "kambing",
      name: "Kambing Jawa Randu B",
      photoUrl: "/images/animal-kambing.webp",
      price: 3200000,
      weightKg: 32,
      ageMonths: 13,
      healthStatus: "Sehat & cukup umur",
      availabilityStatus: "proses",
      capacity: 1,
      year: 2027,
      createdAt: now,
      updatedAt: now,
    },
    {
      id: "ani-5",
      code: "QBR-2027-0005",
      species: "domba",
      name: "Domba Garut Unggulan",
      photoUrl: "/images/animal-domba.webp",
      price: 3600000,
      weightKg: 36,
      ageMonths: 14,
      healthStatus: "Sehat & cukup umur",
      availabilityStatus: "tersedia",
      capacity: 1,
      year: 2027,
      createdAt: now,
      updatedAt: now,
    },
    {
      id: "ani-6",
      code: "QBR-2027-0006",
      species: "sapi",
      name: "Sapi PO Kebumen",
      photoUrl: "/images/animal-sapi.webp",
      price: 26600000,
      weightKg: 395,
      ageMonths: 27,
      healthStatus: "Sehat, surat layak dinas peternakan",
      availabilityStatus: "tersedia",
      capacity: 7,
      year: 2027,
      createdAt: now,
      updatedAt: now,
    },
  ];

  const registrations: QurbanRegistration[] = [
    {
      id: "reg-1",
      registrationCode: "REG-2027-001",
      participantId: "usr-peserta-1",
      animalId: "ani-1",
      participantName: "Budi Santoso",
      behalfOf: "Budi Santoso bin H. Suherman",
      slotNumber: 1,
      amount: 4000000,
      status: "terdaftar",
      meatPreference: "Paha",
      requestNotes: "Tolong pisahkan bagian paha dan sedikit hati",
      deliveryOption: "diantar",
      deliveryAddress: "Jl. Wijaya IX No. 12, RT 02/RW 01 (pagar kayu cokelat)",
      phone: "081234567890",
      deliveryStatus: "SIAP_DIANTAR",
      deliveredAt: null,
      deliveredBy: "",
      createdAt: "2027-05-14T09:10:00.000Z",
      updatedAt: "2027-05-14T09:15:00.000Z",
    },
    {
      id: "reg-2",
      registrationCode: "REG-2027-002",
      participantId: "usr-peserta-1",
      animalId: "ani-1",
      participantName: "Budi Santoso",
      behalfOf: "Ratna Dewi binti Suryadi",
      slotNumber: 2,
      amount: 4000000,
      status: "terdaftar",
      meatPreference: "Iga & Sandung Lamur",
      requestNotes: "Untuk dimasak sop, tidak perlu jeroan",
      deliveryOption: "diantar",
      deliveryAddress: "Jl. Melawai Raya No. 45, Blok B",
      phone: "081344556677",
      deliveryStatus: "BELUM_DIBUNGKUS",
      deliveredAt: null,
      deliveredBy: "",
      createdAt: "2027-05-14T10:20:00.000Z",
      updatedAt: "2027-05-14T10:25:00.000Z",
    },
    {
      id: "reg-3",
      registrationCode: "REG-2027-003",
      participantId: "usr-peserta-1",
      animalId: "ani-1",
      participantName: "Budi Santoso",
      behalfOf: "Hendra Wijaya bin Iskandar",
      slotNumber: 3,
      amount: 4000000,
      status: "terdaftar",
      meatPreference: "Campur",
      requestNotes: "Ambil langsung di halaman masjid setelah Ashar",
      deliveryOption: "ambil_di_masjid",
      deliveryAddress: "Ambil di Masjid Al-Amanah",
      phone: "081566778899",
      deliveryStatus: "BELUM_DIBUNGKUS",
      deliveredAt: null,
      deliveredBy: "",
      createdAt: "2027-05-15T11:00:00.000Z",
      updatedAt: "2027-05-15T11:05:00.000Z",
    },
    {
      id: "reg-4",
      registrationCode: "REG-2027-004",
      participantId: "usr-peserta-1",
      animalId: "ani-1",
      participantName: "Budi Santoso",
      behalfOf: "Nurul Huda binti Mansyur",
      slotNumber: 4,
      amount: 4000000,
      status: "menunggu_pembayaran",
      meatPreference: "Daging Saja (Tanpa Jeroan)",
      requestNotes: "",
      deliveryOption: "diantar",
      deliveryAddress: "Jl. Dharmawangsa VI No. 3",
      phone: "081788990011",
      deliveryStatus: "BELUM_DIBUNGKUS",
      deliveredAt: null,
      deliveredBy: "",
      createdAt: "2027-05-16T08:30:00.000Z",
      updatedAt: "2027-05-16T08:30:00.000Z",
    },
    {
      id: "reg-5",
      registrationCode: "REG-2027-005",
      participantId: "usr-peserta-1",
      animalId: "ani-4",
      participantName: "Budi Santoso",
      behalfOf: "Keluarga Alm. H. Suherman",
      slotNumber: 1,
      amount: 3200000,
      status: "terdaftar",
      meatPreference: "Paha",
      requestNotes: "Paha belakang utuh + kepala ikut dibagikan ke warga",
      deliveryOption: "diantar",
      deliveryAddress: "Jl. Wijaya IX No. 12, RT 02/RW 01",
      phone: "081234567890",
      deliveryStatus: "SUDAH_DIANTAR",
      deliveredAt: "2027-05-18T11:20:00.000Z",
      deliveredBy: "Ridwan Hakim",
      createdAt: "2027-05-13T14:00:00.000Z",
      updatedAt: "2027-05-18T11:20:00.000Z",
    },
  ];

  const ani2Requests = [
    { name: "H. Darmawan Putra", pref: "Paha" as const, note: "Paha depan", addr: "Jl. Gandaria I No. 17", phone: "081211112222", status: "SUDAH_DIANTAR" as const },
    { name: "Hj. Kartini", pref: "Daging Saja (Tanpa Jeroan)" as const, note: "Tanpa lemak berlebih", addr: "Jl. Gandaria II No. 4", phone: "081211113333", status: "SUDAH_DIANTAR" as const },
    { name: "Faisal Rahman", pref: "Iga & Sandung Lamur" as const, note: "Minta iga agak banyak", addr: "Jl. Barito I No. 8", phone: "081211114444", status: "SIAP_DIANTAR" as const },
    { name: "Dian Pratiwi", pref: "Campur" as const, note: "Boleh campur tulang", addr: "Jl. Barito III No. 12", phone: "081211115555", status: "SIAP_DIANTAR" as const },
    { name: "Arif Budiman", pref: "Paha" as const, note: "Diantar ke rumah sebelum Dzuhur", addr: "Jl. Kyai Maja No. 20", phone: "081211116666", status: "SIAP_DIANTAR" as const },
    { name: "Lestari Ningrum", pref: "Campur" as const, note: "Ambil di sekretariat", addr: "Ambil di Masjid Al-Amanah", phone: "081211117777", status: "BELUM_DIBUNGKUS" as const },
    { name: "Rizky Pratama", pref: "Daging Saja (Tanpa Jeroan)" as const, note: "Jeroan disedekahkan", addr: "Jl. Taman Puring No. 5", phone: "081211118888", status: "SUDAH_DIANTAR" as const },
  ];

  ani2Requests.forEach((item, idx) => {
    registrations.push({
      id: `reg-ani2-${idx + 1}`,
      registrationCode: `REG-2027-0${10 + idx}`,
      participantId: "usr-peserta-1",
      animalId: "ani-2",
      participantName: item.name,
      behalfOf: item.name,
      slotNumber: idx + 1,
      amount: 3500000,
      status: "terdaftar",
      meatPreference: item.pref,
      requestNotes: item.note,
      deliveryOption: item.addr.startsWith("Ambil") ? "ambil_di_masjid" : "diantar",
      deliveryAddress: item.addr,
      phone: item.phone,
      deliveryStatus: item.status,
      deliveredAt: item.status === "SUDAH_DIANTAR" ? "2027-05-18T11:30:00.000Z" : null,
      deliveredBy: item.status === "SUDAH_DIANTAR" ? "Ridwan Hakim" : "",
      createdAt: "2027-05-10T09:00:00.000Z",
      updatedAt: "2027-05-18T11:30:00.000Z",
    });
  });

  registrations.push(
    {
      id: "reg-ani6-1",
      registrationCode: "REG-2027-020",
      participantId: "usr-peserta-1",
      animalId: "ani-6",
      participantName: "Budi Santoso",
      behalfOf: "Keluarga Wijaya",
      slotNumber: 1,
      amount: 3800000,
      status: "terdaftar",
      meatPreference: "Campur",
      requestNotes: "",
      deliveryOption: "diantar",
      deliveryAddress: "Jl. Panglima Polim IV No. 9",
      phone: "081566778899",
      deliveryStatus: "BELUM_DIBUNGKUS",
      deliveredAt: null,
      deliveredBy: "",
      createdAt: "2027-05-16T10:00:00.000Z",
      updatedAt: "2027-05-16T10:05:00.000Z",
    },
    {
      id: "reg-ani6-2",
      registrationCode: "REG-2027-021",
      participantId: "usr-peserta-1",
      animalId: "ani-6",
      participantName: "Budi Santoso",
      behalfOf: "Nurul Huda",
      slotNumber: 2,
      amount: 3800000,
      status: "terdaftar",
      meatPreference: "Paha",
      requestNotes: "Sedikit iga kalau tersedia",
      deliveryOption: "diantar",
      deliveryAddress: "Jl. Dharmawangsa VI No. 3",
      phone: "081788990011",
      deliveryStatus: "BELUM_DIBUNGKUS",
      deliveredAt: null,
      deliveredBy: "",
      createdAt: "2027-05-16T11:20:00.000Z",
      updatedAt: "2027-05-16T11:25:00.000Z",
    }
  );

  const payments: Payment[] = registrations.map((r, i) => {
    const isPaid = r.status === "terdaftar";
    return {
      id: `pay-${i + 1}`,
      orderId: `ORD-QBR-${r.registrationCode}`,
      registrationId: r.id,
      participantId: r.participantId,
      amount: r.amount,
      method: "qris",
      status: isPaid ? "PAID" : "PENDING",
      snapToken: `SIM-SNAP-${r.registrationCode}`,
      snapRedirectUrl: `/dashboard/pembayaran/ORD-QBR-${r.registrationCode}`,
      midtransTransactionId: isPaid ? `MID-${10000 + i}` : undefined,
      paidAt: isPaid ? r.createdAt : undefined,
      createdAt: r.createdAt,
      updatedAt: r.updatedAt,
    };
  });

  const animalParticipants = registrations.map((r) => ({
    id: `slot-${r.id}`,
    animalId: r.animalId,
    registrationId: r.id,
    participantId: r.participantId,
    slotNumber: r.slotNumber,
    behalfOf: r.behalfOf,
    paymentStatus: (r.status === "terdaftar" ? "PAID" : "PENDING") as PaymentStatus,
    createdAt: r.createdAt,
  }));

  const slaughterRecords: SlaughterRecord[] = [
    {
      id: "slg-1",
      animalId: "ani-1",
      stage: 1,
      stageLabel: SLAUGHTER_STAGES[0].label,
      slaughterDate: "2027-05-18T07:30:00.000Z",
      location: "Halaman Masjid Al-Amanah, Blok A",
      officerName: "H. Ahmad Fauzi",
      notes: "Hewan sudah di kandang transit dan terjadwal pukul 07.30 WIB.",
      updatedAt: "2027-05-17T16:00:00.000Z",
    },
    {
      id: "slg-2",
      animalId: "ani-2",
      stage: 3,
      stageLabel: SLAUGHTER_STAGES[2].label,
      slaughterDate: "2027-05-18T08:15:00.000Z",
      location: "Halaman Masjid Al-Amanah, Blok A",
      officerName: "Ridwan Hakim",
      notes: "Pemotongan selesai. Paket shohibul qurban sedang diantar dengan mobil bak.",
      updatedAt: "2027-05-18T11:00:00.000Z",
    },
    {
      id: "slg-3",
      animalId: "ani-3",
      stage: 1,
      stageLabel: SLAUGHTER_STAGES[0].label,
      slaughterDate: null,
      location: "Halaman Masjid Al-Amanah",
      officerName: "H. Ahmad Fauzi",
      notes: "Menunggu pendaftaran peserta.",
      updatedAt: now,
    },
    {
      id: "slg-4",
      animalId: "ani-4",
      stage: 4,
      stageLabel: SLAUGHTER_STAGES[3].label,
      slaughterDate: "2027-05-18T09:00:00.000Z",
      location: "Halaman Masjid Al-Amanah",
      officerName: "Ridwan Hakim",
      notes: "Hak shohibul qurban sudah diterima dan sisa daging telah dibagikan ke warga.",
      updatedAt: "2027-05-18T12:10:00.000Z",
    },
    {
      id: "slg-5",
      animalId: "ani-5",
      stage: 1,
      stageLabel: SLAUGHTER_STAGES[0].label,
      slaughterDate: null,
      location: "Halaman Masjid Al-Amanah",
      officerName: "H. Ahmad Fauzi",
      notes: "Siap dipilih peserta.",
      updatedAt: now,
    },
    {
      id: "slg-6",
      animalId: "ani-6",
      stage: 1,
      stageLabel: SLAUGHTER_STAGES[0].label,
      slaughterDate: null,
      location: "Halaman Masjid Al-Amanah",
      officerName: "H. Ahmad Fauzi",
      notes: "Pembukaan slot patungan tahap kedua.",
      updatedAt: now,
    },
  ];

  const regions: Region[] = [
    { id: "regn-1", rw: "RW 01", rt: "RT 01", coordinatorName: "Pak Slamet", notes: "Gang Mawar & sekitar mushola", targetPackages: 35, packagesDistributed: 35, updatedAt: "2027-05-18T13:00:00.000Z", updatedBy: "Ridwan Hakim", isActive: true },
    { id: "regn-2", rw: "RW 01", rt: "RT 02", coordinatorName: "Bu Halimah", notes: "Sekitar Masjid Al-Amanah", targetPackages: 40, packagesDistributed: 32, updatedAt: "2027-05-18T13:15:00.000Z", updatedBy: "Ridwan Hakim", isActive: true },
    { id: "regn-3", rw: "RW 01", rt: "RT 03", coordinatorName: "Pak Supardi", notes: "Blok Barat", targetPackages: 30, packagesDistributed: 18, updatedAt: "2027-05-18T13:20:00.000Z", updatedBy: "Ridwan Hakim", isActive: true },
    { id: "regn-4", rw: "RW 02", rt: "RT 01", coordinatorName: "Pak Yanto", notes: "Gg. Kenanga", targetPackages: 28, packagesDistributed: 28, updatedAt: "2027-05-18T13:30:00.000Z", updatedBy: "Ridwan Hakim", isActive: true },
    { id: "regn-5", rw: "RW 02", rt: "RT 02", coordinatorName: "Bu Ningsih", notes: "Dekat Posyandu", targetPackages: 25, packagesDistributed: 10, updatedAt: "2027-05-18T13:35:00.000Z", updatedBy: "Ridwan Hakim", isActive: true },
    { id: "regn-6", rw: "RW 02", rt: "RT 03", coordinatorName: "Pak Rahmat", notes: "Ujung Selatan", targetPackages: 22, packagesDistributed: 0, updatedAt: now, updatedBy: "", isActive: true },
  ];

  const announcements: Announcement[] = [
    {
      id: "ann-1",
      title: "Pengantaran pesanan Sapi 2 (QBR-2027-0002) sedang berlangsung",
      body: "Tim mobil bak sedang mengantarkan paket sesuai request bagian daging ke alamat masing-masing shohibul qurban di area Gandaria, Barito, dan Wijaya.",
      category: "Distribusi",
      authorName: "Ridwan Hakim",
      isPinned: true,
      createdAt: "2027-05-18T11:05:00.000Z",
    },
    {
      id: "ann-2",
      title: "Pembagian daging warga RW 01 & RW 02 dimulai pukul 13.00 WIB",
      body: "Setelah hak shohibul qurban selesai diantar, panitia akan membagikan paket daging secara langsung door-to-door ke rumah warga di RW 01 dan RW 02.",
      category: "Pelaksanaan",
      authorName: "H. Ahmad Fauzi",
      isPinned: false,
      createdAt: "2027-05-18T10:30:00.000Z",
    },
    {
      id: "ann-3",
      title: "Jadwal penyembelihan Idul Adha 1448 H / 2027 M",
      body: "Penyembelihan hewan qurban dimulai pukul 07.30 WIB di halaman Masjid Al-Amanah. Peserta dapat memantau kode hewannya di halaman Lacak Hewan.",
      category: "Jadwal",
      authorName: "H. Ahmad Fauzi",
      isPinned: false,
      createdAt: "2027-05-16T09:00:00.000Z",
    },
  ];

  return {
    settings: {
      organizationName: "Yayasan Al-Amanah",
      organizationSubtitle: "Panitia Pelaksana Qurban Masjid Al-Amanah Kebayoran",
      year: 2027,
      location: "Jl. Masjid Raya No. 14, Kebayoran Baru, Jakarta Selatan",
      contactPhone: "+62 812-8810-4400",
      contactEmail: "sekretariat@alamanah.or.id",
      cowDefaultCapacity: 7,
      sheepGoatDefaultCapacity: 1,
      paymentMode: "simulator",
    },
    profiles,
    animals,
    registrations,
    animalParticipants,
    payments,
    slaughterRecords,
    regions,
    announcements,
    auditLogs: [
      {
        id: "aud-1",
        actorId: "usr-panitia-1",
        actorName: "Ridwan Hakim",
        actorRole: "panitia",
        action: "DELIVER_ORDER",
        entityType: "registration",
        entityId: "REG-2027-005",
        summary: "Mengantar hak qurban Kambing Jawa Randu B a.n. Keluarga Alm. H. Suherman",
        createdAt: "2027-05-18T11:20:00.000Z",
      },
      {
        id: "aud-2",
        actorId: "usr-admin-1",
        actorName: "H. Ahmad Fauzi",
        actorRole: "admin",
        action: "POST_ANNOUNCEMENT",
        entityType: "announcement",
        entityId: "ann-2",
        summary: "Menerbitkan pengumuman pembagian daging warga RW 01 & RW 02",
        createdAt: "2027-05-18T10:30:00.000Z",
      },
    ],
    resetTokens: [],
  };
}

function ensureDatabaseFile(): DatabaseState {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(DB_PATH)) {
    const seed = createSeedDatabase();
    fs.writeFileSync(DB_PATH, JSON.stringify(seed, null, 2), "utf8");
    return seed;
  }
  const raw = fs.readFileSync(DB_PATH, "utf8");
  return JSON.parse(raw) as DatabaseState;
}

export function readDb(): DatabaseState {
  return ensureDatabaseFile();
}

export async function mutateDb<T>(fn: (db: DatabaseState) => T | Promise<T>): Promise<T> {
  const run = writeQueue.then(async () => {
    const db = ensureDatabaseFile();
    const result = await fn(db);
    const tmpPath = `${DB_PATH}.${crypto.randomBytes(4).toString("hex")}.tmp`;
    fs.writeFileSync(tmpPath, JSON.stringify(db, null, 2), "utf8");
    fs.renameSync(tmpPath, DB_PATH);
    return result;
  });
  writeQueue = run.catch(() => undefined);
  return run;
}

export function appendAudit(
  db: DatabaseState,
  actor: { id: string; fullName: string; roleId: RoleId },
  action: string,
  entityType: string,
  entityId: string,
  summary: string
): void {
  db.auditLogs.unshift({
    id: `aud-${crypto.randomBytes(5).toString("hex")}`,
    actorId: actor.id,
    actorName: actor.fullName,
    actorRole: actor.roleId,
    action,
    entityType,
    entityId,
    summary,
    createdAt: new Date().toISOString(),
  });
  if (db.auditLogs.length > 300) {
    db.auditLogs.length = 300;
  }
}

export function computeAnimalSlotSummary(db: DatabaseState, animal: Animal) {
  const activeSlots = db.animalParticipants.filter(
    (s) =>
      s.animalId === animal.id &&
      s.paymentStatus !== "EXPIRED" &&
      s.paymentStatus !== "CANCELLED" &&
      s.paymentStatus !== "FAILED"
  );
  const occupiedNumbers = activeSlots.map((s) => s.slotNumber).sort((a, b) => a - b);
  const availableSlots = Math.max(0, animal.capacity - occupiedNumbers.length);
  const pricePerSlot = Math.round(animal.price / animal.capacity);
  const slaughter = db.slaughterRecords.find((r) => r.animalId === animal.id) || null;
  return {
    ...animal,
    pricePerSlot,
    occupiedCount: occupiedNumbers.length,
    availableSlots,
    occupiedSlotNumbers: occupiedNumbers,
    slots: Array.from({ length: animal.capacity }, (_, idx) => {
      const slotNo = idx + 1;
      const found = activeSlots.find((s) => s.slotNumber === slotNo);
      return {
        slotNumber: slotNo,
        isOccupied: Boolean(found),
        behalfOf: found ? found.behalfOf : null,
        paymentStatus: found ? found.paymentStatus : null,
      };
    }),
    slaughter,
  };
}

export function syncAnimalAvailability(db: DatabaseState, animalId: string): void {
  const animal = db.animals.find((a) => a.id === animalId);
  if (!animal) return;
  const activeCount = db.animalParticipants.filter(
    (s) =>
      s.animalId === animal.id &&
      s.paymentStatus !== "EXPIRED" &&
      s.paymentStatus !== "CANCELLED" &&
      s.paymentStatus !== "FAILED"
  ).length;
  const slaughter = db.slaughterRecords.find((s) => s.animalId === animal.id);
  let nextStatus: AnimalAvailability = animal.availabilityStatus;
  if (slaughter && slaughter.stage >= 4) {
    nextStatus = "selesai";
  } else if (slaughter && slaughter.stage >= 2) {
    nextStatus = "proses";
  } else if (activeCount >= animal.capacity) {
    nextStatus = "penuh";
  } else {
    nextStatus = "tersedia";
  }
  animal.availabilityStatus = nextStatus;
  animal.updatedAt = new Date().toISOString();
}

export function buildPublicTransparencyReport(db: DatabaseState) {
  const totalAnimals = db.animals.length;
  const paidRegistrations = db.registrations.filter((r) => r.status === "terdaftar");
  const slaughteredAnimals = db.slaughterRecords.filter((s) => s.stage >= 2).length;
  const deliveredOrders = paidRegistrations.filter((r) => r.deliveryStatus === "SUDAH_DIANTAR").length;

  const regionRecap = db.regions
    .filter((r) => r.isActive)
    .map((region) => ({
      regionId: region.id,
      rw: region.rw,
      rt: region.rt,
      label: `${region.rw} / ${region.rt}`,
      coordinatorName: region.coordinatorName,
      totalPackages: region.targetPackages,
      deliveredPackages: region.packagesDistributed,
      notes: region.notes,
      updatedAt: region.updatedAt,
    }));

  const plannedDistributionPackages = regionRecap.reduce((s, r) => s + r.totalPackages, 0);
  const deliveredPackagesTotal = regionRecap.reduce((s, r) => s + r.deliveredPackages, 0);
  const distributionPercent =
    plannedDistributionPackages > 0
      ? Math.min(100, Math.round((deliveredPackagesTotal / plannedDistributionPackages) * 100))
      : 0;

  return {
    organization: {
      name: db.settings.organizationName,
      subtitle: db.settings.organizationSubtitle,
      year: db.settings.year,
      location: db.settings.location,
      contactPhone: db.settings.contactPhone,
      contactEmail: db.settings.contactEmail,
    },
    metrics: {
      totalAnimals,
      totalParticipants: paidRegistrations.length,
      slaughteredAnimals,
      deliveredOrders,
      plannedDistributionPackages,
      deliveredPackagesTotal,
      distributionPercent,
    },
    regionRecap,
    announcements: db.announcements
      .slice()
      .sort((a, b) => Number(b.isPinned) - Number(a.isPinned) || b.createdAt.localeCompare(a.createdAt)),
    animalProgress: db.animals.map((a) => {
      const summary = computeAnimalSlotSummary(db, a);
      return {
        id: a.id,
        code: a.code,
        name: a.name,
        species: a.species,
        capacity: a.capacity,
        occupiedCount: summary.occupiedCount,
        availableSlots: summary.availableSlots,
        stage: summary.slaughter?.stage || 1,
        stageLabel: summary.slaughter?.stageLabel || SLAUGHTER_STAGES[0].label,
      };
    }),
  };
}

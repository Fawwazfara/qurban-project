import { createClient } from "@supabase/supabase-js";

const rawUrl = (process.env.NEXT_PUBLIC_SUPABASE_URL || "").trim();
const supabaseUrl = new URL(rawUrl).origin;
const serviceKey = (
  process.env.SUPABASE_SERVICE_ROLE_KEY ||
  process.env.SUPABASE_SECRET_KEY ||
  ""
).trim();

if (!supabaseUrl || !serviceKey) {
  console.error("Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY");
  process.exit(1);
}

const sb = createClient(supabaseUrl, serviceKey, {
  auth: { autoRefreshToken: false, persistSession: false },
});

const INITIAL_USERS = [
  {
    email: "admin@assajjad.com",
    legacyEmails: ["admin@alamanah.or.id"],
    password: "password123",
    fullName: "H. Ahmad Fauzi",
    phone: "081288104400",
    address: "Jl. Masjid Raya No. 14, Kebayoran Baru",
    roleId: "admin",
  },
  {
    email: "panitia@assajjad.com",
    legacyEmails: ["panitia@alamanah.or.id"],
    password: "password123",
    fullName: "Ridwan Hakim",
    phone: "081399201122",
    address: "Jl. Gandaria Tengah III No. 8",
    roleId: "panitia",
  },
  {
    email: "user@assajjad.com",
    legacyEmails: ["peserta@alamanah.or.id", "peserta@assajjad.com"],
    password: "password123",
    fullName: "Budi Santoso",
    phone: "081234567890",
    address: "Jl. Wijaya IX No. 12, RT 02/RW 01",
    roleId: "peserta",
  },
];

async function main() {
  const { data: listRes, error: listErr } = await sb.auth.admin.listUsers({ perPage: 200 });
  if (listErr) throw listErr;
  const existingUsers = listRes.users || [];

  const profileMap = {};

  for (const u of INITIAL_USERS) {
    let authUser = existingUsers.find((eu) => eu.email?.toLowerCase() === u.email.toLowerCase());
    if (!authUser && u.legacyEmails?.length) {
      authUser = existingUsers.find((eu) =>
        u.legacyEmails.some((old) => old.toLowerCase() === eu.email?.toLowerCase())
      );
      if (authUser) {
        const { data: updated, error: updateErr } = await sb.auth.admin.updateUserById(authUser.id, {
          email: u.email,
          password: u.password,
          email_confirm: true,
          user_metadata: { full_name: u.fullName, role_id: u.roleId },
        });
        if (updateErr) throw updateErr;
        authUser = updated.user;
        console.log("Migrated Auth user email to:", u.email);
      }
    }

    if (!authUser) {
      const { data: created, error: createErr } = await sb.auth.admin.createUser({
        email: u.email,
        password: u.password,
        email_confirm: true,
        user_metadata: { full_name: u.fullName, role_id: u.roleId },
      });
      if (createErr) throw createErr;
      authUser = created.user;
      console.log("Created Auth user:", u.email);
    } else {
      console.log("Auth user ready:", u.email);
    }

    const { data: existingProfileByAuth } = await sb
      .from("profiles")
      .select("id")
      .eq("auth_user_id", authUser.id)
      .maybeSingle();

    let prof;
    let profErr;
    if (existingProfileByAuth?.id) {
      ({ data: prof, error: profErr } = await sb
        .from("profiles")
        .update({
          email: u.email,
          full_name: u.fullName,
          phone: u.phone,
          address: u.address,
          role_id: u.roleId,
          is_active: true,
        })
        .eq("id", existingProfileByAuth.id)
        .select()
        .single());
    } else {
      ({ data: prof, error: profErr } = await sb
        .from("profiles")
        .upsert(
          {
            auth_user_id: authUser.id,
            email: u.email,
            full_name: u.fullName,
            phone: u.phone,
            address: u.address,
            role_id: u.roleId,
            is_active: true,
          },
          { onConflict: "email" }
        )
        .select()
        .single());
    }

    if (profErr) throw profErr;
    profileMap[u.roleId] = prof;
  }

  // Seed sample registrations & payments if none exist yet
  const { count } = await sb
    .from("qurban_registrations")
    .select("*", { count: "exact", head: true });

  if ((count || 0) === 0) {
    const { data: animals } = await sb.from("animals").select("*");
    const ani1 = animals?.find((a) => a.code === "QBR-2027-0001");
    const ani2 = animals?.find((a) => a.code === "QBR-2027-0002");
    const ani4 = animals?.find((a) => a.code === "QBR-2027-0004");
    const peserta = profileMap.peserta;

    const sampleOrders = [];
    if (ani1) {
      sampleOrders.push(
        { animal: ani1, slot: 1, behalfOf: "Budi Santoso bin H. Suherman", pref: "Paha", note: "Pisahkan bagian paha dan sedikit hati", addr: "Jl. Wijaya IX No. 12, RT 02/RW 01", opt: "diantar", phone: "081234567890", payStatus: "PAID", delStatus: "SIAP_DIANTAR" },
        { animal: ani1, slot: 2, behalfOf: "Ratna Dewi binti Suryadi", pref: "Iga & Sandung Lamur", note: "Untuk dimasak sop, tanpa jeroan", addr: "Jl. Melawai Raya No. 45, Blok B", opt: "diantar", phone: "081344556677", payStatus: "PAID", delStatus: "BELUM_DIBUNGKUS" },
        { animal: ani1, slot: 3, behalfOf: "Hendra Wijaya bin Iskandar", pref: "Campur", note: "Ambil di masjid setelah Ashar", addr: "Ambil di Sekretariat Masjid", opt: "ambil_di_masjid", phone: "081566778899", payStatus: "PAID", delStatus: "BELUM_DIBUNGKUS" },
        { animal: ani1, slot: 4, behalfOf: "Nurul Huda binti Mansyur", pref: "Daging Saja (Tanpa Jeroan)", note: "", addr: "Jl. Dharmawangsa VI No. 3", opt: "diantar", phone: "081788990011", payStatus: "PENDING", delStatus: "BELUM_DIBUNGKUS" }
      );
    }
    if (ani4) {
      sampleOrders.push({
        animal: ani4,
        slot: 1,
        behalfOf: "Keluarga Alm. H. Suherman",
        pref: "Paha",
        note: "Paha belakang utuh + kepala dibagikan ke warga",
        addr: "Jl. Wijaya IX No. 12, RT 02/RW 01",
        opt: "diantar",
        phone: "081234567890",
        payStatus: "PAID",
        delStatus: "SUDAH_DIANTAR",
      });
    }
    if (ani2) {
      const ani2Names = [
        { name: "H. Darmawan Putra", pref: "Paha", note: "Paha depan", addr: "Jl. Gandaria I No. 17", del: "SUDAH_DIANTAR" },
        { name: "Hj. Kartini", pref: "Daging Saja (Tanpa Jeroan)", note: "Tanpa lemak berlebih", addr: "Jl. Gandaria II No. 4", del: "SUDAH_DIANTAR" },
        { name: "Faisal Rahman", pref: "Iga & Sandung Lamur", note: "Minta iga agak banyak", addr: "Jl. Barito I No. 8", del: "SIAP_DIANTAR" },
        { name: "Dian Pratiwi", pref: "Campur", note: "Boleh campur tulang", addr: "Jl. Barito III No. 12", del: "SIAP_DIANTAR" },
        { name: "Arif Budiman", pref: "Paha", note: "Antar sebelum Dzuhur", addr: "Jl. Kyai Maja No. 20", del: "SIAP_DIANTAR" },
        { name: "Lestari Ningrum", pref: "Campur", note: "Ambil di masjid", addr: "Ambil di Sekretariat Masjid", del: "BELUM_DIBUNGKUS" },
        { name: "Rizky Pratama", pref: "Daging Saja (Tanpa Jeroan)", note: "Jeroan disedekahkan", addr: "Jl. Taman Puring No. 5", del: "SUDAH_DIANTAR" },
      ];
      ani2Names.forEach((item, idx) => {
        sampleOrders.push({
          animal: ani2,
          slot: idx + 1,
          behalfOf: item.name,
          pref: item.pref,
          note: item.note,
          addr: item.addr,
          opt: item.addr.startsWith("Ambil") ? "ambil_di_masjid" : "diantar",
          phone: `08121111${1000 + idx}`,
          payStatus: "PAID",
          delStatus: item.del,
        });
      });

      await sb
        .from("slaughter_records")
        .update({ stage: 3, stage_label: "Pengantaran pesanan", notes: "Pemotongan selesai. Paket sedang diantar mobil bak." })
        .eq("animal_id", ani2.id);
    }
    if (ani4) {
      await sb
        .from("slaughter_records")
        .update({ stage: 4, stage_label: "Selesai dibagikan", notes: "Hak shohibul qurban dan pembagian warga selesai." })
        .eq("animal_id", ani4.id);
    }

    for (let i = 0; i < sampleOrders.length; i++) {
      const o = sampleOrders[i];
      const regCode = `REG-2027-${String(i + 1).padStart(3, "0")}`;
      const amount = Math.round(Number(o.animal.price) / o.animal.capacity);
      const isPaid = o.payStatus === "PAID";

      const { data: reg, error: regErr } = await sb
        .from("qurban_registrations")
        .insert({
          registration_code: regCode,
          participant_id: peserta.id,
          animal_id: o.animal.id,
          participant_name: peserta.full_name,
          behalf_of: o.behalfOf,
          slot_number: o.slot,
          amount,
          status: isPaid ? "terdaftar" : "menunggu_pembayaran",
          meat_preference: o.pref,
          request_notes: o.note,
          delivery_option: o.opt,
          delivery_address: o.addr,
          phone: o.phone,
          delivery_status: o.delStatus,
          delivered_at: o.delStatus === "SUDAH_DIANTAR" ? new Date().toISOString() : null,
          delivered_by: o.delStatus === "SUDAH_DIANTAR" ? "Ridwan Hakim" : "",
        })
        .select()
        .single();

      if (regErr) throw regErr;

      const { error: slotErr } = await sb.from("animal_participants").insert({
        animal_id: o.animal.id,
        registration_id: reg.id,
        participant_id: peserta.id,
        slot_number: o.slot,
      });
      if (slotErr) throw slotErr;

      const { error: payErr } = await sb.from("payments").insert({
        order_id: `ORD-QBR-${regCode}`,
        registration_id: reg.id,
        participant_id: peserta.id,
        amount,
        method: "qris",
        status: o.payStatus,
        snap_token: `SIM-SNAP-${regCode}`,
        snap_redirect_url: `/dashboard/pembayaran/ORD-QBR-${regCode}`,
        midtrans_transaction_id: isPaid ? `MID-${10000 + i}` : null,
        paid_at: isPaid ? new Date().toISOString() : null,
      });
      if (payErr) throw payErr;
    }

    await sb.from("audit_logs").insert({
      actor_id: profileMap.admin.id,
      actor_name: profileMap.admin.full_name,
      actor_role: "admin",
      action: "SEED_INITIAL_DATA",
      entity_type: "system",
      entity_id: "supabase",
      summary: "Inisialisasi 3 akun dan pesanan awal di Supabase PostgreSQL",
    });

    console.log(`Seeded ${sampleOrders.length} sample orders & payments into Supabase!`);
  } else {
    console.log("Registrations already seeded, skipping sample orders.");
  }
}

main().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});


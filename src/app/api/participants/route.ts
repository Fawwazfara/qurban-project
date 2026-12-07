import { NextResponse } from "next/server";
import { z } from "zod";
import { dataBookQurbanSlot, getDbState } from "@/lib/data";
import { requireRole } from "@/lib/server-auth";
import { MEAT_PREFERENCES } from "@/lib/types";

const bookSchema = z.object({
  animalId: z.string().min(1),
  slotNumber: z.number().int().min(1).max(7).optional(),
  behalfOf: z.string().min(2, "Nama shohibul qurban wajib diisi").max(120),
  meatPreference: z.enum(MEAT_PREFERENCES as [string, ...string[]]).default("Campur"),
  requestNotes: z.string().max(240).optional().default(""),
  deliveryOption: z.enum(["diantar", "ambil_di_masjid"]).default("diantar"),
  deliveryAddress: z.string().max(240).optional().default(""),
  phone: z.string().max(24).optional().default(""),
});

export async function GET() {
  const auth = await requireRole(["admin", "panitia", "peserta"]);
  if (auth.errorResponse) return auth.errorResponse;

  const db = await getDbState();
  const isStaff = auth.user.roleId === "admin" || auth.user.roleId === "panitia";
  const list = isStaff
    ? db.registrations
    : db.registrations.filter((r) => r.participantId === auth.user.id);

  const enriched = list
    .map((reg) => {
      const animal = db.animals.find((a) => a.id === reg.animalId);
      const payment = db.payments.find((p) => p.registrationId === reg.id);
      const slaughter = db.slaughterRecords.find((s) => s.animalId === reg.animalId);
      return {
        ...reg,
        animal: animal
          ? {
              id: animal.id,
              code: animal.code,
              name: animal.name,
              species: animal.species,
              capacity: animal.capacity,
            }
          : null,
        payment: payment
          ? {
              id: payment.id,
              orderId: payment.orderId,
              status: payment.status,
              amount: payment.amount,
              paidAt: payment.paidAt,
            }
          : null,
        slaughter: slaughter
          ? {
              stage: slaughter.stage,
              stageLabel: slaughter.stageLabel,
              slaughterDate: slaughter.slaughterDate,
            }
          : null,
      };
    })
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));

  return NextResponse.json({ participants: enriched });
}

export async function POST(request: Request) {
  const auth = await requireRole(["peserta", "admin", "panitia"]);
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const body = await request.json();
    const parsed = bookSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Data pendaftaran tidak valid" },
        { status: 400 }
      );
    }

    const d = parsed.data;
    if (d.deliveryOption === "diantar" && d.deliveryAddress.trim().length < 5) {
      return NextResponse.json(
        { error: "Alamat pengantaran wajib diisi jika memilih opsi diantar ke rumah" },
        { status: 400 }
      );
    }

    const outcome = await dataBookQurbanSlot(auth.user, d);
    if (outcome.error || !outcome.registration) {
      return NextResponse.json({ error: outcome.error || "Gagal memesan slot" }, { status: outcome.status || 400 });
    }

    return NextResponse.json({ registration: outcome.registration }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Gagal memproses pendaftaran qurban" }, { status: 500 });
  }
}

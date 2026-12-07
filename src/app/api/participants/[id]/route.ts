import { NextResponse } from "next/server";
import { getDbState } from "@/lib/data";
import { requireRole } from "@/lib/server-auth";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireRole(["admin", "panitia", "peserta"]);
  if (auth.errorResponse) return auth.errorResponse;

  const { id } = await context.params;
  const db = await getDbState();
  const reg = db.registrations.find((r) => r.id === id || r.registrationCode === id);
  if (!reg) {
    return NextResponse.json({ error: "Pendaftaran tidak ditemukan" }, { status: 404 });
  }

  if (auth.user.roleId === "peserta" && reg.participantId !== auth.user.id) {
    return NextResponse.json({ error: "Akses ditolak" }, { status: 403 });
  }

  const animal = db.animals.find((a) => a.id === reg.animalId) || null;
  const payment = db.payments.find((p) => p.registrationId === reg.id) || null;
  const slaughter = db.slaughterRecords.find((s) => s.animalId === reg.animalId) || null;

  return NextResponse.json({ registration: reg, animal, payment, slaughter });
}

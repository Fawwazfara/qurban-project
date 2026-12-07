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
  const payment = db.payments.find((p) => p.id === id || p.orderId === id);
  if (!payment) {
    return NextResponse.json({ error: "Pembayaran tidak ditemukan" }, { status: 404 });
  }

  if (auth.user.roleId === "peserta" && payment.participantId !== auth.user.id) {
    return NextResponse.json({ error: "Akses ditolak" }, { status: 403 });
  }

  const registration = db.registrations.find((r) => r.id === payment.registrationId) || null;
  const animal = registration ? db.animals.find((a) => a.id === registration.animalId) || null : null;

  return NextResponse.json({ payment, registration, animal });
}

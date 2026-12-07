import crypto from "crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import { dataCreatePayment, getDbState } from "@/lib/data";
import { createMidtransSnapTransaction } from "@/lib/midtrans";
import { requireRole } from "@/lib/server-auth";

const createPaymentSchema = z.object({
  registrationId: z.string().min(1),
});

export async function POST(request: Request) {
  const auth = await requireRole(["admin", "panitia", "peserta"]);
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const body = await request.json();
    const parsed = createPaymentSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "registrationId wajib diisi" }, { status: 400 });
    }

    const db = await getDbState();
    const reg = db.registrations.find((r) => r.id === parsed.data.registrationId);
    if (!reg) {
      return NextResponse.json({ error: "Pendaftaran tidak ditemukan" }, { status: 404 });
    }
    if (auth.user.roleId === "peserta" && reg.participantId !== auth.user.id) {
      return NextResponse.json({ error: "Akses ditolak" }, { status: 403 });
    }

    const existing = db.payments.find(
      (p) => p.registrationId === reg.id && (p.status === "PENDING" || p.status === "PAID")
    );
    if (existing) {
      return NextResponse.json({ payment: existing });
    }

    const animal = db.animals.find((a) => a.id === reg.animalId);
    const orderId = `ORD-QBR-${reg.registrationCode}-${crypto.randomBytes(2).toString("hex").toUpperCase()}`;

    const origin = new URL(request.url).origin;
    const snap = await createMidtransSnapTransaction({
      orderId,
      grossAmount: reg.amount,
      customerName: auth.user.fullName,
      customerEmail: auth.user.email,
      customerPhone: auth.user.phone || "081200000000",
      itemName: `${animal?.code || "Qurban"} Slot ${reg.slotNumber}`,
      finishRedirectUrl: `${origin}/dashboard/pembayaran/${orderId}`,
    });

    const payment = await dataCreatePayment(auth.user, {
      orderId,
      registrationId: reg.id,
      participantId: reg.participantId,
      amount: reg.amount,
      snapToken: snap.token,
      snapRedirectUrl: snap.redirectUrl,
    });

    return NextResponse.json({ payment, mode: snap.mode }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Gagal membuat transaksi pembayaran" },
      { status: 500 }
    );
  }
}

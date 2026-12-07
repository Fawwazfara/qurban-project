import { NextResponse } from "next/server";
import { z } from "zod";
import { getDbState } from "@/lib/data";
import { computeMidtransSignature, isMidtransConfigured } from "@/lib/midtrans";
import { processVerifiedWebhook } from "@/lib/payment-processor";
import { requireRole } from "@/lib/server-auth";

const simSchema = z.object({
  orderId: z.string().min(1),
  outcome: z.enum(["settlement", "expire", "cancel", "deny"]),
});

export async function POST(request: Request) {
  if (isMidtransConfigured() && process.env.NODE_ENV === "production") {
    return NextResponse.json({ error: "Simulator dinonaktifkan pada mode produksi" }, { status: 403 });
  }

  const auth = await requireRole(["admin", "panitia", "peserta"]);
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const body = await request.json();
    const parsed = simSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Input simulasi tidak valid" }, { status: 400 });
    }

    const db = await getDbState();
    const payment = db.payments.find((p) => p.orderId === parsed.data.orderId);
    if (!payment) {
      return NextResponse.json({ error: "Order pembayaran tidak ditemukan" }, { status: 404 });
    }
    if (auth.user.roleId === "peserta" && payment.participantId !== auth.user.id) {
      return NextResponse.json({ error: "Akses ditolak" }, { status: 403 });
    }

    const statusCode = parsed.data.outcome === "settlement" ? "200" : "202";
    const grossAmount = String(payment.amount);
    const signatureKey = computeMidtransSignature(payment.orderId, statusCode, grossAmount);

    const res = await processVerifiedWebhook({
      order_id: payment.orderId,
      status_code: statusCode,
      gross_amount: grossAmount,
      signature_key: signatureKey,
      transaction_status: parsed.data.outcome,
      fraud_status: "accept",
      transaction_id: `SIM-TX-${Date.now()}`,
    });

    if (!res.ok) {
      return NextResponse.json({ error: res.error }, { status: res.status });
    }

    return NextResponse.json({ payment: res.payment, idempotent: res.idempotent });
  } catch {
    return NextResponse.json({ error: "Gagal menjalankan simulasi webhook" }, { status: 500 });
  }
}

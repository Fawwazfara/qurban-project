import { NextResponse } from "next/server";
import { z } from "zod";
import { dataApplyMidtransWebhook, getDbState } from "@/lib/data";
import {
  fetchMidtransTransactionStatus,
  isMidtransConfigured,
  mapMidtransStatus,
} from "@/lib/midtrans";
import { requireRole } from "@/lib/server-auth";

const syncSchema = z.object({
  orderId: z.string().min(1),
});

export async function POST(request: Request) {
  const auth = await requireRole(["admin", "panitia", "peserta"]);
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const body = await request.json();
    const parsed = syncSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "orderId wajib diisi" }, { status: 400 });
    }

    const db = await getDbState();
    const payment = db.payments.find((p) => p.orderId === parsed.data.orderId);
    if (!payment) {
      return NextResponse.json({ error: "Transaksi tidak ditemukan" }, { status: 404 });
    }
    if (auth.user.roleId === "peserta" && payment.participantId !== auth.user.id) {
      return NextResponse.json({ error: "Akses ditolak" }, { status: 403 });
    }

    if (payment.status === "PAID") {
      return NextResponse.json({ payment, synced: false, message: "Pembayaran sudah terverifikasi" });
    }

    if (!isMidtransConfigured()) {
      return NextResponse.json(
        { error: "Midtrans Server Key belum dikonfigurasi" },
        { status: 400 }
      );
    }

    const statusRes = await fetchMidtransTransactionStatus(payment.orderId);
    if (!statusRes.found || !statusRes.transaction_status) {
      return NextResponse.json({
        payment,
        synced: false,
        message: "Transaksi belum dibayar atau belum tercatat di Midtrans. Selesaikan QRIS terlebih dahulu.",
      });
    }

    const nextStatus = mapMidtransStatus(statusRes.transaction_status, statusRes.fraud_status);
    const updated = await dataApplyMidtransWebhook({
      orderId: payment.orderId,
      nextStatus,
      transactionId: statusRes.transaction_id,
      rawPayload: statusRes.raw,
    });

    if (!updated.ok) {
      return NextResponse.json({ error: updated.error }, { status: updated.status });
    }

    return NextResponse.json({
      payment: updated.payment,
      synced: true,
      midtransStatus: statusRes.transaction_status,
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Gagal memeriksa status Midtrans" },
      { status: 500 }
    );
  }
}


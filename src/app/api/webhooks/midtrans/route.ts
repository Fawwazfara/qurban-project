import { NextResponse } from "next/server";
import { z } from "zod";
import { processVerifiedWebhook } from "@/lib/payment-processor";

const webhookSchema = z.object({
  order_id: z.string().min(1),
  status_code: z.string().min(1),
  gross_amount: z.union([z.string(), z.number()]).transform((v) => String(v)),
  signature_key: z.string().min(1),
  transaction_status: z.string().min(1),
  fraud_status: z.string().optional(),
  transaction_id: z.string().optional(),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = webhookSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Payload webhook tidak valid" }, { status: 400 });
    }

    const res = await processVerifiedWebhook(parsed.data);
    if (!res.ok) {
      return NextResponse.json({ error: res.error }, { status: res.status });
    }

    return NextResponse.json({ ok: true, status: res.payment.status, idempotent: res.idempotent });
  } catch {
    return NextResponse.json({ error: "Gagal memproses webhook Midtrans" }, { status: 500 });
  }
}


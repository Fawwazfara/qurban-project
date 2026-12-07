import { dataApplyMidtransWebhook } from "./data";
import { mapMidtransStatus, verifyMidtransSignature } from "./midtrans";

export interface MidtransWebhookInput {
  order_id: string;
  status_code: string;
  gross_amount: string;
  signature_key: string;
  transaction_status: string;
  fraud_status?: string;
  transaction_id?: string;
}

export async function processVerifiedWebhook(payload: MidtransWebhookInput) {
  const validSignature = verifyMidtransSignature(
    payload.order_id,
    payload.status_code,
    payload.gross_amount,
    payload.signature_key
  );

  if (!validSignature) {
    return { ok: false as const, status: 401, error: "Signature Midtrans tidak valid" };
  }

  const nextPaymentStatus = mapMidtransStatus(payload.transaction_status, payload.fraud_status);

  return dataApplyMidtransWebhook({
    orderId: payload.order_id,
    nextStatus: nextPaymentStatus,
    transactionId: payload.transaction_id,
    rawPayload: payload,
  });
}

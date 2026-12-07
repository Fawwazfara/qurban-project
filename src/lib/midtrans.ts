import crypto from "crypto";
import type { PaymentStatus } from "./types";

export function isMidtransConfigured(): boolean {
  return Boolean(process.env.MIDTRANS_SERVER_KEY && process.env.MIDTRANS_SERVER_KEY.trim().length > 0);
}

export function getMidtransBaseUrl(): string {
  return process.env.MIDTRANS_IS_PRODUCTION === "true"
    ? "https://app.midtrans.com"
    : "https://app.sandbox.midtrans.com";
}

export function getMidtransApiBaseUrl(): string {
  return process.env.MIDTRANS_IS_PRODUCTION === "true"
    ? "https://api.midtrans.com"
    : "https://api.sandbox.midtrans.com";
}

export function computeMidtransSignature(
  orderId: string,
  statusCode: string,
  grossAmount: string,
  serverKey?: string
): string {
  const key = serverKey || process.env.MIDTRANS_SERVER_KEY || "sandbox-simulator-key";
  return crypto
    .createHash("sha512")
    .update(`${orderId}${statusCode}${grossAmount}${key}`)
    .digest("hex");
}

export function verifyMidtransSignature(
  orderId: string,
  statusCode: string,
  grossAmount: string,
  signatureKey: string
): boolean {
  if (!signatureKey) return false;
  const expected = computeMidtransSignature(orderId, statusCode, grossAmount);
  const a = Buffer.from(signatureKey);
  const b = Buffer.from(expected);
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

export function mapMidtransStatus(
  transactionStatus: string,
  fraudStatus?: string
): PaymentStatus {
  if (transactionStatus === "capture") {
    return fraudStatus === "accept" || !fraudStatus ? "PAID" : "PENDING";
  }
  if (transactionStatus === "settlement") return "PAID";
  if (transactionStatus === "pending") return "PENDING";
  if (transactionStatus === "expire") return "EXPIRED";
  if (transactionStatus === "cancel") return "CANCELLED";
  if (transactionStatus === "deny" || transactionStatus === "failure") return "FAILED";
  return "PENDING";
}

export async function createMidtransSnapTransaction(params: {
  orderId: string;
  grossAmount: number;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  itemName: string;
  finishRedirectUrl?: string;
}): Promise<{ token: string; redirectUrl: string; mode: "sandbox" | "simulator" }> {
  const serverKey = process.env.MIDTRANS_SERVER_KEY?.trim();
  if (!serverKey) {
    const simToken = `SIM-SNAP-${crypto.randomBytes(6).toString("hex").toUpperCase()}`;
    return {
      token: simToken,
      redirectUrl: `/dashboard/pembayaran/${params.orderId}`,
      mode: "simulator",
    };
  }

  const authHeader = Buffer.from(`${serverKey}:`).toString("base64");
  const endpoint = `${getMidtransBaseUrl()}/snap/v1/transactions`;
  const res = await fetch(endpoint, {
    method: "POST",
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
      Authorization: `Basic ${authHeader}`,
    },
    body: JSON.stringify({
      transaction_details: {
        order_id: params.orderId,
        gross_amount: Math.round(params.grossAmount),
      },
      enabled_payments: ["qris", "gopay", "shopeepay"],
      item_details: [
        {
          id: params.orderId,
          price: Math.round(params.grossAmount),
          quantity: 1,
          name: params.itemName.slice(0, 50),
        },
      ],
      customer_details: {
        first_name: params.customerName,
        email: params.customerEmail,
        phone: params.customerPhone,
      },
      ...(params.finishRedirectUrl
        ? { callbacks: { finish: params.finishRedirectUrl } }
        : {}),
    }),
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Midtrans Snap error (${res.status}): ${text}`);
  }

  const data = (await res.json()) as { token: string; redirect_url: string };
  return {
    token: data.token,
    redirectUrl: data.redirect_url,
    mode: "sandbox",
  };
}

export async function fetchMidtransTransactionStatus(orderId: string): Promise<{
  found: boolean;
  transaction_status?: string;
  fraud_status?: string;
  transaction_id?: string;
  status_code?: string;
  raw?: Record<string, unknown>;
}> {
  const serverKey = process.env.MIDTRANS_SERVER_KEY?.trim();
  if (!serverKey) {
    return { found: false };
  }

  const authHeader = Buffer.from(`${serverKey}:`).toString("base64");
  const endpoint = `${getMidtransApiBaseUrl()}/v2/${encodeURIComponent(orderId)}/status`;
  const res = await fetch(endpoint, {
    method: "GET",
    headers: {
      Accept: "application/json",
      Authorization: `Basic ${authHeader}`,
    },
  });

  if (res.status === 404) {
    return { found: false };
  }

  const data = (await res.json()) as Record<string, unknown>;
  if (!res.ok || data.status_code === "404") {
    return { found: false, raw: data };
  }

  return {
    found: true,
    transaction_status: String(data.transaction_status || "pending"),
    fraud_status: data.fraud_status ? String(data.fraud_status) : undefined,
    transaction_id: data.transaction_id ? String(data.transaction_id) : undefined,
    status_code: data.status_code ? String(data.status_code) : undefined,
    raw: data,
  };
}

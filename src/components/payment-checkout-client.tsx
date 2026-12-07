"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Script from "next/script";
import { CheckCircle2, ExternalLink, QrCode, RefreshCw } from "lucide-react";
import { Button, Card, StatusPill, TrackingBadge } from "./ui/primitives";
import { formatDateTime, formatRupiah } from "@/lib/utils";

declare global {
  interface Window {
    snap?: {
      pay: (
        snapToken: string,
        callbacks?: {
          onSuccess?: (result: unknown) => void;
          onPending?: (result: unknown) => void;
          onError?: (result: unknown) => void;
          onClose?: () => void;
        }
      ) => void;
    };
  }
}

interface PaymentCheckoutProps {
  payment: {
    id: string;
    orderId: string;
    amount: number;
    status: string;
    snapToken: string;
    snapRedirectUrl?: string;
    paidAt?: string;
    createdAt: string;
  };
  registration: {
    registrationCode: string;
    behalfOf: string;
    slotNumber: number;
  } | null;
  animal: {
    code: string;
    name: string;
    capacity: number;
  } | null;
  midtransClientKey?: string;
  isProduction?: boolean;
}

export function PaymentCheckoutClient({
  payment: initialPayment,
  registration,
  animal,
  midtransClientKey = "",
  isProduction = false,
}: PaymentCheckoutProps) {
  const router = useRouter();
  const [payment, setPayment] = useState(initialPayment);
  const [loading, setLoading] = useState(false);
  const [snapReady, setSnapReady] = useState(false);
  const [infoMsg, setInfoMsg] = useState("");
  const [error, setError] = useState("");

  const isSimulatorToken = payment.snapToken.startsWith("SIM-SNAP-");
  const hasRealSnap = Boolean(midtransClientKey && !isSimulatorToken);
  const snapScriptUrl = isProduction
    ? "https://app.midtrans.com/snap/snap.js"
    : "https://app.sandbox.midtrans.com/snap/snap.js";

  async function syncFromMidtrans() {
    setError("");
    setInfoMsg("");
    setLoading(true);
    try {
      const res = await fetch("/api/payments/sync", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderId: payment.orderId }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Gagal memeriksa status ke Midtrans");
      } else {
        setPayment(data.payment);
        if (data.message) setInfoMsg(data.message);
        router.refresh();
      }
    } catch {
      setError("Koneksi bermasalah saat cek status");
    } finally {
      setLoading(false);
    }
  }

  function openMidtransSnap() {
    setError("");
    setInfoMsg("");
    if (window.snap) {
      window.snap.pay(payment.snapToken, {
        onSuccess: () => {
          void syncFromMidtrans();
        },
        onPending: () => {
          setInfoMsg("Menunggu penyelesaian QRIS. Klik Cek status setelah membayar di simulator.");
        },
        onError: () => {
          setError("Terjadi kendala pada jendela pembayaran Midtrans");
        },
        onClose: () => {
          void syncFromMidtrans();
        },
      });
      return;
    }

    if (payment.snapRedirectUrl && payment.snapRedirectUrl.startsWith("http")) {
      window.open(payment.snapRedirectUrl, "_blank", "noopener,noreferrer");
    } else {
      setError("Skrip Midtrans Snap belum siap, coba muat ulang halaman");
    }
  }

  async function simulateOutcome(outcome: "settlement" | "expire" | "cancel") {
    setError("");
    setInfoMsg("");
    setLoading(true);
    try {
      const res = await fetch("/api/payments/simulate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderId: payment.orderId, outcome }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Gagal memproses notifikasi");
      } else {
        setPayment(data.payment);
        router.refresh();
      }
    } catch {
      setError("Koneksi bermasalah");
    } finally {
      setLoading(false);
    }
  }

  const isPaid = payment.status === "PAID";
  const isPending = payment.status === "PENDING";

  return (
    <div className="mx-auto max-w-[680px] space-y-6">
      {hasRealSnap && (
        <Script
          src={snapScriptUrl}
          data-client-key={midtransClientKey}
          strategy="afterInteractive"
          onLoad={() => setSnapReady(true)}
        />
      )}

      <Card className="p-6 md:p-8 space-y-6">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-hairline pb-5">
          <div>
            <p className="font-mono text-[12px] text-ink-muted">{payment.orderId}</p>
            <h2 className="mt-1 font-serif text-[26px] font-normal text-ink">
              {isPaid ? "Pembayaran terverifikasi" : "Pembayaran QRIS Midtrans Snap"}
            </h2>
          </div>
          <StatusPill
            label={payment.status}
            tone={
              payment.status === "PAID"
                ? "positive"
                : payment.status === "PENDING"
                ? "warning"
                : "negative"
            }
          />
        </div>

        {/* Summary */}
        <div className="grid gap-4 sm:grid-cols-2 rounded-card border border-hairline bg-raised/50 p-4 tabular-nums">
          <div>
            <p className="text-[12px] text-ink-muted">Hewan & slot</p>
            <div className="mt-1 flex items-center gap-2">
              {animal && <TrackingBadge code={animal.code} tone="accent" />}
              <span className="text-[13px] font-medium text-ink">
                {animal?.name} ({registration?.slotNumber}/{animal?.capacity})
              </span>
            </div>
          </div>
          <div>
            <p className="text-[12px] text-ink-muted">Atas nama shohibul qurban</p>
            <p className="mt-1 text-[13px] font-medium text-ink">{registration?.behalfOf}</p>
          </div>
          <div>
            <p className="text-[12px] text-ink-muted">Total tagihan</p>
            <p className="mt-1 font-mono text-[18px] font-medium text-ink">
              {formatRupiah(payment.amount)}
            </p>
          </div>
          <div>
            <p className="text-[12px] text-ink-muted">Waktu transaksi</p>
            <p className="mt-1 text-[13px] text-ink-secondary">
              {formatDateTime(payment.paidAt || payment.createdAt)}
            </p>
          </div>
        </div>

        {isPending && hasRealSnap && (
          <div className="rounded-card border border-hairline bg-raised/40 p-6 space-y-5">
            <div className="flex items-start gap-4">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-control border border-hairline bg-card">
                <QrCode className="h-6 w-6 text-terracotta" strokeWidth={1.5} />
              </div>
              <div className="space-y-1">
                <p className="text-[15px] font-medium text-ink">
                  {isProduction ? "Pembayaran QRIS Midtrans" : "Midtrans Sandbox QRIS siap digunakan"}
                </p>
                <p className="text-[13px] text-ink-secondary leading-[1.55]">
                  Klik tombol di bawah untuk memunculkan kode QRIS dari Midtrans. Setelah memindai atau menyelesaikan pembayaran di Simulator Midtrans, tekan tombol <strong>Cek status pembayaran</strong>.
                </p>
              </div>
            </div>

            {error && (
              <div className="rounded-control border border-status-negative/25 bg-status-negativeBg px-3 py-2 text-[13px] text-status-negative">
                {error}
              </div>
            )}
            {infoMsg && (
              <div className="rounded-control border border-hairline-strong bg-card px-3 py-2 text-[13px] text-ink-secondary">
                {infoMsg}
              </div>
            )}

            <div className="flex flex-wrap items-center gap-3">
              <Button
                type="button"
                variant="accent"
                size="lg"
                onClick={openMidtransSnap}
                disabled={loading}
              >
                <QrCode className="h-4 w-4" strokeWidth={1.5} />
                {snapReady ? "Bayar QRIS (Buka Midtrans Snap)" : "Buka Midtrans Snap"}
              </Button>

              <Button
                type="button"
                variant="secondary"
                size="lg"
                onClick={syncFromMidtrans}
                disabled={loading}
              >
                <RefreshCw className="h-4 w-4" strokeWidth={1.5} />
                {loading ? "Memeriksa" : "Cek status pembayaran"}
              </Button>

              {payment.snapRedirectUrl && payment.snapRedirectUrl.startsWith("http") && (
                <a
                  href={payment.snapRedirectUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-9 items-center gap-1.5 text-[13px] text-ink-secondary hover:text-ink"
                >
                  Buka halaman Midtrans
                  <ExternalLink className="h-3.5 w-3.5" strokeWidth={1.5} />
                </a>
              )}
            </div>

            {!isProduction && (
              <p className="text-[12px] text-ink-muted border-t border-hairline pt-3">
                Untuk simulasi QRIS di laptop: klik <strong>Bayar QRIS</strong> → pilih QRIS → salin URL gambar QRIS atau unggah/tempel ke{" "}
                <a
                  href="https://simulator.sandbox.midtrans.com/v2/qris/index"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-terracotta underline"
                >
                  simulator.sandbox.midtrans.com
                </a>
                .
              </p>
            )}
          </div>
        )}

        {isPending && !hasRealSnap && (
          <div className="rounded-card border border-hairline bg-raised/40 p-6 text-center space-y-4">
            <div className="mx-auto flex h-40 w-40 items-center justify-center rounded-card border border-hairline-strong bg-card">
              <QrCode className="h-24 w-24 text-ink" strokeWidth={1.25} />
            </div>
            <div>
              <p className="text-[14px] font-medium text-ink">Mode simulator lokal (transaksi lama / key client belum diisi)</p>
              <p className="mt-1 font-mono text-[12px] text-ink-muted">
                Token: {payment.snapToken}
              </p>
            </div>

            {error && (
              <div className="rounded-control border border-status-negative/25 bg-status-negativeBg px-3 py-2 text-[13px] text-status-negative">
                {error}
              </div>
            )}

            <div className="border-t border-hairline pt-4 space-y-3">
              <div className="flex flex-wrap items-center justify-center gap-2">
                <Button
                  type="button"
                  variant="accent"
                  disabled={loading}
                  onClick={() => simulateOutcome("settlement")}
                >
                  Simulasikan pembayaran lunas
                </Button>
                <Button
                  type="button"
                  variant="secondary"
                  disabled={loading}
                  onClick={() => simulateOutcome("expire")}
                >
                  Simulasikan kedaluwarsa
                </Button>
                <Button
                  type="button"
                  variant="danger"
                  disabled={loading}
                  onClick={() => simulateOutcome("cancel")}
                >
                  Batalkan
                </Button>
              </div>
            </div>
          </div>
        )}

        {isPaid && (
          <div className="rounded-card border border-status-positive/25 bg-status-positiveBg p-5 flex items-start gap-3">
            <CheckCircle2 className="h-5 w-5 text-status-positive shrink-0 mt-0.5" strokeWidth={1.5} />
            <div className="space-y-1">
              <p className="text-[14px] font-medium text-status-positive">
                Pendaftaran qurban Anda telah sah tercatat
              </p>
              <p className="text-[13px] text-ink-secondary">
                Pembayaran terverifikasi. Anda dapat memantau status pelaksanaan melalui kode{" "}
                <span className="font-mono">{animal?.code}</span>
              </p>
            </div>
          </div>
        )}

        <div className="flex items-center justify-between pt-2">
          <Link href="/dashboard" className="text-[13px] text-ink-secondary hover:text-ink">
            Kembali ke dashboard
          </Link>
          {animal && (
            <Link
              href={`/tracking/${animal.code}`}
              className="text-[13px] font-medium text-terracotta hover:underline"
            >
              Lihat pelacakan hewan
            </Link>
          )}
        </div>
      </Card>
    </div>
  );
}

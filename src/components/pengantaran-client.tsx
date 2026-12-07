"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Check, Printer, Truck } from "lucide-react";
import { Button, Card, Select, StatusPill, TrackingBadge } from "./ui/primitives";
import type { OrderDeliveryStatus } from "@/lib/types";
import { formatDateTime } from "@/lib/utils";

interface AnimalOption {
  id: string;
  code: string;
  name: string;
  species: string;
  capacity: number;
}

interface OrderRow {
  id: string;
  registrationCode: string;
  animalId: string;
  animalCode: string;
  animalName: string;
  capacity: number;
  slotNumber: number;
  behalfOf: string;
  meatPreference: string;
  requestNotes: string;
  deliveryOption: "diantar" | "ambil_di_masjid";
  deliveryAddress: string;
  phone: string;
  deliveryStatus: OrderDeliveryStatus;
  deliveredAt: string | null;
  deliveredBy: string;
}

export function PengantaranClient({
  animals,
  initialOrders,
}: {
  animals: AnimalOption[];
  initialOrders: OrderRow[];
}) {
  const router = useRouter();
  const [orders, setOrders] = useState(initialOrders);
  const [selectedAnimalId, setSelectedAnimalId] = useState<string>("semua");
  const [statusFilter, setStatusFilter] = useState<string>("semua");
  const [busyId, setBusyId] = useState<string | null>(null);

  const visibleOrders = orders.filter((o) => {
    if (selectedAnimalId !== "semua" && o.animalId !== selectedAnimalId) return false;
    if (statusFilter !== "semua" && o.deliveryStatus !== statusFilter) return false;
    return true;
  });

  // Group visible orders by animal so marker writers & pickup truck team can work animal-by-animal
  const grouped = animals
    .map((ani) => ({
      animal: ani,
      items: visibleOrders.filter((o) => o.animalId === ani.id),
    }))
    .filter((g) => g.items.length > 0);

  async function updateDeliveryStatus(orderId: string, nextStatus: OrderDeliveryStatus) {
    setBusyId(orderId);
    try {
      const res = await fetch(`/api/participants/${orderId}/delivery`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ deliveryStatus: nextStatus }),
      });
      const data = await res.json();
      if (res.ok) {
        setOrders((prev) =>
          prev.map((item) =>
            item.id === orderId
              ? {
                  ...item,
                  deliveryStatus: data.registration.deliveryStatus,
                  deliveredAt: data.registration.deliveredAt,
                  deliveredBy: data.registration.deliveredBy,
                }
              : item
          )
        );
        router.refresh();
      }
    } finally {
      setBusyId(null);
    }
  }

  const totalOrders = orders.length;
  const readyCount = orders.filter((o) => o.deliveryStatus === "SIAP_DIANTAR").length;
  const deliveredCount = orders.filter((o) => o.deliveryStatus === "SUDAH_DIANTAR").length;

  return (
    <div className="space-y-6">
      {/* Summary & Print Controls */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between print:hidden">
        <div className="flex flex-wrap items-center gap-2">
          <Select
            value={selectedAnimalId}
            onChange={(e) => setSelectedAnimalId(e.target.value)}
            className="w-auto min-w-[220px]"
          >
            <option value="semua">Semua hewan ({totalOrders} pesanan)</option>
            {animals.map((a) => (
              <option key={a.id} value={a.id}>
                {a.code} — {a.name}
              </option>
            ))}
          </Select>

          <Select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="w-auto min-w-[180px]"
          >
            <option value="semua">Semua status</option>
            <option value="BELUM_DIBUNGKUS">Belum dibungkus</option>
            <option value="SIAP_DIANTAR">Siap diantar (di mobil)</option>
            <option value="SUDAH_DIANTAR">Sudah diantar</option>
          </Select>
        </div>

        <Button
          type="button"
          variant="primary"
          onClick={() => window.print()}
        >
          <Printer className="h-4 w-4" strokeWidth={1.5} />
          Cetak kertas ceklis
        </Button>
      </div>

      {/* Quick progress bar */}
      <div className="grid gap-4 sm:grid-cols-3 print:hidden">
        <Card className="p-4">
          <p className="text-[12px] text-ink-muted">Total pesanan terbayar</p>
          <p className="mt-1 font-mono text-[24px] font-medium text-ink tabular-nums">
            {totalOrders}
          </p>
        </Card>
        <Card className="p-4">
          <p className="text-[12px] text-ink-muted">Sudah ditulis & siap di mobil</p>
          <p className="mt-1 font-mono text-[24px] font-medium text-terracotta tabular-nums">
            {readyCount}
          </p>
        </Card>
        <Card className="p-4">
          <p className="text-[12px] text-ink-muted">Sudah diantar / diterima</p>
          <p className="mt-1 font-mono text-[24px] font-medium text-status-positive tabular-nums">
            {deliveredCount}
          </p>
        </Card>
      </div>

      {/* Print Header (only visible when printing paper) */}
      <div className="hidden print:block border-b border-ink pb-3 mb-4">
        <h2 className="text-[18px] font-medium text-ink">
          Daftar Packing Label Spidol & Pengantaran Qurban
        </h2>
        <p className="text-[12px] text-ink-secondary">
          Gunakan daftar ini untuk menulis plastik kemasan dan mencentang saat pengantaran
        </p>
      </div>

      {grouped.length === 0 ? (
        <Card className="p-8 text-center text-[14px] text-ink-muted">
          Tidak ada pesanan untuk filter yang dipilih
        </Card>
      ) : (
        <div className="space-y-6">
          {grouped.map(({ animal, items }) => (
            <Card key={animal.id} className="overflow-hidden print:shadow-none print:border-ink/30">
              <div className="border-b border-hairline bg-raised px-5 py-3.5 flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-3">
                  <TrackingBadge code={animal.code} tone="accent" />
                  <h2 className="text-[16px] font-medium text-ink">{animal.name}</h2>
                </div>
                <span className="font-mono text-[12px] text-ink-secondary tabular-nums">
                  {items.filter((i) => i.deliveryStatus === "SUDAH_DIANTAR").length}/{items.length} selesai
                </span>
              </div>

              <div className="divide-y divide-hairline">
                {items.map((order) => {
                  const isBusy = busyId === order.id;
                  return (
                    <div
                      key={order.id}
                      className="flex flex-col gap-4 p-5 lg:flex-row lg:items-center lg:justify-between"
                    >
                      <div className="space-y-1.5 min-w-0">
                        <div className="flex flex-wrap items-center gap-2.5">
                          <span className="inline-flex h-6 items-center rounded-tag border border-hairline-strong bg-raised px-2 font-mono text-[11px] font-medium text-ink tabular-nums">
                            Bagian 0{order.slotNumber}/{order.capacity}
                          </span>
                          <span className="text-[15px] font-medium text-ink">
                            {order.behalfOf}
                          </span>
                          <span className="inline-flex items-center rounded-tag bg-terracotta-soft px-2 py-0.5 text-[12px] font-medium text-terracotta">
                            Request: {order.meatPreference}
                          </span>
                        </div>

                        {order.requestNotes && (
                          <p className="text-[13px] text-ink">
                            Catatan spidol: <span className="font-medium">{order.requestNotes}</span>
                          </p>
                        )}

                        <p className="text-[13px] text-ink-secondary">
                          {order.deliveryOption === "diantar" ? "Alamat antar: " : "Pengambilan: "}
                          <span className="text-ink">{order.deliveryAddress}</span>
                          {order.phone ? (
                            <span className="ml-2 font-mono text-[12px] text-ink-muted tabular-nums">
                              · {order.phone}
                            </span>
                          ) : null}
                        </p>

                        {order.deliveredAt && (
                          <p className="text-[12px] text-ink-muted tabular-nums">
                            Diterima {formatDateTime(order.deliveredAt)} · Kurir: {order.deliveredBy}
                          </p>
                        )}
                      </div>

                      {/* Checklist actions (hidden on paper print, replaced by checkbox square) */}
                      <div className="flex flex-wrap items-center gap-2 shrink-0 print:hidden">
                        <StatusPill
                          label={
                            order.deliveryStatus === "SUDAH_DIANTAR"
                              ? "Sudah diantar"
                              : order.deliveryStatus === "SIAP_DIANTAR"
                              ? "Siap di mobil"
                              : "Belum dibungkus"
                          }
                          tone={
                            order.deliveryStatus === "SUDAH_DIANTAR"
                              ? "positive"
                              : order.deliveryStatus === "SIAP_DIANTAR"
                              ? "warning"
                              : "neutral"
                          }
                        />

                        {order.deliveryStatus === "BELUM_DIBUNGKUS" && (
                          <Button
                            type="button"
                            size="sm"
                            variant="secondary"
                            disabled={isBusy}
                            onClick={() => updateDeliveryStatus(order.id, "SIAP_DIANTAR")}
                          >
                            <Truck className="h-3.5 w-3.5" strokeWidth={1.5} />
                            Sudah ditulis & masuk mobil
                          </Button>
                        )}

                        {order.deliveryStatus !== "SUDAH_DIANTAR" ? (
                          <Button
                            type="button"
                            size="sm"
                            variant="accent"
                            disabled={isBusy}
                            onClick={() => updateDeliveryStatus(order.id, "SUDAH_DIANTAR")}
                          >
                            <Check className="h-3.5 w-3.5" strokeWidth={1.5} />
                            Ceklis sudah diterima
                          </Button>
                        ) : (
                          <Button
                            type="button"
                            size="sm"
                            variant="ghost"
                            disabled={isBusy}
                            onClick={() => updateDeliveryStatus(order.id, "BELUM_DIBUNGKUS")}
                          >
                            Ulangi
                          </Button>
                        )}
                      </div>

                      {/* Printable paper checkbox */}
                      <div className="hidden print:flex items-center gap-3 shrink-0 text-[12px]">
                        <span className="inline-block h-4 w-4 border border-ink rounded-[2px]" />
                        <span>Bungkus</span>
                        <span className="inline-block h-4 w-4 border border-ink rounded-[2px] ml-2" />
                        <span>Terkirim</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}


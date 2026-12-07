"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Plus } from "lucide-react";
import { RtDistributionChart } from "./rt-distribution-chart";
import { Button, Card, Input, Select, StatusPill, Textarea } from "./ui/primitives";
import type { Announcement } from "@/lib/types";
import { formatDateTime } from "@/lib/utils";

interface RegionRecapRow {
  regionId: string;
  label: string;
  coordinatorName: string;
  totalPackages: number;
  deliveredPackages: number;
  notes: string;
}

export function PengumumanClient({
  initialAnnouncements,
  initialRegions,
  metrics,
  canEdit,
}: {
  initialAnnouncements: Announcement[];
  initialRegions: RegionRecapRow[];
  metrics: {
    totalAnimals: number;
    totalParticipants: number;
    slaughteredAnimals: number;
    deliveredOrders: number;
    plannedDistributionPackages: number;
    deliveredPackagesTotal: number;
    distributionPercent: number;
  };
  canEdit: boolean;
}) {
  const router = useRouter();
  const [announcements, setAnnouncements] = useState(initialAnnouncements);
  const [regions, setRegions] = useState(initialRegions);

  const [showPostForm, setShowPostForm] = useState(false);
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [category, setCategory] = useState<"Jadwal" | "Pelaksanaan" | "Distribusi">("Distribusi");
  const [savingPost, setSavingPost] = useState(false);
  const [busyRegionId, setBusyRegionId] = useState<string | null>(null);

  async function handlePost(e: React.FormEvent) {
    e.preventDefault();
    setSavingPost(true);
    try {
      const res = await fetch("/api/announcements", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, body, category, isPinned: false }),
      });
      const data = await res.json();
      if (res.ok) {
        setAnnouncements((prev) => [data.announcement, ...prev]);
        setTitle("");
        setBody("");
        setShowPostForm(false);
        router.refresh();
      }
    } finally {
      setSavingPost(false);
    }
  }

  async function updateRegionCount(regionId: string, packagesDistributed: number, targetPackages: number) {
    setBusyRegionId(regionId);
    try {
      const res = await fetch("/api/reports/distribution", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ regionId, packagesDistributed, targetPackages }),
      });
      if (res.ok) {
        setRegions((prev) =>
          prev.map((r) =>
            r.regionId === regionId
              ? { ...r, deliveredPackages: packagesDistributed, totalPackages: targetPackages }
              : r
          )
        );
        router.refresh();
      }
    } finally {
      setBusyRegionId(null);
    }
  }

  return (
    <div className="space-y-8">
      {/* 4 Summary Metrics */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card className="p-5">
          <p className="text-[13px] text-ink-muted">Hewan disembelih</p>
          <p className="mt-2 font-mono text-[28px] leading-none font-medium text-ink tabular-nums">
            {metrics.slaughteredAnimals}/{metrics.totalAnimals}
          </p>
        </Card>
        <Card className="p-5">
          <p className="text-[13px] text-ink-muted">Peserta lunas</p>
          <p className="mt-2 font-mono text-[28px] leading-none font-medium text-ink tabular-nums">
            {metrics.totalParticipants}
          </p>
        </Card>
        <Card className="p-5">
          <p className="text-[13px] text-ink-muted">Pesanan pekurban diantar</p>
          <p className="mt-2 font-mono text-[28px] leading-none font-medium text-ink tabular-nums">
            {metrics.deliveredOrders}/{metrics.totalParticipants}
          </p>
        </Card>
        <Card className="p-5">
          <p className="text-[13px] text-ink-muted">Distribusi warga per RT</p>
          <p className="mt-2 font-mono text-[28px] leading-none font-medium text-terracotta tabular-nums">
            {metrics.distributionPercent}%
          </p>
        </Card>
      </div>

      {/* Announcements */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-[18px] font-medium text-ink">Pengumuman panitia</h2>
          {canEdit && (
            <Button type="button" variant="primary" size="sm" onClick={() => setShowPostForm((v) => !v)}>
              <Plus className="h-4 w-4" strokeWidth={1.5} />
              {showPostForm ? "Tutup" : "Buat pengumuman"}
            </Button>
          )}
        </div>

        {canEdit && showPostForm && (
          <Card className="p-6">
            <form onSubmit={handlePost} className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-3">
                <div className="sm:col-span-2 space-y-1.5">
                  <label className="block text-[13px] font-medium text-ink">Judul pengumuman</label>
                  <Input
                    required
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="Misal: Pembagian daging warga RT 01 & RT 02 selesai"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="block text-[13px] font-medium text-ink">Kategori</label>
                  <Select
                    value={category}
                    onChange={(e) =>
                      setCategory(e.target.value as "Jadwal" | "Pelaksanaan" | "Distribusi")
                    }
                  >
                    <option value="Jadwal">Jadwal</option>
                    <option value="Pelaksanaan">Pelaksanaan</option>
                    <option value="Distribusi">Distribusi</option>
                  </Select>
                </div>
              </div>
              <div className="space-y-1.5">
                <label className="block text-[13px] font-medium text-ink">Isi pengumuman</label>
                <Textarea
                  required
                  value={body}
                  onChange={(e) => setBody(e.target.value)}
                  placeholder="Informasi singkat untuk peserta dan warga"
                />
              </div>
              <div className="flex justify-end">
                <Button type="submit" variant="accent" disabled={savingPost}>
                  {savingPost ? "Menerbitkan" : "Terbitkan pengumuman"}
                </Button>
              </div>
            </form>
          </Card>
        )}

        <div className="grid gap-4 md:grid-cols-2">
          {announcements.map((ann) => (
            <Card key={ann.id} className="p-5 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <StatusPill
                  label={ann.category}
                  tone={ann.category === "Distribusi" ? "accent" : "neutral"}
                />
                <span className="font-mono text-[11px] text-ink-muted tabular-nums">
                  {formatDateTime(ann.createdAt)}
                </span>
              </div>
              <h3 className="text-[15px] font-medium text-ink">{ann.title}</h3>
              <p className="text-[13px] leading-[1.6] text-ink-secondary">{ann.body}</p>
              <p className="text-[12px] text-ink-muted">Oleh {ann.authorName}</p>
            </Card>
          ))}
        </div>
      </div>

      {/* RT Recap Input & Chart */}
      <div className="grid gap-6 lg:grid-cols-12 items-start">
        <Card className="lg:col-span-6 overflow-hidden">
          <div className="border-b border-hairline bg-raised px-5 py-3.5">
            <h2 className="text-[15px] font-medium text-ink">Grafik penyaluran paket warga</h2>
          </div>
          <div className="p-5">
            <RtDistributionChart regions={regions} />
          </div>
        </Card>

        <Card className="lg:col-span-6 overflow-hidden">
          <div className="border-b border-hairline bg-raised px-5 py-3.5">
            <h2 className="text-[15px] font-medium text-ink">Rekap jumlah paket per RT/RW</h2>
            <p className="text-[12px] text-ink-muted mt-0.5">
              Pembagian warga dilakukan langsung door-to-door — cukup catat total paket per RT
            </p>
          </div>
          <div className="divide-y divide-hairline">
            {regions.map((rg) => (
              <div
                key={rg.regionId}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-5 py-3.5"
              >
                <div>
                  <p className="font-mono text-[13px] font-medium text-ink">{rg.label}</p>
                  <p className="text-[12px] text-ink-muted">
                    Koordinator: {rg.coordinatorName || "-"}
                  </p>
                </div>

                {canEdit ? (
                  <div className="flex items-center gap-2">
                    <label className="text-[12px] text-ink-muted">Dibagikan:</label>
                    <Input
                      type="number"
                      min={0}
                      max={500}
                      defaultValue={rg.deliveredPackages}
                      disabled={busyRegionId === rg.regionId}
                      onBlur={(e) =>
                        updateRegionCount(rg.regionId, Number(e.target.value) || 0, rg.totalPackages)
                      }
                      className="h-8 w-20 font-mono text-[13px]"
                    />
                    <span className="font-mono text-[12px] text-ink-muted tabular-nums">
                      / {rg.totalPackages}
                    </span>
                  </div>
                ) : (
                  <span className="font-mono text-[13px] font-medium text-ink tabular-nums">
                    {rg.deliveredPackages}/{rg.totalPackages} paket
                  </span>
                )}
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}


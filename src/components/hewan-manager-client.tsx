"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Plus } from "lucide-react";
import { Button, Card, Input, Select, StatusPill, TrackingBadge } from "./ui/primitives";
import { SLAUGHTER_STAGES, type SlaughterRecord } from "@/lib/types";
import { formatRupiah } from "@/lib/utils";

interface AnimalSummary {
  id: string;
  code: string;
  species: "kambing" | "domba" | "sapi";
  name: string;
  price: number;
  pricePerSlot: number;
  weightKg: number;
  ageMonths: number;
  healthStatus: string;
  availabilityStatus: string;
  capacity: number;
  occupiedCount: number;
  availableSlots: number;
  year: number;
  slaughter: SlaughterRecord | null;
}

export function HewanManagerClient({
  initialAnimals,
}: {
  initialAnimals: AnimalSummary[];
}) {
  const router = useRouter();
  const [animals, setAnimals] = useState(initialAnimals);
  const [showForm, setShowForm] = useState(false);
  const [busyStageId, setBusyStageId] = useState<string | null>(null);

  const [code, setCode] = useState(`QBR-2027-000${initialAnimals.length + 1}`);
  const [species, setSpecies] = useState<"sapi" | "kambing" | "domba">("sapi");
  const [name, setName] = useState("");
  const [price, setPrice] = useState("28000000");
  const [weightKg, setWeightKg] = useState("400");
  const [ageMonths, setAgeMonths] = useState("26");
  const [capacity, setCapacity] = useState("7");
  const [healthStatus, setHealthStatus] = useState("Sehat, surat layak dinas peternakan");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  async function refreshAnimals() {
    const res = await fetch("/api/animals");
    const data = await res.json();
    if (res.ok) setAnimals(data.animals);
  }

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setSaving(true);
    try {
      const res = await fetch("/api/animals", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          code,
          species,
          name,
          price: Number(price),
          weightKg: Number(weightKg),
          ageMonths: Number(ageMonths),
          capacity: species === "sapi" ? Number(capacity) : 1,
          healthStatus,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Gagal menambah hewan");
      } else {
        setShowForm(false);
        setName("");
        await refreshAnimals();
        router.refresh();
      }
    } catch {
      setError("Koneksi bermasalah");
    } finally {
      setSaving(false);
    }
  }

  async function handleStageChange(animalId: string, stage: number) {
    setBusyStageId(animalId);
    try {
      const res = await fetch("/api/slaughter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          animalId,
          stage,
          slaughterDate: stage >= 2 ? new Date().toISOString() : null,
        }),
      });
      if (res.ok) {
        await refreshAnimals();
        router.refresh();
      }
    } finally {
      setBusyStageId(null);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <p className="text-[14px] text-ink-secondary tabular-nums">
          Total {animals.length} hewan terdaftar
        </p>
        <Button
          type="button"
          variant="primary"
          onClick={() => setShowForm((v) => !v)}
        >
          <Plus className="h-4 w-4" strokeWidth={1.5} />
          {showForm ? "Tutup formulir" : "Tambah hewan"}
        </Button>
      </div>

      {showForm && (
        <Card className="p-6">
          <h2 className="text-[16px] font-medium text-ink mb-4">Tambah data hewan qurban</h2>
          <form onSubmit={handleCreate} className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div className="space-y-1.5">
              <label className="block text-[13px] font-medium text-ink">Kode hewan</label>
              <Input
                required
                value={code}
                onChange={(e) => setCode(e.target.value)}
                className="font-mono uppercase"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-[13px] font-medium text-ink">Jenis hewan</label>
              <Select
                value={species}
                onChange={(e) => {
                  const val = e.target.value as "sapi" | "kambing" | "domba";
                  setSpecies(val);
                  if (val === "sapi") {
                    setCapacity("7");
                    setPrice("28000000");
                    setWeightKg("400");
                  } else {
                    setCapacity("1");
                    setPrice("3500000");
                    setWeightKg("35");
                  }
                }}
              >
                <option value="sapi">Sapi</option>
                <option value="kambing">Kambing</option>
                <option value="domba">Domba</option>
              </Select>
            </div>

            <div className="space-y-1.5">
              <label className="block text-[13px] font-medium text-ink">Nama / ras hewan</label>
              <Input
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Misal: Sapi Madura Pilihan"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-[13px] font-medium text-ink">Harga total (Rp)</label>
              <Input
                type="number"
                required
                min={100000}
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                className="font-mono"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-[13px] font-medium text-ink">Berat hidup (kg)</label>
              <Input
                type="number"
                required
                min={10}
                value={weightKg}
                onChange={(e) => setWeightKg(e.target.value)}
                className="font-mono"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-[13px] font-medium text-ink">Usia (bulan)</label>
              <Input
                type="number"
                required
                min={6}
                value={ageMonths}
                onChange={(e) => setAgeMonths(e.target.value)}
                className="font-mono"
              />
            </div>

            {species === "sapi" && (
              <div className="space-y-1.5">
                <label className="block text-[13px] font-medium text-ink">Kapasitas slot</label>
                <Input
                  type="number"
                  min={1}
                  max={7}
                  value={capacity}
                  onChange={(e) => setCapacity(e.target.value)}
                  className="font-mono"
                />
              </div>
            )}

            <div className="space-y-1.5 sm:col-span-2">
              <label className="block text-[13px] font-medium text-ink">Kondisi kesehatan</label>
              <Input
                required
                value={healthStatus}
                onChange={(e) => setHealthStatus(e.target.value)}
              />
            </div>

            {error && (
              <p className="sm:col-span-2 lg:col-span-3 text-[13px] text-status-negative">{error}</p>
            )}

            <div className="sm:col-span-2 lg:col-span-3 flex justify-end gap-2">
              <Button type="button" variant="secondary" onClick={() => setShowForm(false)}>
                Batal
              </Button>
              <Button type="submit" variant="primary" disabled={saving}>
                {saving ? "Menyimpan" : "Simpan hewan"}
              </Button>
            </div>
          </form>
        </Card>
      )}

      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-hairline bg-raised text-[12px] text-ink-secondary">
                <th className="px-6 py-3 font-medium">Kode</th>
                <th className="px-4 py-3 font-medium">Hewan</th>
                <th className="px-4 py-3 font-medium text-right">Harga / bagian</th>
                <th className="px-4 py-3 font-medium text-right">Slot terisi</th>
                <th className="px-4 py-3 font-medium">Ketersediaan</th>
                <th className="px-6 py-3 font-medium">Status pelaksanaan (4 tahap)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-hairline text-[13px] tabular-nums">
              {animals.map((ani) => (
                <tr key={ani.id} className="hover:bg-canvas/50">
                  <td className="px-6 py-3.5">
                    <TrackingBadge
                      code={ani.code}
                      tone={ani.availableSlots > 0 ? "accent" : "positive"}
                    />
                  </td>
                  <td className="px-4 py-3.5">
                    <p className="font-medium text-ink">{ani.name}</p>
                    <p className="text-[12px] text-ink-muted capitalize">
                      {ani.species} · {ani.weightKg} kg · {ani.ageMonths} bln
                    </p>
                  </td>
                  <td className="px-4 py-3.5 text-right font-mono text-ink">
                    {formatRupiah(ani.pricePerSlot)}
                  </td>
                  <td className="px-4 py-3.5 text-right font-mono text-ink">
                    {ani.occupiedCount}/{ani.capacity}
                  </td>
                  <td className="px-4 py-3.5">
                    <StatusPill
                      label={ani.availabilityStatus}
                      tone={
                        ani.availabilityStatus === "tersedia"
                          ? "accent"
                          : ani.availabilityStatus === "penuh" || ani.availabilityStatus === "selesai"
                          ? "positive"
                          : "neutral"
                      }
                    />
                  </td>
                  <td className="px-6 py-3.5">
                    <Select
                      value={ani.slaughter?.stage || 1}
                      disabled={busyStageId === ani.id}
                      onChange={(e) => handleStageChange(ani.id, Number(e.target.value))}
                      className="h-8 text-[12px] min-w-[190px]"
                    >
                      {SLAUGHTER_STAGES.map((st) => (
                        <option key={st.stage} value={st.stage}>
                          {st.stage}. {st.label}
                        </option>
                      ))}
                    </Select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}

"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Check } from "lucide-react";
import {
  Button,
  Card,
  Input,
  Select,
  StatusPill,
  Textarea,
  TrackingBadge,
} from "./ui/primitives";
import { MEAT_PREFERENCES, type DeliveryOption, type MeatPreference } from "@/lib/types";
import { cn, formatRupiah } from "@/lib/utils";

interface SlotItem {
  slotNumber: number;
  isOccupied: boolean;
  behalfOf: string | null;
  paymentStatus: string | null;
}

interface AnimalItem {
  id: string;
  code: string;
  species: "kambing" | "domba" | "sapi";
  name: string;
  photoUrl: string;
  price: number;
  pricePerSlot: number;
  weightKg: number;
  ageMonths: number;
  healthStatus: string;
  capacity: number;
  availableSlots: number;
  slots: SlotItem[];
}

export function DaftarQurbanClient({
  animals,
  defaultBehalfOf,
  defaultPhone,
  defaultAddress,
  initialAnimalId,
}: {
  animals: AnimalItem[];
  defaultBehalfOf: string;
  defaultPhone: string;
  defaultAddress: string;
  initialAnimalId?: string;
}) {
  const router = useRouter();
  const [speciesFilter, setSpeciesFilter] = useState<string>("semua");
  const availableAnimals = animals.filter((a) => a.availableSlots > 0);
  const initialSelected =
    animals.find((a) => a.id === initialAnimalId && a.availableSlots > 0) ||
    availableAnimals[0] ||
    animals[0];

  const [selectedAnimalId, setSelectedAnimalId] = useState<string>(initialSelected?.id || "");
  const selectedAnimal = animals.find((a) => a.id === selectedAnimalId) || animals[0];

  const firstOpenSlot =
    selectedAnimal?.slots.find((s) => !s.isOccupied)?.slotNumber || 1;
  const [selectedSlot, setSelectedSlot] = useState<number>(firstOpenSlot);
  const [behalfOf, setBehalfOf] = useState<string>(defaultBehalfOf);
  const [meatPreference, setMeatPreference] = useState<MeatPreference>("Campur");
  const [requestNotes, setRequestNotes] = useState<string>("");
  const [deliveryOption, setDeliveryOption] = useState<DeliveryOption>("diantar");
  const [deliveryAddress, setDeliveryAddress] = useState<string>(defaultAddress);
  const [phone, setPhone] = useState<string>(defaultPhone);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const filtered = animals.filter(
    (a) => speciesFilter === "semua" || a.species === speciesFilter
  );

  function handleSelectAnimal(animal: AnimalItem) {
    setSelectedAnimalId(animal.id);
    const open = animal.slots.find((s) => !s.isOccupied)?.slotNumber || 1;
    setSelectedSlot(open);
    setError("");
  }

  async function handleCheckout(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedAnimal) return;
    setError("");
    setSubmitting(true);

    try {
      const regRes = await fetch("/api/participants", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          animalId: selectedAnimal.id,
          slotNumber: selectedAnimal.capacity === 1 ? 1 : selectedSlot,
          behalfOf,
          meatPreference,
          requestNotes,
          deliveryOption,
          deliveryAddress,
          phone,
        }),
      });
      const regData = await regRes.json();
      if (!regRes.ok) {
        setError(regData.error || "Slot tidak tersedia");
        setSubmitting(false);
        return;
      }

      const payRes = await fetch("/api/payments/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ registrationId: regData.registration.id }),
      });
      const payData = await payRes.json();
      if (!payRes.ok) {
        setError(payData.error || "Gagal membuat transaksi pembayaran");
        setSubmitting(false);
        return;
      }

      router.push(`/dashboard/pembayaran/${payData.payment.orderId}`);
    } catch {
      setError("Koneksi bermasalah saat mendaftar");
      setSubmitting(false);
    }
  }

  return (
    <div className="grid gap-6 lg:grid-cols-12 items-start">
      {/* Left: Catalog selector */}
      <div className="lg:col-span-6 space-y-4">
        <div className="flex flex-wrap items-center gap-2">
          {[
            { id: "semua", label: "Semua hewan" },
            { id: "sapi", label: "Patungan sapi" },
            { id: "kambing", label: "Kambing" },
            { id: "domba", label: "Domba" },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setSpeciesFilter(tab.id)}
              className={cn(
                "h-8 rounded-control px-3 text-[13px] font-medium transition-colors duration-150 ease-unslop",
                speciesFilter === tab.id
                  ? "bg-ink text-card"
                  : "bg-card border border-hairline text-ink-secondary hover:bg-raised hover:text-ink"
              )}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="space-y-3">
          {filtered.map((animal) => {
            const isSelected = animal.id === selectedAnimal?.id;
            const hasSlots = animal.availableSlots > 0;
            return (
              <button
                key={animal.id}
                type="button"
                onClick={() => handleSelectAnimal(animal)}
                className={cn(
                  "w-full text-left rounded-card border p-4 transition-colors duration-150 ease-unslop",
                  isSelected
                    ? "border-terracotta bg-card shadow-subtle"
                    : "border-hairline bg-card hover:bg-raised/40"
                )}
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2.5">
                      <TrackingBadge
                        code={animal.code}
                        tone={hasSlots ? "accent" : "positive"}
                      />
                      <span className="text-[15px] font-medium text-ink">{animal.name}</span>
                    </div>
                    <p className="text-[13px] text-ink-secondary tabular-nums">
                      Bobot {animal.weightKg} kg · Usia {animal.ageMonths} bulan · {animal.healthStatus}
                    </p>
                  </div>

                  <div className="sm:text-right shrink-0">
                    <p className="font-mono text-[16px] font-medium text-ink tabular-nums">
                      {formatRupiah(animal.pricePerSlot)}
                    </p>
                    <div className="mt-1">
                      <StatusPill
                        label={
                          hasSlots
                            ? `${animal.availableSlots}/${animal.capacity} tersedia`
                            : "Slot penuh"
                        }
                        tone={hasSlots ? "accent" : "positive"}
                      />
                    </div>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Right: Slot picker + Meat request + Delivery */}
      <Card className="lg:col-span-6 p-6 space-y-5 sticky top-24">
        {selectedAnimal ? (
          <form onSubmit={handleCheckout} className="space-y-4">
            <div className="border-b border-hairline pb-4">
              <TrackingBadge code={selectedAnimal.code} tone="accent" />
              <h2 className="mt-2 text-[18px] font-medium text-ink">{selectedAnimal.name}</h2>
              <p className="text-[13px] text-ink-secondary tabular-nums mt-0.5">
                {selectedAnimal.capacity > 1
                  ? `Patungan ${selectedAnimal.capacity} bagian · Harga total ${formatRupiah(selectedAnimal.price)}`
                  : "Satu ekor penuh untuk satu peserta"}
              </p>
            </div>

            {selectedAnimal.capacity > 1 && (
              <div className="space-y-2">
                <p className="text-[13px] font-medium text-ink">Pilih nomor bagian sapi</p>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {selectedAnimal.slots.map((slot) => {
                    const chosen = !slot.isOccupied && selectedSlot === slot.slotNumber;
                    return (
                      <button
                        key={slot.slotNumber}
                        type="button"
                        disabled={slot.isOccupied}
                        onClick={() => setSelectedSlot(slot.slotNumber)}
                        className={cn(
                          "rounded-control border px-3 py-2 text-left transition-colors duration-150 ease-unslop",
                          slot.isOccupied
                            ? "border-hairline bg-canvas text-ink-muted cursor-not-allowed opacity-70"
                            : chosen
                            ? "border-terracotta bg-terracotta-soft/50 text-ink"
                            : "border-hairline-strong bg-card hover:bg-raised text-ink"
                        )}
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-mono text-[11px] tabular-nums">
                            Bagian 0{slot.slotNumber}
                          </span>
                          {slot.isOccupied && (
                            <Check className="h-3.5 w-3.5 text-status-positive" strokeWidth={1.75} />
                          )}
                        </div>
                        <p className="truncate text-[12px] mt-0.5 font-medium">
                          {slot.isOccupied ? slot.behalfOf : "Tersedia"}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <label htmlFor="behalfOf" className="block text-[13px] font-medium text-ink">
                  Atas nama shohibul qurban
                </label>
                <Input
                  id="behalfOf"
                  required
                  value={behalfOf}
                  onChange={(e) => setBehalfOf(e.target.value)}
                  placeholder="Nama pekurban"
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="phone" className="block text-[13px] font-medium text-ink">
                  Nomor HP / WhatsApp
                </label>
                <Input
                  id="phone"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="0812xxxxxxxx"
                />
              </div>
            </div>

            {/* Meat request */}
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <label htmlFor="meatPreference" className="block text-[13px] font-medium text-ink">
                  Request bagian daging (ditulis di label plastik)
                </label>
                <Select
                  id="meatPreference"
                  value={meatPreference}
                  onChange={(e) => setMeatPreference(e.target.value as MeatPreference)}
                >
                  {MEAT_PREFERENCES.map((pref) => (
                    <option key={pref} value={pref}>
                      {pref}
                    </option>
                  ))}
                </Select>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="deliveryOption" className="block text-[13px] font-medium text-ink">
                  Pengambilan hak pekurban
                </label>
                <Select
                  id="deliveryOption"
                  value={deliveryOption}
                  onChange={(e) => setDeliveryOption(e.target.value as DeliveryOption)}
                >
                  <option value="diantar">Diantar ke rumah (mobil bak)</option>
                  <option value="ambil_di_masjid">Ambil langsung di masjid</option>
                </Select>
              </div>
            </div>

            {deliveryOption === "diantar" && (
              <div className="space-y-1.5">
                <label htmlFor="deliveryAddress" className="block text-[13px] font-medium text-ink">
                  Alamat pengantaran lengkap
                </label>
                <Input
                  id="deliveryAddress"
                  required
                  value={deliveryAddress}
                  onChange={(e) => setDeliveryAddress(e.target.value)}
                  placeholder="Jalan, nomor rumah, RT/RW, dan patokan untuk kurir"
                />
              </div>
            )}

            <div className="space-y-1.5">
              <label htmlFor="requestNotes" className="block text-[13px] font-medium text-ink">
                Catatan permintaan tambahan (opsional)
              </label>
              <Textarea
                id="requestNotes"
                value={requestNotes}
                onChange={(e) => setRequestNotes(e.target.value)}
                placeholder="Misal: tanpa jeroan, atau jeroan ikut disedekahkan ke warga"
                className="min-h-[68px]"
              />
            </div>

            {error && (
              <div className="rounded-control border border-status-negative/25 bg-status-negativeBg px-3.5 py-2.5 text-[13px] text-status-negative">
                {error}
              </div>
            )}

            <div className="rounded-control border border-hairline bg-canvas p-4 flex items-center justify-between">
              <span className="text-[13px] text-ink-secondary">Total pembayaran QRIS</span>
              <span className="font-mono text-[18px] font-medium text-ink tabular-nums">
                {formatRupiah(selectedAnimal.pricePerSlot)}
              </span>
            </div>

            <Button
              type="submit"
              variant="accent"
              size="lg"
              className="w-full"
              disabled={submitting || selectedAnimal.availableSlots === 0}
            >
              {selectedAnimal.availableSlots === 0
                ? "Seluruh slot sudah penuh"
                : submitting
                ? "Mengunci slot & membuat QRIS"
                : "Pesan slot & lanjut bayar QRIS"}
            </Button>
          </form>
        ) : (
          <p className="text-[14px] text-ink-muted">Belum ada hewan tersedia</p>
        )}
      </Card>
    </div>
  );
}

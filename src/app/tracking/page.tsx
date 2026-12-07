"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Search } from "lucide-react";
import { PublicNav } from "@/components/public-nav";
import { Button, Card, Input, TrackingBadge } from "@/components/ui/primitives";

const SAMPLE_CODES = [
  { code: "QBR-2027-0001", label: "Sapi Limosin Nusantara" },
  { code: "QBR-2027-0002", label: "Sapi Bali Pilihan" },
  { code: "QBR-2027-0004", label: "Kambing Jawa Randu B" },
];

export default function TrackingSearchPage() {
  const router = useRouter();
  const [code, setCode] = useState("");

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const cleaned = code.trim().toUpperCase();
    if (!cleaned) return;
    router.push(`/tracking/${encodeURIComponent(cleaned)}`);
  }

  return (
    <div className="min-h-screen bg-canvas text-ink">
      <PublicNav />

      <main className="mx-auto max-w-[760px] px-6 py-16 md:py-24">
        <div className="space-y-3 mb-8">
          <p className="text-[13px] font-medium text-terracotta">Pelacakan hewan qurban</p>
          <h1 className="font-serif text-[34px] leading-[1.15] tracking-[-0.02em] font-normal text-ink">
            Pantau perkembangan penyembelihan dengan kode unik
          </h1>
          <p className="text-[15px] text-ink-secondary">
            Masukkan kode pelacakan yang tertera pada bukti pendaftaran peserta untuk melihat tujuh tahapan pelaksanaan
          </p>
        </div>

        <Card className="p-6">
          <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted"
                strokeWidth={1.5}
              />
              <Input
                value={code}
                onChange={(e) => setCode(e.target.value)}
                placeholder="Contoh: QBR-2027-0001"
                className="pl-9 font-mono uppercase"
              />
            </div>
            <Button type="submit" variant="primary">
              Lacak status
            </Button>
          </form>

          <div className="mt-6 border-t border-hairline pt-4">
            <p className="text-[12px] text-ink-muted mb-3">Kode hewan tahun berjalan</p>
            <div className="flex flex-wrap gap-2">
              {SAMPLE_CODES.map((item) => (
                <Link
                  key={item.code}
                  href={`/tracking/${item.code}`}
                  className="inline-flex items-center gap-2 rounded-control border border-hairline bg-canvas px-3 py-1.5 hover:bg-raised transition-colors duration-150 ease-unslop"
                >
                  <TrackingBadge code={item.code} tone="accent" />
                  <span className="text-[12px] text-ink-secondary">{item.label}</span>
                </Link>
              ))}
            </div>
          </div>
        </Card>
      </main>
    </div>
  );
}


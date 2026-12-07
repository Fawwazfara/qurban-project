import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { PublicNav } from "@/components/public-nav";
import { RtDistributionChart } from "@/components/rt-distribution-chart";
import { Card, StatusPill, TrackingBadge } from "@/components/ui/primitives";
import { getCurrentPublicUser } from "@/lib/server-auth";
import { buildPublicTransparencyReport, getDbState } from "@/lib/data";
import { formatDateTime } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function TransparansiPage() {
  const db = await getDbState();
  const user = await getCurrentPublicUser();
  const report = buildPublicTransparencyReport(db);

  return (
    <div className="min-h-screen bg-canvas text-ink">
      <PublicNav isLoggedIn={Boolean(user)} />

      <main className="mx-auto max-w-[1280px] px-6 py-12 md:px-8 md:py-16 space-y-10">
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between border-b border-hairline pb-6">
          <div>
            <p className="text-[13px] font-medium text-terracotta mb-2">
              {report.organization.name} · Tahun {report.organization.year}
            </p>
            <h1 className="font-serif text-[34px] leading-[1.15] tracking-[-0.02em] font-normal text-ink">
              Laporan transparansi & pengumuman qurban
            </h1>
            <p className="mt-2 max-w-[42rem] text-[15px] text-ink-secondary">
              Ringkasan jumlah hewan, status pelaksanaan, pengantaran pesanan shohibul qurban, serta rekap pembagian door-to-door per RT/RW
            </p>
          </div>
          <Link
            href="/tracking"
            className="inline-flex h-9 items-center gap-1.5 rounded-control bg-ink px-4 text-[13px] font-medium text-card hover:bg-[#332d25] shrink-0"
          >
            Lacak kode hewan
            <ArrowRight className="h-4 w-4" strokeWidth={1.5} />
          </Link>
        </div>

        {/* Stat Row */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Card className="p-5">
            <p className="text-[13px] text-ink-muted">Jumlah hewan</p>
            <p className="mt-2 font-mono text-[28px] leading-none font-medium text-ink tabular-nums">
              {report.metrics.totalAnimals}
            </p>
            <p className="mt-2 text-[12px] text-ink-secondary tabular-nums">
              {report.metrics.slaughteredAnimals} selesai disembelih
            </p>
          </Card>
          <Card className="p-5">
            <p className="text-[13px] text-ink-muted">Total peserta</p>
            <p className="mt-2 font-mono text-[28px] leading-none font-medium text-ink tabular-nums">
              {report.metrics.totalParticipants}
            </p>
            <p className="mt-2 text-[12px] text-ink-secondary">Status terdaftar lunas</p>
          </Card>
          <Card className="p-5">
            <p className="text-[13px] text-ink-muted">Pesanan pekurban diantar</p>
            <p className="mt-2 font-mono text-[28px] leading-none font-medium text-ink tabular-nums">
              {report.metrics.deliveredOrders}/{report.metrics.totalParticipants}
            </p>
            <p className="mt-2 text-[12px] text-ink-secondary">Hak shohibul qurban</p>
          </Card>
          <Card className="p-5">
            <p className="text-[13px] text-ink-muted">Distribusi warga RT</p>
            <p className="mt-2 font-mono text-[28px] leading-none font-medium text-terracotta tabular-nums">
              {report.metrics.distributionPercent}%
            </p>
            <p className="mt-2 text-[12px] text-ink-secondary tabular-nums">
              {report.metrics.deliveredPackagesTotal}/{report.metrics.plannedDistributionPackages} paket
            </p>
          </Card>
        </div>

        {/* Announcements */}
        <div className="grid gap-4 md:grid-cols-3">
          {report.announcements.slice(0, 3).map((ann) => (
            <Card key={ann.id} className="p-5 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <StatusPill label={ann.category} tone="accent" />
                <span className="font-mono text-[11px] text-ink-muted">
                  {formatDateTime(ann.createdAt)}
                </span>
              </div>
              <p className="text-[15px] font-medium text-ink">{ann.title}</p>
              <p className="text-[13px] text-ink-secondary">{ann.body}</p>
            </Card>
          ))}
        </div>

        {/* Animal status table */}
        <Card className="overflow-hidden">
          <div className="border-b border-hairline px-6 py-4">
            <h2 className="text-[16px] font-medium text-ink">Status pelaksanaan per hewan</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-hairline bg-canvas text-[12px] text-ink-muted">
                  <th className="px-6 py-3 font-medium">Kode</th>
                  <th className="px-4 py-3 font-medium">Hewan</th>
                  <th className="px-4 py-3 font-medium text-right">Peserta</th>
                  <th className="px-4 py-3 font-medium">Tahap saat ini</th>
                  <th className="px-6 py-3 font-medium text-right">Pelacakan</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-hairline text-[13px] tabular-nums">
                {report.animalProgress.map((row) => (
                  <tr key={row.id} className="hover:bg-canvas/50">
                    <td className="px-6 py-3.5">
                      <TrackingBadge
                        code={row.code}
                        tone={row.stage >= 3 ? "positive" : row.stage >= 2 ? "accent" : "neutral"}
                      />
                    </td>
                    <td className="px-4 py-3.5">
                      <p className="font-medium text-ink">{row.name}</p>
                      <p className="text-[12px] text-ink-muted capitalize">{row.species}</p>
                    </td>
                    <td className="px-4 py-3.5 text-right font-mono text-ink-secondary">
                      {row.occupiedCount}/{row.capacity}
                    </td>
                    <td className="px-4 py-3.5">
                      <StatusPill
                        label={`${row.stage}/4 · ${row.stageLabel}`}
                        tone={row.stage >= 4 ? "positive" : row.stage >= 2 ? "accent" : "neutral"}
                      />
                    </td>
                    <td className="px-6 py-3.5 text-right">
                      <Link
                        href={`/tracking/${row.code}`}
                        className="text-[13px] font-medium text-terracotta hover:underline"
                      >
                        Lihat detail
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>

        {/* Chart & Regional Table */}
        <div className="grid gap-6 lg:grid-cols-12">
          <Card className="lg:col-span-7 p-6">
            <h2 className="text-[16px] font-medium text-ink mb-4">Grafik penyaluran per RT/RW</h2>
            <RtDistributionChart regions={report.regionRecap} />
          </Card>

          <Card className="lg:col-span-5 overflow-hidden">
            <div className="border-b border-hairline px-5 py-4">
              <h2 className="text-[16px] font-medium text-ink">Rekap paket warga per RT</h2>
            </div>
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-hairline bg-canvas text-[12px] text-ink-muted">
                  <th className="px-5 py-2.5 font-medium">Wilayah</th>
                  <th className="px-4 py-2.5 font-medium">Koordinator</th>
                  <th className="px-5 py-2.5 font-medium text-right">Paket</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-hairline text-[13px] tabular-nums">
                {report.regionRecap.map((r) => (
                  <tr key={r.regionId}>
                    <td className="px-5 py-2.5 font-mono text-[12px] text-ink">{r.label}</td>
                    <td className="px-4 py-2.5 text-ink-secondary">{r.coordinatorName || "-"}</td>
                    <td className="px-5 py-2.5 text-right text-ink font-medium">
                      {r.deliveredPackages}/{r.totalPackages}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Card>
        </div>
      </main>
    </div>
  );
}

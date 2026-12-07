import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowRight, Plus, Printer } from "lucide-react";
import { DashboardShell } from "@/components/dashboard-shell";
import { RtDistributionChart } from "@/components/rt-distribution-chart";
import { Card, StatusPill, TrackingBadge } from "@/components/ui/primitives";
import { getCurrentPublicUser } from "@/lib/server-auth";
import {
  buildPublicTransparencyReport,
  computeAnimalSlotSummary,
  getDbState,
} from "@/lib/data";
import { formatDateShort, formatRupiah } from "@/lib/utils";

export const dynamic = "force-dynamic";

const PAYMENT_TONE: Record<string, "positive" | "warning" | "negative" | "neutral"> = {
  PAID: "positive",
  PENDING: "warning",
  EXPIRED: "neutral",
  CANCELLED: "negative",
  FAILED: "negative",
};

const DELIVERY_LABEL: Record<string, { label: string; tone: "neutral" | "warning" | "positive" }> = {
  BELUM_DIBUNGKUS: { label: "Belum dibungkus", tone: "neutral" },
  SIAP_DIANTAR: { label: "Siap di mobil bak", tone: "warning" },
  SUDAH_DIANTAR: { label: "Sudah diantar", tone: "positive" },
};

export default async function DashboardPage() {
  const user = await getCurrentPublicUser();
  if (!user) redirect("/login");

  const db = await getDbState();
  const report = buildPublicTransparencyReport(db);
  const animals = db.animals.map((a) => computeAnimalSlotSummary(db, a));

  // 1. PESERTA (USER) VIEW
  if (user.roleId === "peserta") {
    const myRegs = db.registrations
      .filter((r) => r.participantId === user.id)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));

    return (
      <DashboardShell
        user={user}
        title="Partisipasi qurban saya"
        subtitle={`${db.settings.organizationName} · Tahun ${db.settings.year}`}
        actions={
          <Link
            href="/dashboard/daftar"
            className="inline-flex h-9 items-center gap-1.5 rounded-control bg-ink px-4 text-[13px] font-medium text-card hover:bg-[#332d25]"
          >
            <Plus className="h-4 w-4" strokeWidth={1.5} />
            Daftar qurban baru
          </Link>
        }
      >
        <div className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-3">
            <Card className="p-5">
              <p className="text-[13px] text-ink-secondary">Pendaftaran aktif</p>
              <p className="mt-2 text-[24px] leading-none font-semibold text-ink tabular-nums tracking-[-0.02em]">
                {myRegs.length}
              </p>
              <p className="mt-2 text-[12px] text-ink-muted">
                {myRegs.filter((r) => r.status === "terdaftar").length} sudah lunas QRIS
              </p>
            </Card>
            <Card className="p-5">
              <p className="text-[13px] text-ink-secondary">Hewan selesai disembelih</p>
              <p className="mt-2 text-[24px] leading-none font-semibold text-ink tabular-nums tracking-[-0.02em]">
                {report.metrics.slaughteredAnimals}/{report.metrics.totalAnimals}
              </p>
              <p className="mt-2 text-[12px] text-ink-muted">Status keseluruhan yayasan</p>
            </Card>
            <Card className="p-5">
              <p className="text-[13px] text-ink-secondary">Pembagian warga RT</p>
              <p className="mt-2 text-[24px] leading-none font-semibold text-terracotta tabular-nums tracking-[-0.02em]">
                {report.metrics.distributionPercent}%
              </p>
              <p className="mt-2 text-[12px] text-ink-muted tabular-nums">
                {report.metrics.deliveredPackagesTotal} paket dibagikan door-to-door
              </p>
            </Card>
          </div>

          <Card className="overflow-hidden">
            <div className="flex items-center justify-between border-b border-hairline bg-raised px-6 py-3.5">
              <h2 className="text-[15px] font-medium text-ink">
                Riwayat pendaftaran, request daging & pengantaran
              </h2>
              <Link href="/dashboard/daftar" className="text-[13px] font-medium text-terracotta hover:underline">
                Tambah pendaftaran
              </Link>
            </div>
            {myRegs.length === 0 ? (
              <div className="p-8 text-center space-y-3">
                <p className="text-[14px] text-ink-secondary">
                  Anda belum memiliki pendaftaran qurban pada tahun {db.settings.year}
                </p>
                <Link
                  href="/dashboard/daftar"
                  className="inline-flex h-9 items-center gap-1.5 rounded-control bg-ink px-4 text-[13px] font-medium text-card"
                >
                  Pilih hewan & request daging
                </Link>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-hairline bg-raised/60 text-[12px] text-ink-secondary">
                      <th className="px-6 py-3 font-medium">Kode hewan</th>
                      <th className="px-4 py-3 font-medium">Hewan & atas nama</th>
                      <th className="px-4 py-3 font-medium">Request & alamat</th>
                      <th className="px-4 py-3 font-medium">Status bayar</th>
                      <th className="px-4 py-3 font-medium">Status antar</th>
                      <th className="px-6 py-3 font-medium text-right">Aksi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-hairline text-[13px] tabular-nums">
                    {myRegs.map((reg) => {
                      const animal = db.animals.find((a) => a.id === reg.animalId);
                      const payment = db.payments.find((p) => p.registrationId === reg.id);
                      const slaughter = db.slaughterRecords.find((s) => s.animalId === reg.animalId);
                      const payStatus = payment?.status || "PENDING";
                      const delInfo = DELIVERY_LABEL[reg.deliveryStatus] || DELIVERY_LABEL.BELUM_DIBUNGKUS;
                      return (
                        <tr key={reg.id} className="hover:bg-raised/40">
                          <td className="px-6 py-3.5">
                            <TrackingBadge
                              code={animal?.code || reg.registrationCode}
                              tone={payStatus === "PAID" ? "positive" : "warning"}
                            />
                            <p className="mt-1 text-[11px] text-ink-muted">
                              {slaughter?.stageLabel || "Terjadwal"}
                            </p>
                          </td>
                          <td className="px-4 py-3.5">
                            <p className="font-medium text-ink">
                              {animal?.name} · Bagian {reg.slotNumber}/{animal?.capacity}
                            </p>
                            <p className="text-[12px] text-ink-muted">a.n. {reg.behalfOf}</p>
                          </td>
                          <td className="px-4 py-3.5">
                            <p className="font-medium text-terracotta text-[12px]">
                              Request: {reg.meatPreference}
                            </p>
                            <p className="text-[12px] text-ink-secondary truncate max-w-[240px]">
                              {reg.deliveryAddress}
                            </p>
                          </td>
                          <td className="px-4 py-3.5">
                            <StatusPill
                              label={payStatus}
                              tone={PAYMENT_TONE[payStatus] || "neutral"}
                            />
                          </td>
                          <td className="px-4 py-3.5">
                            <StatusPill label={delInfo.label} tone={delInfo.tone} />
                          </td>
                          <td className="px-6 py-3.5 text-right">
                            {payStatus === "PENDING" && payment ? (
                              <Link
                                href={`/dashboard/pembayaran/${payment.orderId}`}
                                className="inline-flex h-8 items-center rounded-control bg-terracotta px-3 text-[12px] font-medium text-card hover:bg-terracotta-hover"
                              >
                                Bayar QRIS
                              </Link>
                            ) : (
                              <Link
                                href={`/tracking/${animal?.code || ""}`}
                                className="text-[13px] font-medium text-terracotta hover:underline"
                              >
                                Lacak
                              </Link>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </Card>

          <Card className="overflow-hidden">
            <div className="flex items-center justify-between border-b border-hairline bg-raised px-6 py-3.5">
              <h2 className="text-[15px] font-medium text-ink">Pengumuman panitia terbaru</h2>
              <Link href="/dashboard/pengumuman" className="text-[13px] font-medium text-terracotta hover:underline">
                Lihat semua & rekap RT
              </Link>
            </div>
            <div className="p-6 grid gap-4 md:grid-cols-2">
              {report.announcements.slice(0, 2).map((ann) => (
                <div key={ann.id} className="rounded-card border border-hairline bg-raised/50 p-4 space-y-1.5">
                  <StatusPill label={ann.category} tone="accent" />
                  <p className="text-[14px] font-medium text-ink pt-1">{ann.title}</p>
                  <p className="text-[13px] text-ink-secondary">{ann.body}</p>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </DashboardShell>
    );
  }

  // 2. PANITIA DISTRIBUSI VIEW
  const paidRegs = db.registrations.filter((r) => r.status === "terdaftar");
  const notPacked = paidRegs.filter((r) => r.deliveryStatus === "BELUM_DIBUNGKUS");
  const readyTruck = paidRegs.filter((r) => r.deliveryStatus === "SIAP_DIANTAR");
  const deliveredOrders = paidRegs.filter((r) => r.deliveryStatus === "SUDAH_DIANTAR");

  if (user.roleId === "panitia") {
    return (
      <DashboardShell
        user={user}
        title="Operasional panitia distribusi"
        subtitle="Tulis label plastik per hewan dengan spidol, ceklis pengantaran mobil bak, dan catat rekap paket RT"
        actions={
          <Link
            href="/dashboard/pengantaran"
            className="inline-flex h-9 items-center gap-1.5 rounded-control bg-ink px-4 text-[13px] font-medium text-card hover:bg-[#332d25]"
          >
            <Printer className="h-4 w-4" strokeWidth={1.5} />
            Buka daftar packing & antar
          </Link>
        }
      >
        <div className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Card className="p-5">
              <p className="text-[13px] text-ink-secondary">Belum dibungkus</p>
              <p className="mt-2 text-[24px] leading-none font-semibold text-ink tabular-nums tracking-[-0.02em]">
                {notPacked.length}
              </p>
              <p className="mt-2 text-[12px] text-ink-muted">Perlu ditulis spidol</p>
            </Card>
            <Card className="p-5">
              <p className="text-[13px] text-ink-secondary">Siap di mobil bak</p>
              <p className="mt-2 text-[24px] leading-none font-semibold text-terracotta tabular-nums tracking-[-0.02em]">
                {readyTruck.length}
              </p>
              <p className="mt-2 text-[12px] text-ink-muted">Siap diantar ke alamat</p>
            </Card>
            <Card className="p-5">
              <p className="text-[13px] text-ink-secondary">Sudah diterima pekurban</p>
              <p className="mt-2 text-[24px] leading-none font-semibold text-status-positive tabular-nums tracking-[-0.02em]">
                {deliveredOrders.length}/{paidRegs.length}
              </p>
              <p className="mt-2 text-[12px] text-ink-muted">Pesanan selesai</p>
            </Card>
            <Card className="p-5">
              <p className="text-[13px] text-ink-secondary">Paket warga door-to-door</p>
              <p className="mt-2 text-[24px] leading-none font-semibold text-ink tabular-nums tracking-[-0.02em]">
                {report.metrics.deliveredPackagesTotal}
              </p>
              <p className="mt-2 text-[12px] text-ink-muted tabular-nums">
                Target {report.metrics.plannedDistributionPackages} paket
              </p>
            </Card>
          </div>

          <div className="grid gap-6 lg:grid-cols-12 items-start">
            <Card className="lg:col-span-7 overflow-hidden">
              <div className="flex items-center justify-between border-b border-hairline bg-raised px-5 py-3.5">
                <h2 className="text-[15px] font-medium text-ink">Antrean packing & pengantaran</h2>
                <Link href="/dashboard/pengantaran" className="text-[13px] font-medium text-terracotta hover:underline">
                  Kelola & cetak daftar
                </Link>
              </div>
              <div className="divide-y divide-hairline">
                {paidRegs
                  .filter((r) => r.deliveryStatus !== "SUDAH_DIANTAR")
                  .slice(0, 6)
                  .map((r) => {
                    const ani = db.animals.find((a) => a.id === r.animalId);
                    const delInfo = DELIVERY_LABEL[r.deliveryStatus];
                    return (
                      <div key={r.id} className="flex items-center justify-between gap-3 px-5 py-3.5 hover:bg-raised/35">
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="font-mono text-[11px] text-terracotta font-medium">
                              {ani?.code} · Bag {r.slotNumber}
                            </span>
                            <span className="truncate text-[14px] font-medium text-ink">
                              {r.behalfOf}
                            </span>
                          </div>
                          <p className="text-[12px] text-ink-secondary truncate mt-0.5">
                            Request: {r.meatPreference} · {r.deliveryAddress}
                          </p>
                        </div>
                        <StatusPill label={delInfo.label} tone={delInfo.tone} />
                      </div>
                    );
                  })}
              </div>
            </Card>

            <Card className="lg:col-span-5 overflow-hidden">
              <div className="flex items-center justify-between border-b border-hairline bg-raised px-5 py-3.5">
                <h2 className="text-[15px] font-medium text-ink">Rekap paket warga per RT</h2>
                <Link href="/dashboard/pengumuman" className="text-[13px] font-medium text-terracotta hover:underline">
                  Isi rekap RT
                </Link>
              </div>
              <div className="p-5">
                <RtDistributionChart regions={report.regionRecap} />
              </div>
            </Card>
          </div>
        </div>
      </DashboardShell>
    );
  }

  // 3. ADMINISTRATOR VIEW
  const paidPayments = db.payments.filter((p) => p.status === "PAID");
  const totalRevenue = paidPayments.reduce((s, p) => s + p.amount, 0);

  return (
    <DashboardShell
      user={user}
      title="Ringkasan administrator"
      subtitle={`${db.settings.organizationName} · Tahun ${db.settings.year}`}
      actions={
        <Link
          href="/dashboard/pengantaran"
          className="inline-flex h-9 items-center gap-1.5 rounded-control bg-ink px-4 text-[13px] font-medium text-card hover:bg-[#332d25]"
        >
          Daftar packing & pengantaran
          <ArrowRight className="h-4 w-4" strokeWidth={1.5} />
        </Link>
      }
    >
      <div className="space-y-6">
        {/* 4 Stat Cards with balanced typography so large Rupiah amounts never clip */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Card className="p-5 min-w-0">
            <p className="text-[13px] text-ink-secondary">Total dana terverifikasi</p>
            <p className="mt-2 truncate text-[22px] xl:text-[24px] leading-tight font-semibold text-ink tabular-nums tracking-[-0.02em]">
              {formatRupiah(totalRevenue)}
            </p>
            <p className="mt-2 text-[12px] text-ink-muted tabular-nums">
              {paidPayments.length} dari {db.payments.length} transaksi QRIS
            </p>
          </Card>

          <Card className="p-5 min-w-0">
            <p className="text-[13px] text-ink-secondary">Peserta terdaftar</p>
            <p className="mt-2 text-[22px] xl:text-[24px] leading-tight font-semibold text-ink tabular-nums tracking-[-0.02em]">
              {report.metrics.totalParticipants}
            </p>
            <p className="mt-2 text-[12px] text-ink-muted tabular-nums">
              {db.payments.filter((p) => p.status === "PENDING").length} menunggu pembayaran
            </p>
          </Card>

          <Card className="p-5 min-w-0">
            <p className="text-[13px] text-ink-secondary">Pengantaran hak pekurban</p>
            <p className="mt-2 text-[22px] xl:text-[24px] leading-tight font-semibold text-ink tabular-nums tracking-[-0.02em]">
              {deliveredOrders.length}/{paidRegs.length}
            </p>
            <p className="mt-2 text-[12px] text-ink-muted tabular-nums">
              {readyTruck.length} siap di mobil bak
            </p>
          </Card>

          <Card className="p-5 min-w-0">
            <p className="text-[13px] text-ink-secondary">Pembagian warga RT</p>
            <p className="mt-2 text-[22px] xl:text-[24px] leading-tight font-semibold text-terracotta tabular-nums tracking-[-0.02em]">
              {report.metrics.distributionPercent}%
            </p>
            <p className="mt-2 text-[12px] text-ink-muted tabular-nums">
              {report.metrics.deliveredPackagesTotal}/{report.metrics.plannedDistributionPackages} paket
            </p>
          </Card>
        </div>

        {/* Two clear distinct cards with header bands */}
        <div className="grid gap-6 lg:grid-cols-12 items-start">
          <Card className="lg:col-span-7 overflow-hidden">
            <div className="flex items-center justify-between border-b border-hairline bg-raised px-5 py-3.5">
              <h2 className="text-[15px] font-medium text-ink">
                Rekap pembagian door-to-door per RT
              </h2>
              <Link href="/dashboard/pengumuman" className="text-[13px] font-medium text-terracotta hover:underline">
                Kelola pengumuman & RT
              </Link>
            </div>
            <div className="p-5">
              <RtDistributionChart regions={report.regionRecap} />
            </div>
          </Card>

          <Card className="lg:col-span-5 overflow-hidden">
            <div className="flex items-center justify-between border-b border-hairline bg-raised px-5 py-3.5">
              <h2 className="text-[15px] font-medium text-ink">Status hewan</h2>
              <Link href="/dashboard/hewan" className="text-[13px] font-medium text-terracotta hover:underline">
                Kelola hewan
              </Link>
            </div>
            <div className="divide-y divide-hairline">
              {animals.map((ani) => (
                <div key={ani.id} className="flex items-center justify-between gap-3 px-5 py-3 hover:bg-raised/35">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-[12px] font-medium text-terracotta tabular-nums">
                        {ani.code}
                      </span>
                      <span className="text-[12px] text-ink-muted tabular-nums">
                        ({ani.occupiedCount}/{ani.capacity})
                      </span>
                    </div>
                    <p className="truncate text-[13px] font-medium text-ink mt-0.5">{ani.name}</p>
                  </div>
                  <StatusPill
                    label={ani.slaughter?.stageLabel || "Terjadwal"}
                    tone={
                      ani.slaughter && ani.slaughter.stage >= 4
                        ? "positive"
                        : ani.slaughter && ani.slaughter.stage >= 2
                        ? "accent"
                        : "neutral"
                    }
                  />
                </div>
              ))}
            </div>
          </Card>
        </div>

        {/* Recent Orders & Payments Table */}
        <Card className="overflow-hidden">
          <div className="flex items-center justify-between border-b border-hairline bg-raised px-6 py-3.5">
            <h2 className="text-[15px] font-medium text-ink">Pesanan & pembayaran QRIS terbaru</h2>
            <Link href="/dashboard/pengantaran" className="text-[13px] font-medium text-terracotta hover:underline">
              Lihat daftar antar
            </Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-hairline bg-raised/60 text-[12px] text-ink-secondary">
                  <th className="px-6 py-3 font-medium">Order ID</th>
                  <th className="px-4 py-3 font-medium">Shohibul Qurban</th>
                  <th className="px-4 py-3 font-medium">Hewan & request</th>
                  <th className="px-4 py-3 font-medium text-right">Nominal</th>
                  <th className="px-4 py-3 font-medium">Bayar</th>
                  <th className="px-6 py-3 font-medium text-right">Tanggal</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-hairline text-[13px] tabular-nums">
                {db.payments
                  .slice()
                  .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
                  .slice(0, 8)
                  .map((pay) => {
                    const reg = db.registrations.find((r) => r.id === pay.registrationId);
                    const ani = reg ? db.animals.find((a) => a.id === reg.animalId) : null;
                    return (
                      <tr key={pay.id} className="hover:bg-raised/40">
                        <td className="px-6 py-3 font-mono text-[12px] text-ink">{pay.orderId}</td>
                        <td className="px-4 py-3">
                          <p className="font-medium text-ink">{reg?.behalfOf}</p>
                          <p className="text-[12px] text-ink-muted">{reg?.phone}</p>
                        </td>
                        <td className="px-4 py-3">
                          <p className="text-ink-secondary">
                            {ani?.code} · Bag {reg?.slotNumber}/{ani?.capacity}
                          </p>
                          <p className="text-[12px] text-terracotta">
                            Request: {reg?.meatPreference}
                          </p>
                        </td>
                        <td className="px-4 py-3 text-right font-mono text-ink">
                          {formatRupiah(pay.amount)}
                        </td>
                        <td className="px-4 py-3">
                          <StatusPill
                            label={pay.status}
                            tone={PAYMENT_TONE[pay.status] || "neutral"}
                          />
                        </td>
                        <td className="px-6 py-3 text-right text-ink-muted">
                          {formatDateShort(pay.createdAt)}
                        </td>
                      </tr>
                    );
                  })}
              </tbody>
            </table>
          </div>
        </Card>
      </div>
    </DashboardShell>
  );
}

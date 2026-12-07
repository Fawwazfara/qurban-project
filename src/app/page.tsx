import Link from "next/link";
import {
  ArrowRight,
  Check,
  Mail,
  MapPin,
  Phone,
  Scale,
  Search,
  ShieldCheck,
  Users,
} from "lucide-react";
import { BrandMark } from "@/components/brand-mark";
import { FaqList } from "@/components/faq-list";
import { IbrahimStory } from "@/components/ibrahim-story";
import { PublicNav } from "@/components/public-nav";
import { RtDistributionChart } from "@/components/rt-distribution-chart";
import { Card, StatusPill, TrackingBadge } from "@/components/ui/primitives";
import { getCurrentPublicUser } from "@/lib/server-auth";
import {
  buildPublicTransparencyReport,
  computeAnimalSlotSummary,
  getDbState,
} from "@/lib/data";
import { formatRupiah } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function LandingPage() {
  const db = await getDbState();
  const user = await getCurrentPublicUser();
  const report = buildPublicTransparencyReport(db);
  const animals = db.animals.map((a) => computeAnimalSlotSummary(db, a));
  const featuredCow = animals.find((a) => a.code === "QBR-2027-0001") || animals[0];

  return (
    <div className="min-h-screen bg-canvas text-ink">
      <PublicNav isLoggedIn={Boolean(user)} />

      {/* 1. Hero Section — Asymmetric split with gouache painting + live slot ledger below */}
      <section className="border-b border-hairline bg-canvas">
        <div className="mx-auto max-w-[1280px] px-6 pt-12 pb-16 md:px-8 md:pt-16 md:pb-20">
          <div className="grid gap-8 lg:grid-cols-12 lg:items-center">
            {/* Left column copy */}
            <div className="lg:col-span-6 animate-rise">
              <p className="text-[13px] font-medium text-terracotta mb-4">
                {report.organization.name} · Musim Qurban {report.organization.year}
              </p>
              <h1 className="font-serif text-[38px] sm:text-[46px] lg:text-[54px] leading-[1.06] tracking-[-0.025em] font-normal text-ink">
                Pencatatan qurban dari niat hingga daging tiba di rumah warga
              </h1>
              <p className="mt-5 max-w-[34rem] text-[17px] leading-[1.6] text-ink-secondary font-normal">
                Pilih hewan atau bagian patungan sapi, lunasi melalui QRIS, lalu pantau tujuh tahap penyembelihan dan rekap distribusi tiap RT secara terbuka
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3">
                <Link
                  href={user ? "/dashboard/daftar" : "/register"}
                  className="inline-flex h-11 items-center gap-2 rounded-control bg-ink px-5 text-[15px] font-medium text-card shadow-subtle hover:bg-[#332d25] transition-colors duration-150 ease-unslop"
                >
                  Daftar qurban
                  <ArrowRight className="h-4 w-4" strokeWidth={1.5} />
                </Link>
                <Link
                  href="/transparansi"
                  className="inline-flex h-11 items-center gap-2 rounded-control border border-hairline-strong bg-raised px-5 text-[15px] font-medium text-ink hover:bg-[#e7dfd2] transition-colors duration-150 ease-unslop"
                >
                  Lihat laporan publik
                </Link>
              </div>
            </div>

            {/* Right column gouache visual — cleanly contained and blended on all edges */}
            <div className="lg:col-span-6 animate-rise">
              <div className="relative aspect-[16/10] w-full overflow-hidden rounded-panel">
                <img
                  src="/images/hero-veranda-gouache.webp"
                  alt="Lukisan suasana serambi masjid pada pagi hari"
                  width={1280}
                  height={720}
                  className="h-full w-full object-cover object-right"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0"
                  style={{
                    background:
                      "linear-gradient(to right, #F7F4EE 0%, rgba(247,244,238,0) 26%), linear-gradient(to left, #F7F4EE 0%, rgba(247,244,238,0) 14%), linear-gradient(to bottom, #F7F4EE 0%, rgba(247,244,238,0) 16%, rgba(247,244,238,0) 80%, #F7F4EE 100%)",
                  }}
                />
              </div>
            </div>
          </div>

          {/* Live Product Preview rising at bottom edge — shows real cow slot ledger */}
          {featuredCow && (
            <div className="relative z-10 mt-12 md:mt-16 rounded-panel border border-hairline-strong bg-card p-5 md:p-6 shadow-floating animate-rise">
              <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between border-b border-hairline pb-4">
                <div className="flex flex-wrap items-center gap-3">
                  <TrackingBadge code={featuredCow.code} tone="accent" />
                  <div>
                    <p className="text-[15px] font-medium text-ink">{featuredCow.name}</p>
                    <p className="text-[13px] text-ink-muted tabular-nums">
                      Bobot {featuredCow.weightKg} kg · {formatRupiah(featuredCow.pricePerSlot)} per bagian
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <div className="text-left md:text-right">
                    <p className="text-[12px] text-ink-muted">Ketersediaan bagian</p>
                    <p className="font-mono text-[15px] font-medium text-ink tabular-nums">
                      {featuredCow.availableSlots}/{featuredCow.capacity} slot tersedia
                    </p>
                  </div>
                  <Link
                    href={`/tracking/${featuredCow.code}`}
                    className="inline-flex h-9 items-center gap-1.5 rounded-control border border-hairline-strong bg-raised px-3.5 text-[13px] font-medium text-ink hover:bg-[#e7dfd2] transition-colors duration-150 ease-unslop"
                  >
                    Lacak progres
                  </Link>
                </div>
              </div>

              <div className="mt-4 grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2.5">
                {featuredCow.slots.map((slot) => (
                  <div
                    key={slot.slotNumber}
                    className={`rounded-control border p-3 ${
                      slot.isOccupied
                        ? "border-hairline bg-canvas"
                        : "border-terracotta/30 bg-terracotta-soft/45"
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="font-mono text-[11px] text-ink-muted tabular-nums">
                        Bagian 0{slot.slotNumber}
                      </span>
                      {slot.isOccupied ? (
                        <Check className="h-3.5 w-3.5 text-status-positive" strokeWidth={1.75} />
                      ) : (
                        <span className="h-1.5 w-1.5 rounded-full bg-terracotta" />
                      )}
                    </div>
                    <p className="truncate text-[13px] font-medium text-ink">
                      {slot.isOccupied ? slot.behalfOf : "Tersedia"}
                    </p>
                    <p className="text-[11px] text-ink-muted mt-0.5">
                      {slot.isOccupied
                        ? slot.paymentStatus === "PAID"
                          ? "Lunas QRIS"
                          : "Menunggu bayar"
                        : formatRupiah(featuredCow.pricePerSlot)}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* 2. Informasi Organisasi & Program Qurban */}
      <section className="mx-auto max-w-[1280px] px-6 py-16 md:px-8 md:py-24">
        <div className="grid gap-10 lg:grid-cols-12 lg:items-start">
          <div className="lg:col-span-5 space-y-4">
            <p className="text-[13px] font-medium text-terracotta">Tentang penyelenggara</p>
            <h2 className="font-serif text-[32px] leading-[1.15] tracking-[-0.02em] font-normal text-ink">
              Dikelola langsung oleh panitia masjid untuk jamaah dan warga sekitar
            </h2>
            <p className="text-[15px] leading-[1.6] text-ink-secondary">
              {report.organization.subtitle} memastikan setiap hewan memenuhi syarat usia dan kesehatan, pembayaran tercatat otomatis, dan daging disalurkan tepat sasaran dari rumah ke rumah per wilayah RT/RW
            </p>
          </div>

          <div className="lg:col-span-7 grid gap-4 sm:grid-cols-3">
            <Card className="p-5 space-y-2.5">
              <Users className="h-4 w-4 text-ink-muted" strokeWidth={1.5} />
              <p className="text-[15px] font-medium text-ink">Patungan 7 bagian</p>
              <p className="text-[13px] leading-[1.55] text-ink-secondary">
                Satu ekor sapi dibagi rata maksimal tujuh peserta dengan penguncian slot agar tidak terjadi pemesanan ganda
              </p>
            </Card>
            <Card className="p-5 space-y-2.5">
              <Scale className="h-4 w-4 text-ink-muted" strokeWidth={1.5} />
              <p className="text-[15px] font-medium text-ink">Kambing & domba</p>
              <p className="text-[13px] leading-[1.55] text-ink-secondary">
                Satu ekor diperuntukkan bagi satu shohibul qurban lengkap dengan penimbangan bobot dan surat sehat
              </p>
            </Card>
            <Card className="p-5 space-y-2.5">
              <ShieldCheck className="h-4 w-4 text-ink-muted" strokeWidth={1.5} />
              <p className="text-[15px] font-medium text-ink">Audit terbuka</p>
              <p className="text-[13px] leading-[1.55] text-ink-secondary">
                Rekap daging dan paket per RT tersedia untuk publik sementara identitas penerima tetap terlindungi
              </p>
            </Card>
          </div>
        </div>
      </section>

      {/* 3. Katalog Hewan Qurban */}
      <section id="katalog" className="border-t border-hairline bg-card/45">
        <div className="mx-auto max-w-[1280px] px-6 py-16 md:px-8 md:py-24">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between mb-10">
            <div>
              <p className="text-[13px] font-medium text-terracotta mb-2">Katalog hewan {report.organization.year}</p>
              <h2 className="font-serif text-[32px] leading-[1.15] tracking-[-0.02em] font-normal text-ink">
                Pilihan hewan siap qurban
              </h2>
            </div>
            <Link
              href={user ? "/dashboard/daftar" : "/register"}
              className="inline-flex items-center gap-1.5 text-[14px] font-medium text-terracotta hover:text-terracotta-hover"
            >
              Pilih slot di dashboard peserta
              <ArrowRight className="h-4 w-4" strokeWidth={1.5} />
            </Link>
          </div>

          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {animals.map((animal) => {
              const isAvailable = animal.availableSlots > 0;
              return (
                <Card key={animal.id} className="overflow-hidden flex flex-col">
                  <div className="border-b border-hairline bg-card px-5 pt-4 pb-3 flex items-center justify-between">
                    <TrackingBadge
                      code={animal.code}
                      tone={isAvailable ? "accent" : "positive"}
                    />
                    <StatusPill
                      label={
                        isAvailable
                          ? animal.species === "sapi"
                            ? `${animal.availableSlots}/${animal.capacity} slot tersisa`
                            : "Tersedia"
                          : animal.slaughter?.stageLabel || "Terpenuhi"
                      }
                      tone={isAvailable ? "accent" : "positive"}
                    />
                  </div>

                  <div className="aspect-[16/10] w-full overflow-hidden bg-raised">
                    <img
                      src={animal.photoUrl}
                      alt={animal.name}
                      width={640}
                      height={400}
                      className="h-full w-full object-cover"
                    />
                  </div>

                  <div className="p-5 flex-1 flex flex-col justify-between gap-4 border-t border-hairline">
                    <div>
                      <div className="flex items-baseline justify-between gap-2">
                        <h3 className="text-[16px] font-medium text-ink">{animal.name}</h3>
                        <span className="text-[12px] text-ink-muted capitalize">{animal.species}</span>
                      </div>
                      <p className="mt-1 text-[13px] text-ink-secondary tabular-nums">
                        Berat {animal.weightKg} kg · Usia {animal.ageMonths} bulan
                      </p>
                      <p className="mt-1 text-[12px] text-ink-muted">{animal.healthStatus}</p>
                    </div>

                    <div className="flex items-end justify-between border-t border-hairline pt-4">
                      <div>
                        <p className="text-[12px] text-ink-muted">
                          {animal.capacity > 1 ? "Per bagian (1/7 sapi)" : "Harga penuh"}
                        </p>
                        <p className="font-mono text-[18px] font-medium text-ink tabular-nums">
                          {formatRupiah(animal.pricePerSlot)}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <Link
                          href={`/tracking/${animal.code}`}
                          className="inline-flex h-8 items-center rounded-control border border-hairline-strong bg-raised px-3 text-[13px] text-ink hover:bg-[#e7dfd2] transition-colors duration-150 ease-unslop"
                        >
                          Lacak
                        </Link>
                        {isAvailable && (
                          <Link
                            href={user ? `/dashboard/daftar?animal=${animal.id}` : "/register"}
                            className="inline-flex h-8 items-center rounded-control bg-ink px-3 text-[13px] font-medium text-card hover:bg-[#332d25] transition-colors duration-150 ease-unslop"
                          >
                            Pilih
                          </Link>
                        )}
                      </div>
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>
        </div>
      </section>

      {/* 4. Sejarah, Makna Ibadah Qurban & Animasi Ilustrasi Nabi Ibrahim AS & Nabi Ismail AS */}
      <section id="sejarah" className="border-t border-hairline">
        <div className="mx-auto max-w-[1280px] px-6 py-16 md:px-8 md:py-24 space-y-8">
          <div className="max-w-[680px]">
            <p className="text-[13px] font-medium text-terracotta mb-2">Sejarah & makna ibadah qurban</p>
            <h2 className="font-serif text-[32px] leading-[1.15] tracking-[-0.02em] font-normal text-ink">
              Keteladanan Nabi Ibrahim AS dan Nabi Ismail AS
            </h2>
            <p className="mt-3 text-[15px] leading-[1.6] text-ink-secondary">
              Ibadah qurban berakar dari ketaatan tanpa syarat serta kepedulian terhadap sesama. Telusuri empat babak kisah penyariatannya di bawah ini
            </p>
          </div>

          <IbrahimStory />
        </div>
      </section>

      {/* 5. Statistik Kegiatan & Laporan Distribusi Publik */}
      <section className="border-t border-hairline bg-card/45">
        <div className="mx-auto max-w-[1280px] px-6 py-16 md:px-8 md:py-24 space-y-10">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-[13px] font-medium text-terracotta mb-2">Transparansi publik</p>
              <h2 className="font-serif text-[32px] leading-[1.15] tracking-[-0.02em] font-normal text-ink">
                Rekap pelaksanaan dan penyaluran daging
              </h2>
            </div>
            <Link
              href="/tracking"
              className="inline-flex h-9 items-center gap-2 rounded-control border border-hairline-strong bg-card px-4 text-[13px] font-medium text-ink hover:bg-raised transition-colors duration-150 ease-unslop"
            >
              <Search className="h-4 w-4 text-ink-muted" strokeWidth={1.5} />
              Cari kode pelacakan hewan
            </Link>
          </div>

          {/* 4 compact stat cards sharing one height — numbers only */}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Card className="p-5">
              <p className="text-[13px] text-ink-muted">Total hewan tercatat</p>
              <p className="mt-2 font-mono text-[30px] leading-none font-medium text-ink tabular-nums">
                {report.metrics.totalAnimals}
              </p>
              <p className="mt-2 text-[12px] text-ink-secondary tabular-nums">
                {report.metrics.slaughteredAnimals} telah disembelih
              </p>
            </Card>
            <Card className="p-5">
              <p className="text-[13px] text-ink-muted">Peserta terdaftar</p>
              <p className="mt-2 font-mono text-[30px] leading-none font-medium text-ink tabular-nums">
                {report.metrics.totalParticipants}
              </p>
              <p className="mt-2 text-[12px] text-ink-secondary">Terverifikasi lunas QRIS</p>
            </Card>
            <Card className="p-5">
              <p className="text-[13px] text-ink-muted">Pesanan pekurban diantar</p>
              <p className="mt-2 font-mono text-[30px] leading-none font-medium text-ink tabular-nums">
                {report.metrics.deliveredOrders}/{report.metrics.totalParticipants}
              </p>
              <p className="mt-2 text-[12px] text-ink-secondary">
                Hak shohibul qurban
              </p>
            </Card>
            <Card className="p-5">
              <p className="text-[13px] text-ink-muted">Penyaluran warga RT</p>
              <p className="mt-2 font-mono text-[30px] leading-none font-medium text-terracotta tabular-nums">
                {report.metrics.distributionPercent}%
              </p>
              <p className="mt-2 text-[12px] text-ink-secondary tabular-nums">
                {report.metrics.deliveredPackagesTotal} dari {report.metrics.plannedDistributionPackages} paket
              </p>
            </Card>
          </div>

          {/* Varied widths: wide chart + narrow RT recap table */}
          <div className="grid gap-6 lg:grid-cols-12">
            <Card className="lg:col-span-7 p-6">
              <h3 className="text-[16px] font-medium text-ink mb-4">
                Progres penyaluran per wilayah RT/RW
              </h3>
              <RtDistributionChart regions={report.regionRecap} />
            </Card>

            <Card className="lg:col-span-5 overflow-hidden">
              <div className="border-b border-hairline px-5 py-4">
                <h3 className="text-[16px] font-medium text-ink">Rekap paket warga per RT</h3>
                <p className="text-[12px] text-ink-muted mt-0.5">
                  Pembagian door-to-door setelah pesanan peserta diantar
                </p>
              </div>
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-hairline bg-canvas text-[12px] text-ink-muted">
                    <th className="px-5 py-2.5 font-medium">Wilayah</th>
                    <th className="px-4 py-2.5 font-medium">Koordinator</th>
                    <th className="px-5 py-2.5 font-medium text-right">Paket dibagikan</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-hairline text-[13px] tabular-nums">
                  {report.regionRecap.map((row) => (
                    <tr key={row.regionId}>
                      <td className="px-5 py-2.5 font-mono text-[12px] text-ink">{row.label}</td>
                      <td className="px-4 py-2.5 text-ink-secondary">{row.coordinatorName || "-"}</td>
                      <td className="px-5 py-2.5 text-right font-medium text-ink">
                        {row.deliveredPackages}/{row.totalPackages}
                      </td>
                    </tr>
                  ))}
                  <tr className="bg-canvas font-medium">
                    <td className="px-5 py-3 text-ink" colSpan={2}>Total keseluruhan</td>
                    <td className="px-5 py-3 text-right text-terracotta">
                      {report.metrics.deliveredPackagesTotal}/{report.metrics.plannedDistributionPackages}
                    </td>
                  </tr>
                </tbody>
              </table>
            </Card>
          </div>
        </div>
      </section>

      {/* 6. Pengumuman Panitia */}
      <section className="border-t border-hairline">
        <div className="mx-auto max-w-[1280px] px-6 py-16 md:px-8 md:py-20 space-y-6">
          <div>
            <p className="text-[13px] font-medium text-terracotta mb-2">Pengumuman resmi panitia</p>
            <h2 className="font-serif text-[28px] leading-[1.15] tracking-[-0.02em] font-normal text-ink">
              Informasi pelaksanaan dan pengantaran terbaru
            </h2>
          </div>

          <div className="grid gap-4 md:grid-cols-3">
            {report.announcements.slice(0, 3).map((ann) => (
              <Card key={ann.id} className="p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <StatusPill
                    label={ann.category}
                    tone={ann.category === "Distribusi" ? "accent" : "neutral"}
                  />
                </div>
                <p className="text-[15px] font-medium text-ink">{ann.title}</p>
                <p className="text-[13px] leading-[1.55] text-ink-secondary">{ann.body}</p>
                <p className="text-[12px] text-ink-muted pt-1">Oleh {ann.authorName}</p>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* 7. FAQ & Kontak */}
      <section id="faq" className="border-t border-hairline bg-card/45">
        <div className="mx-auto max-w-[1280px] px-6 py-16 md:px-8 md:py-24">
          <div className="grid gap-10 lg:grid-cols-12">
            <div className="lg:col-span-5 space-y-6">
              <div>
                <p className="text-[13px] font-medium text-terracotta mb-2">Pertanyaan umum & sekretariat</p>
                <h2 className="font-serif text-[32px] leading-[1.15] tracking-[-0.02em] font-normal text-ink">
                  Informasi panitia dan layanan jamaah
                </h2>
              </div>

              <Card className="p-6 space-y-4">
                <div className="flex items-start gap-3">
                  <MapPin className="h-4 w-4 text-ink-muted mt-0.5 shrink-0" strokeWidth={1.5} />
                  <div>
                    <p className="text-[13px] font-medium text-ink">Lokasi penyembelihan</p>
                    <p className="text-[13px] text-ink-secondary mt-0.5">{report.organization.location}</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Phone className="h-4 w-4 text-ink-muted mt-0.5 shrink-0" strokeWidth={1.5} />
                  <div>
                    <p className="text-[13px] font-medium text-ink">Telepon sekretariat</p>
                    <p className="font-mono text-[13px] text-ink-secondary mt-0.5 tabular-nums">
                      {report.organization.contactPhone}
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Mail className="h-4 w-4 text-ink-muted mt-0.5 shrink-0" strokeWidth={1.5} />
                  <div>
                    <p className="text-[13px] font-medium text-ink">Surel panitia</p>
                    <p className="text-[13px] text-ink-secondary mt-0.5">
                      {report.organization.contactEmail}
                    </p>
                  </div>
                </div>
              </Card>
            </div>

            <div className="lg:col-span-7">
              <FaqList />
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-hairline bg-canvas">
        <div className="mx-auto flex max-w-[1280px] flex-col gap-4 px-6 py-8 md:flex-row md:items-center md:justify-between md:px-8">
          <div className="flex items-center gap-4">
            <BrandMark href="/" />
            <span className="text-[13px] text-ink-muted">
              {report.organization.name}
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-6 text-[13px] text-ink-secondary">
            <Link href="/transparansi" className="hover:text-ink">
              Transparansi publik
            </Link>
            <Link href="/tracking" className="hover:text-ink">
              Lacak hewan
            </Link>
            <Link href="/login" className="hover:text-ink">
              Portal panitia & peserta
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}


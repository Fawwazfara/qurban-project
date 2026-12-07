import Link from "next/link";
import { ArrowLeft, Check } from "lucide-react";
import { PublicNav } from "@/components/public-nav";
import { Card, StatusPill, TrackingBadge } from "@/components/ui/primitives";
import { getCurrentPublicUser } from "@/lib/server-auth";
import { computeAnimalSlotSummary, getDbState } from "@/lib/data";
import { SLAUGHTER_STAGES } from "@/lib/types";
import { formatDateTime } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function TrackingDetailPage({
  params,
}: {
  params: Promise<{ code: string }>;
}) {
  const { code } = await params;
  const decoded = decodeURIComponent(code).trim();
  const db = await getDbState();
  const user = await getCurrentPublicUser();
  const animal = db.animals.find(
    (a) => a.code.toLowerCase() === decoded.toLowerCase() || a.id === decoded
  );

  if (!animal) {
    return (
      <div className="min-h-screen bg-canvas text-ink">
        <PublicNav isLoggedIn={Boolean(user)} />
        <main className="mx-auto max-w-[760px] px-6 py-16">
          <Card className="p-8 space-y-4">
            <h1 className="font-serif text-[28px] text-ink">Kode pelacakan tidak ditemukan</h1>
            <p className="text-[14px] text-ink-secondary">
              Pastikan kode hewan sesuai dengan catatan panitia, misalnya <span className="font-mono">QBR-2027-0001</span>
            </p>
            <Link
              href="/tracking"
              className="inline-flex h-9 items-center gap-2 rounded-control bg-ink px-4 text-[13px] font-medium text-card"
            >
              <ArrowLeft className="h-4 w-4" strokeWidth={1.5} />
              Cari kode lain
            </Link>
          </Card>
        </main>
      </div>
    );
  }

  const summary = computeAnimalSlotSummary(db, animal);
  const currentStage = summary.slaughter?.stage || 1;

  return (
    <div className="min-h-screen bg-canvas text-ink">
      <PublicNav isLoggedIn={Boolean(user)} />

      <main className="mx-auto max-w-[920px] px-6 py-12 space-y-8">
        <Link
          href="/tracking"
          className="inline-flex items-center gap-1.5 text-[13px] text-ink-secondary hover:text-ink"
        >
          <ArrowLeft className="h-4 w-4" strokeWidth={1.5} />
          Kembali ke pencarian
        </Link>

        <Card className="p-6 md:p-8 space-y-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between border-b border-hairline pb-6">
            <div className="space-y-2">
              <TrackingBadge code={summary.code} tone="accent" />
              <h1 className="font-serif text-[30px] leading-[1.15] font-normal text-ink">
                {summary.name}
              </h1>
              <p className="text-[14px] text-ink-secondary tabular-nums capitalize">
                {summary.species} · Bobot {summary.weightKg} kg · Usia {summary.ageMonths} bulan
              </p>
            </div>
            <StatusPill
              label={`Tahap ${currentStage}/4 · ${summary.slaughter?.stageLabel || SLAUGHTER_STAGES[0].label}`}
              tone={currentStage >= 4 ? "positive" : "accent"}
            />
          </div>

          <div className="space-y-3">
            <h2 className="text-[15px] font-medium text-ink">Status pelaksanaan qurban</h2>
            <div className="divide-y divide-hairline rounded-card border border-hairline bg-canvas">
              {SLAUGHTER_STAGES.map((st) => {
                const done = st.stage <= currentStage;
                const isCurrent = st.stage === currentStage;
                return (
                  <div
                    key={st.stage}
                    className={`flex items-start gap-4 px-5 py-3.5 ${
                      isCurrent ? "bg-terracotta-soft/35" : ""
                    }`}
                  >
                    <div
                      className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border font-mono text-[12px] tabular-nums ${
                        done
                          ? "border-status-positive bg-status-positiveBg text-status-positive"
                          : "border-hairline-strong bg-card text-ink-muted"
                      }`}
                    >
                      {done ? <Check className="h-3.5 w-3.5" strokeWidth={2} /> : st.stage}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className={`text-[14px] font-medium ${done ? "text-ink" : "text-ink-muted"}`}>
                        {st.label}
                      </p>
                      <p className="text-[12px] text-ink-secondary mt-0.5">{st.description}</p>
                    </div>
                    {isCurrent && (
                      <span className="font-mono text-[11px] text-terracotta shrink-0">Saat ini</span>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {summary.slaughter && (
            <div className="grid gap-4 sm:grid-cols-3 rounded-card border border-hairline bg-canvas p-5 tabular-nums">
              <div>
                <p className="text-[12px] text-ink-muted">Jadwal / waktu</p>
                <p className="mt-1 text-[13px] font-medium text-ink">
                  {formatDateTime(summary.slaughter.slaughterDate)}
                </p>
              </div>
              <div>
                <p className="text-[12px] text-ink-muted">Lokasi</p>
                <p className="mt-1 text-[13px] font-medium text-ink">{summary.slaughter.location}</p>
              </div>
              <div>
                <p className="text-[12px] text-ink-muted">Koordinator</p>
                <p className="mt-1 text-[13px] font-medium text-ink">{summary.slaughter.officerName}</p>
              </div>
            </div>
          )}
        </Card>
      </main>
    </div>
  );
}

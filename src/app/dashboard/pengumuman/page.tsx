import { redirect } from "next/navigation";
import { DashboardShell } from "@/components/dashboard-shell";
import { PengumumanClient } from "@/components/pengumuman-client";
import { getCurrentPublicUser } from "@/lib/server-auth";
import { buildPublicTransparencyReport, getDbState } from "@/lib/data";

export const dynamic = "force-dynamic";

export default async function PengumumanPage() {
  const user = await getCurrentPublicUser();
  if (!user) redirect("/login");

  const db = await getDbState();
  const report = buildPublicTransparencyReport(db);
  const canEdit = user.roleId === "admin" || user.roleId === "panitia";

  return (
    <DashboardShell
      user={user}
      title="Pengumuman & rekap distribusi RT"
      subtitle="Informasi kegiatan panitia dan ringkasan total paket door-to-door per wilayah RT/RW"
    >
      <PengumumanClient
        initialAnnouncements={report.announcements}
        initialRegions={report.regionRecap}
        metrics={report.metrics}
        canEdit={canEdit}
      />
    </DashboardShell>
  );
}


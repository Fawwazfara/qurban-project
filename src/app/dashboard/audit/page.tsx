import { redirect } from "next/navigation";
import { DashboardShell } from "@/components/dashboard-shell";
import { AuditSettingsClient } from "@/components/audit-settings-client";
import { getCurrentPublicUser } from "@/lib/server-auth";
import { getDbState } from "@/lib/data";

export const dynamic = "force-dynamic";

export default async function AuditPage() {
  const user = await getCurrentPublicUser();
  if (!user) redirect("/login");
  if (user.roleId !== "admin") redirect("/dashboard");

  const db = await getDbState();

  return (
    <DashboardShell
      user={user}
      title="Log audit & pengaturan"
      subtitle="Riwayat perubahan data pembayaran, penyembelihan, distribusi, serta konfigurasi organisasi"
    >
      <AuditSettingsClient
        logs={db.auditLogs}
        settings={db.settings}
        isAdmin={user.roleId === "admin"}
      />
    </DashboardShell>
  );
}


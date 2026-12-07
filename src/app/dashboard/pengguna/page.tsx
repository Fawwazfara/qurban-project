import { redirect } from "next/navigation";
import { DashboardShell } from "@/components/dashboard-shell";
import { PenggunaClient } from "@/components/pengguna-client";
import { toPublicProfile } from "@/lib/auth";
import { getCurrentPublicUser } from "@/lib/server-auth";
import { getDbState } from "@/lib/data";

export const dynamic = "force-dynamic";

export default async function PenggunaPage() {
  const user = await getCurrentPublicUser();
  if (!user) redirect("/login");
  if (user.roleId !== "admin") redirect("/dashboard");

  const db = await getDbState();

  return (
    <DashboardShell
      user={user}
      title="Manajemen akun & wilayah RT/RW"
      subtitle="Buat akun panitia baru, kelola hak akses pengguna, dan tambah wilayah distribusi"
    >
      <PenggunaClient
        initialUsers={db.profiles.map(toPublicProfile)}
        initialRegions={db.regions}
        currentAdminId={user.id}
      />
    </DashboardShell>
  );
}


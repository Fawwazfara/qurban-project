import { redirect } from "next/navigation";
import { DashboardShell } from "@/components/dashboard-shell";
import { ProfileClient } from "@/components/profile-client";
import { getCurrentPublicUser } from "@/lib/server-auth";

export const dynamic = "force-dynamic";

export default async function ProfilePage() {
  const user = await getCurrentPublicUser();
  if (!user) redirect("/login");

  return (
    <DashboardShell user={user} title="Profil pengguna" subtitle="Kelola identitas kontak Anda">
      <ProfileClient user={user} />
    </DashboardShell>
  );
}


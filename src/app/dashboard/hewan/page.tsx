import { redirect } from "next/navigation";
import { DashboardShell } from "@/components/dashboard-shell";
import { HewanManagerClient } from "@/components/hewan-manager-client";
import { getCurrentPublicUser } from "@/lib/server-auth";
import { computeAnimalSlotSummary, getDbState } from "@/lib/data";

export const dynamic = "force-dynamic";

export default async function HewanPage() {
  const user = await getCurrentPublicUser();
  if (!user) redirect("/login");
  if (user.roleId !== "admin") redirect("/dashboard");

  const db = await getDbState();
  const animals = db.animals.map((a) => computeAnimalSlotSummary(db, a));

  return (
    <DashboardShell
      user={user}
      title="Data hewan & status pelaksanaan"
      subtitle="Kelola katalog sapi patungan, kambing, domba, serta perbarui status 4 tahap untuk informasi peserta"
    >
      <HewanManagerClient initialAnimals={animals} />
    </DashboardShell>
  );
}

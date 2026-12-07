import { redirect } from "next/navigation";
import { DashboardShell } from "@/components/dashboard-shell";
import { DaftarQurbanClient } from "@/components/daftar-qurban-client";
import { getCurrentPublicUser } from "@/lib/server-auth";
import { computeAnimalSlotSummary, getDbState } from "@/lib/data";

export const dynamic = "force-dynamic";

export default async function DaftarQurbanPage({
  searchParams,
}: {
  searchParams: Promise<{ animal?: string }>;
}) {
  const user = await getCurrentPublicUser();
  if (!user) redirect("/login");
  if (user.roleId !== "peserta") redirect("/dashboard");

  const { animal } = await searchParams;
  const db = await getDbState();
  const animals = db.animals.map((a) => computeAnimalSlotSummary(db, a));

  return (
    <DashboardShell
      user={user}
      title="Pendaftaran & request bagian daging"
      subtitle="Pilih hewan atau bagian sapi, tulis permintaan potongan daging, dan alamat pengantaran"
    >
      <DaftarQurbanClient
        animals={animals}
        defaultBehalfOf={user.fullName}
        defaultPhone={user.phone}
        defaultAddress={user.address}
        initialAnimalId={animal}
      />
    </DashboardShell>
  );
}

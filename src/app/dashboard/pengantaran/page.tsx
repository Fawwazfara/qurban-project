import { redirect } from "next/navigation";
import { DashboardShell } from "@/components/dashboard-shell";
import { PengantaranClient } from "@/components/pengantaran-client";
import { getCurrentPublicUser } from "@/lib/server-auth";
import { getDbState } from "@/lib/data";

export const dynamic = "force-dynamic";

export default async function PengantaranPage() {
  const user = await getCurrentPublicUser();
  if (!user) redirect("/login");
  if (user.roleId === "peserta") redirect("/dashboard");

  const db = await getDbState();

  const animals = db.animals.map((a) => ({
    id: a.id,
    code: a.code,
    name: a.name,
    species: a.species,
    capacity: a.capacity,
  }));

  const orders = db.registrations
    .filter((r) => r.status === "terdaftar")
    .map((r) => {
      const animal = db.animals.find((a) => a.id === r.animalId);
      return {
        id: r.id,
        registrationCode: r.registrationCode,
        animalId: r.animalId,
        animalCode: animal?.code || "-",
        animalName: animal?.name || "-",
        capacity: animal?.capacity || 1,
        slotNumber: r.slotNumber,
        behalfOf: r.behalfOf,
        meatPreference: r.meatPreference,
        requestNotes: r.requestNotes,
        deliveryOption: r.deliveryOption,
        deliveryAddress: r.deliveryAddress,
        phone: r.phone,
        deliveryStatus: r.deliveryStatus,
        deliveredAt: r.deliveredAt,
        deliveredBy: r.deliveredBy,
      };
    })
    .sort((a, b) => a.animalCode.localeCompare(b.animalCode) || a.slotNumber - b.slotNumber);

  return (
    <DashboardShell
      user={user}
      title="Packing spidol & pengantaran mobil bak"
      subtitle="Daftar nama shohibul qurban, request bagian daging, alamat antar, dan ceklis serah terima per hewan"
    >
      <PengantaranClient animals={animals} initialOrders={orders} />
    </DashboardShell>
  );
}


import { NextResponse } from "next/server";
import { computeAnimalSlotSummary, getDbState } from "@/lib/data";
import { SLAUGHTER_STAGES } from "@/lib/types";

export async function GET(
  _request: Request,
  context: { params: Promise<{ code: string }> }
) {
  const { code } = await context.params;
  const db = await getDbState();
  const animal = db.animals.find(
    (a) => a.code.toLowerCase() === code.trim().toLowerCase() || a.id === code
  );

  if (!animal) {
    return NextResponse.json({ error: "Kode pelacakan hewan tidak ditemukan" }, { status: 404 });
  }

  const summary = computeAnimalSlotSummary(db, animal);
  return NextResponse.json({
    tracking: {
      code: summary.code,
      name: summary.name,
      species: summary.species,
      weightKg: summary.weightKg,
      ageMonths: summary.ageMonths,
      healthStatus: summary.healthStatus,
      capacity: summary.capacity,
      occupiedCount: summary.occupiedCount,
      availableSlots: summary.availableSlots,
      year: summary.year,
      slaughter: summary.slaughter,
      stages: SLAUGHTER_STAGES,
    },
  });
}

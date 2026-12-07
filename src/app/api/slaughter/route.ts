import { NextResponse } from "next/server";
import { z } from "zod";
import { dataUpdateSlaughterStage, getDbState } from "@/lib/data";
import { requireRole } from "@/lib/server-auth";

const updateSlaughterSchema = z.object({
  animalId: z.string().min(1),
  stage: z.number().int().min(1).max(4),
  slaughterDate: z.string().nullable().optional(),
  location: z.string().max(180).optional(),
  notes: z.string().max(500).optional(),
});

export async function GET() {
  const auth = await requireRole(["admin", "panitia", "peserta"]);
  if (auth.errorResponse) return auth.errorResponse;

  const db = await getDbState();
  const records = db.animals.map((animal) => {
    const rec = db.slaughterRecords.find((s) => s.animalId === animal.id);
    return {
      animalId: animal.id,
      animalCode: animal.code,
      animalName: animal.name,
      species: animal.species,
      slaughter: rec || null,
    };
  });

  return NextResponse.json({ records });
}

export async function POST(request: Request) {
  const auth = await requireRole(["admin"]);
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const body = await request.json();
    const parsed = updateSlaughterSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Data pelaksanaan tidak valid" },
        { status: 400 }
      );
    }

    const updated = await dataUpdateSlaughterStage(auth.user, parsed.data);
    if (!updated) {
      return NextResponse.json({ error: "Hewan tidak ditemukan" }, { status: 404 });
    }
    return NextResponse.json({ slaughter: updated });
  } catch {
    return NextResponse.json({ error: "Gagal menyimpan status pelaksanaan" }, { status: 500 });
  }
}

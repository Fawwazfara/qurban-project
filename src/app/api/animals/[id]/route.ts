import { NextResponse } from "next/server";
import { z } from "zod";
import {
  computeAnimalSlotSummary,
  dataDeleteAnimal,
  dataUpdateAnimal,
  getDbState,
} from "@/lib/data";
import { requireRole } from "@/lib/server-auth";

const patchAnimalSchema = z.object({
  name: z.string().min(2).max(100).optional(),
  price: z.number().positive().optional(),
  weightKg: z.number().positive().optional(),
  ageMonths: z.number().int().positive().optional(),
  healthStatus: z.string().min(2).max(160).optional(),
  availabilityStatus: z.enum(["tersedia", "penuh", "proses", "selesai"]).optional(),
  capacity: z.number().int().min(1).max(7).optional(),
});

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const db = await getDbState();
  const animal = db.animals.find((a) => a.id === id || a.code.toLowerCase() === id.toLowerCase());
  if (!animal) {
    return NextResponse.json({ error: "Hewan tidak ditemukan" }, { status: 404 });
  }
  return NextResponse.json({ animal: computeAnimalSlotSummary(db, animal) });
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireRole(["admin", "panitia"]);
  if (auth.errorResponse) return auth.errorResponse;

  const { id } = await context.params;
  try {
    const body = await request.json();
    const parsed = patchAnimalSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Data tidak valid" },
        { status: 400 }
      );
    }

    const updated = await dataUpdateAnimal(auth.user, id, parsed.data);
    if (!updated) {
      return NextResponse.json({ error: "Hewan tidak ditemukan" }, { status: 404 });
    }
    return NextResponse.json({ animal: updated });
  } catch {
    return NextResponse.json({ error: "Gagal memperbarui data hewan" }, { status: 500 });
  }
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireRole(["admin", "panitia"]);
  if (auth.errorResponse) return auth.errorResponse;

  const { id } = await context.params;
  const result = await dataDeleteAnimal(auth.user, id);

  if (result.status === "not_found") {
    return NextResponse.json({ error: "Hewan tidak ditemukan" }, { status: 404 });
  }
  if (result.status === "has_participants") {
    return NextResponse.json({ error: "Hewan sudah memiliki peserta terdaftar" }, { status: 400 });
  }
  return NextResponse.json({ ok: true });
}

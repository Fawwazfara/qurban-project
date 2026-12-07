import { NextResponse } from "next/server";
import { z } from "zod";
import { computeAnimalSlotSummary, dataCreateAnimal, getDbState } from "@/lib/data";
import { requireRole } from "@/lib/server-auth";

const createAnimalSchema = z.object({
  code: z.string().min(3).max(32),
  species: z.enum(["kambing", "domba", "sapi"]),
  name: z.string().min(2).max(100),
  photoUrl: z.string().optional(),
  price: z.number().positive(),
  weightKg: z.number().positive(),
  ageMonths: z.number().int().positive(),
  healthStatus: z.string().min(2).max(160),
  capacity: z.number().int().min(1).max(7).optional(),
  year: z.number().int().min(2024).max(2035).optional(),
});

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const species = searchParams.get("species");
  const status = searchParams.get("status");

  const db = await getDbState();
  let items = db.animals.map((a) => computeAnimalSlotSummary(db, a));

  if (species && ["kambing", "domba", "sapi"].includes(species)) {
    items = items.filter((a) => a.species === species);
  }
  if (status) {
    items = items.filter((a) => a.availabilityStatus === status);
  }

  return NextResponse.json({ animals: items });
}

export async function POST(request: Request) {
  const auth = await requireRole(["admin", "panitia"]);
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const body = await request.json();
    const parsed = createAnimalSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Data hewan tidak valid" },
        { status: 400 }
      );
    }

    const data = parsed.data;
    const defaultCap = data.species === "sapi" ? 7 : 1;
    const capacity = data.species === "sapi" ? data.capacity || defaultCap : 1;

    const res = await dataCreateAnimal(auth.user, {
      ...data,
      capacity,
    });

    if (res.conflict) {
      return NextResponse.json({ error: "Kode hewan sudah digunakan" }, { status: 409 });
    }

    return NextResponse.json({ animal: res.animal }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Gagal menambahkan hewan" }, { status: 500 });
  }
}

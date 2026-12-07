import { NextResponse } from "next/server";
import { z } from "zod";
import { dataAdminCreateRegion, getDbState } from "@/lib/data";
import { requireRole } from "@/lib/server-auth";

const regionSchema = z.object({
  rw: z.string().min(2).max(20),
  rt: z.string().min(2).max(20),
  coordinatorName: z.string().max(100).optional().default(""),
  notes: z.string().max(200).optional().default(""),
});

export async function GET() {
  const auth = await requireRole(["admin", "panitia"]);
  if (auth.errorResponse) return auth.errorResponse;

  const db = await getDbState();
  return NextResponse.json({ regions: db.regions });
}

export async function POST(request: Request) {
  const auth = await requireRole(["admin", "panitia"]);
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const body = await request.json();
    const parsed = regionSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Data wilayah RT/RW tidak valid" }, { status: 400 });
    }

    const res = await dataAdminCreateRegion(auth.user, parsed.data);
    if (res.conflict) {
      return NextResponse.json({ error: "Wilayah RT/RW tersebut sudah terdaftar" }, { status: 409 });
    }
    return NextResponse.json({ region: res.region }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Gagal menambahkan wilayah" }, { status: 500 });
  }
}

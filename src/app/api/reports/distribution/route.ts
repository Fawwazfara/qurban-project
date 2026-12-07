import { NextResponse } from "next/server";
import { z } from "zod";
import { buildPublicTransparencyReport, dataUpdateRegionRecap, getDbState } from "@/lib/data";
import { requireRole } from "@/lib/server-auth";

const patchRegionSchema = z.object({
  regionId: z.string().min(1),
  targetPackages: z.number().int().min(0).max(500).optional(),
  packagesDistributed: z.number().int().min(0).max(500),
  notes: z.string().max(200).optional(),
});

export async function GET() {
  const db = await getDbState();
  const report = buildPublicTransparencyReport(db);
  return NextResponse.json({
    regionRecap: report.regionRecap,
    metrics: report.metrics,
  });
}

export async function PATCH(request: Request) {
  const auth = await requireRole(["admin", "panitia"]);
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const body = await request.json();
    const parsed = patchRegionSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Data rekap RT tidak valid" },
        { status: 400 }
      );
    }

    const updated = await dataUpdateRegionRecap(auth.user, parsed.data);
    if (!updated) {
      return NextResponse.json({ error: "Wilayah RT/RW tidak ditemukan" }, { status: 404 });
    }
    return NextResponse.json({ region: updated });
  } catch {
    return NextResponse.json({ error: "Gagal memperbarui rekap wilayah" }, { status: 500 });
  }
}

import { NextResponse } from "next/server";
import { z } from "zod";
import { dataAdminUpdateSettings, getDbState } from "@/lib/data";
import { requireRole } from "@/lib/server-auth";

const settingsSchema = z.object({
  organizationName: z.string().min(2).max(120).optional(),
  organizationSubtitle: z.string().min(2).max(200).optional(),
  year: z.number().int().min(2024).max(2035).optional(),
  location: z.string().min(2).max(240).optional(),
  contactPhone: z.string().max(40).optional(),
  contactEmail: z.string().email().optional(),
  cowDefaultCapacity: z.number().int().min(1).max(7).optional(),
});

export async function GET() {
  const auth = await requireRole(["admin"]);
  if (auth.errorResponse) return auth.errorResponse;

  const db = await getDbState();
  return NextResponse.json({ settings: db.settings });
}

export async function PATCH(request: Request) {
  const auth = await requireRole(["admin"]);
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const body = await request.json();
    const parsed = settingsSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Konfigurasi tidak valid" },
        { status: 400 }
      );
    }

    const updated = await dataAdminUpdateSettings(auth.user, parsed.data);
    return NextResponse.json({ settings: updated });
  } catch {
    return NextResponse.json({ error: "Gagal menyimpan konfigurasi" }, { status: 500 });
  }
}

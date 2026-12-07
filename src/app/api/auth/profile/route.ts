import { NextResponse } from "next/server";
import { z } from "zod";
import { authUpdateProfile } from "@/lib/data";
import { requireRole } from "@/lib/server-auth";

const profileSchema = z.object({
  fullName: z.string().min(2).max(100),
  phone: z.string().max(24).optional().default(""),
  address: z.string().max(240).optional().default(""),
});

export async function PATCH(request: Request) {
  const auth = await requireRole(["admin", "panitia", "peserta"]);
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const body = await request.json();
    const parsed = profileSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Data profil tidak valid" },
        { status: 400 }
      );
    }

    const updated = await authUpdateProfile(auth.user.id, parsed.data);
    if (!updated) {
      return NextResponse.json({ error: "Profil tidak ditemukan" }, { status: 404 });
    }
    return NextResponse.json({ user: updated });
  } catch {
    return NextResponse.json({ error: "Gagal memperbarui profil" }, { status: 500 });
  }
}

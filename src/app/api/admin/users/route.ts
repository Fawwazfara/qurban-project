import { NextResponse } from "next/server";
import { z } from "zod";
import { toPublicProfile } from "@/lib/auth";
import { dataAdminCreateUser, dataAdminUpdateUser, getDbState } from "@/lib/data";
import { requireRole } from "@/lib/server-auth";

const createUserSchema = z.object({
  fullName: z.string().min(2).max(100),
  email: z.string().email(),
  password: z.string().min(6),
  phone: z.string().max(24).optional().default(""),
  roleId: z.enum(["panitia", "peserta", "admin"]),
});

const patchUserSchema = z.object({
  id: z.string().min(1),
  isActive: z.boolean().optional(),
  roleId: z.enum(["panitia", "peserta", "admin"]).optional(),
});

export async function GET() {
  const auth = await requireRole(["admin"]);
  if (auth.errorResponse) return auth.errorResponse;

  const db = await getDbState();
  return NextResponse.json({
    users: db.profiles.map(toPublicProfile),
  });
}

export async function POST(request: Request) {
  const auth = await requireRole(["admin"]);
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const body = await request.json();
    const parsed = createUserSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Data akun tidak valid" },
        { status: 400 }
      );
    }

    const result = await dataAdminCreateUser(auth.user, parsed.data);
    if (result.conflict) {
      return NextResponse.json({ error: "Email sudah digunakan" }, { status: 409 });
    }
    return NextResponse.json({ user: result.user }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Gagal membuat akun" }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  const auth = await requireRole(["admin"]);
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const body = await request.json();
    const parsed = patchUserSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Input tidak valid" }, { status: 400 });
    }

    const updated = await dataAdminUpdateUser(auth.user, parsed.data);
    if (!updated) {
      return NextResponse.json({ error: "Pengguna tidak ditemukan" }, { status: 404 });
    }
    return NextResponse.json({ user: updated });
  } catch {
    return NextResponse.json({ error: "Gagal memperbarui akun" }, { status: 500 });
  }
}

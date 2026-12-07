import { NextResponse } from "next/server";
import { z } from "zod";
import { authRegister } from "@/lib/data";

const registerSchema = z.object({
  fullName: z.string().min(2, "Nama lengkap minimal 2 karakter").max(100),
  email: z.string().email("Format email tidak valid"),
  password: z.string().min(6, "Kata sandi minimal 6 karakter"),
  phone: z.string().min(8, "Nomor telepon minimal 8 digit").max(20).optional().default(""),
  address: z.string().max(240).optional().default(""),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = registerSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Data pendaftaran tidak valid" },
        { status: 400 }
      );
    }

    const res = await authRegister(parsed.data);
    if (res.error || !res.user) {
      return NextResponse.json({ error: res.error || "Gagal mendaftar" }, { status: res.status || 400 });
    }

    return NextResponse.json({ user: res.user }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Gagal mendaftarkan akun" }, { status: 500 });
  }
}

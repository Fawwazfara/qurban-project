import { NextResponse } from "next/server";
import { z } from "zod";
import { authLogin } from "@/lib/data";

const loginSchema = z.object({
  email: z.string().email("Email tidak valid"),
  password: z.string().min(1, "Kata sandi wajib diisi"),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = loginSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Data login tidak valid" },
        { status: 400 }
      );
    }

    const res = await authLogin(parsed.data.email, parsed.data.password);
    if (res.error || !res.user) {
      return NextResponse.json({ error: res.error || "Gagal masuk" }, { status: res.status || 401 });
    }

    return NextResponse.json({ user: res.user });
  } catch {
    return NextResponse.json({ error: "Gagal memproses permintaan masuk" }, { status: 500 });
  }
}

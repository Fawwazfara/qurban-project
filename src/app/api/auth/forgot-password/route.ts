import { NextResponse } from "next/server";
import { z } from "zod";
import { authForgotPassword } from "@/lib/data";

const forgotSchema = z.object({
  email: z.string().email("Email tidak valid"),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = forgotSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Masukkan email yang valid" }, { status: 400 });
    }

    const origin = new URL(request.url).origin;
    const res = await authForgotPassword(parsed.data.email, origin);

    return NextResponse.json({
      ok: true,
      message: "Jika email terdaftar, tautan atur ulang kata sandi telah dikirim",
      ...res,
    });
  } catch {
    return NextResponse.json({ error: "Gagal memproses permintaan" }, { status: 500 });
  }
}

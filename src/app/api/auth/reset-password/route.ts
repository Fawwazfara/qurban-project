import { NextResponse } from "next/server";
import { z } from "zod";
import { hashPassword } from "@/lib/auth";
import { mutateDb } from "@/lib/store";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createSupabaseServerClient } from "@/lib/supabase/server";

const resetSchema = z.object({
  token: z.string().optional().default(""),
  password: z.string().min(6, "Kata sandi baru minimal 6 karakter"),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = resetSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Data tidak valid" },
        { status: 400 }
      );
    }

    if (isSupabaseConfigured()) {
      const supabase = await createSupabaseServerClient();
      const { error } = await supabase.auth.updateUser({ password: parsed.data.password });
      if (error) {
        return NextResponse.json(
          { error: "Sesi pemulihan tidak valid atau kedaluwarsa. Buka link dari email Anda." },
          { status: 400 }
        );
      }
      return NextResponse.json({ ok: true, message: "Kata sandi berhasil diperbarui" });
    }

    if (!parsed.data.token || parsed.data.token.length < 6) {
      return NextResponse.json({ error: "Token tidak valid" }, { status: 400 });
    }

    const result = await mutateDb((db) => {
      const entry = db.resetTokens.find(
        (t) => t.token === parsed.data.token && !t.used && new Date(t.expiresAt).getTime() > Date.now()
      );
      if (!entry) return { ok: false as const };
      const user = db.profiles.find((p) => p.email.toLowerCase() === entry.email.toLowerCase());
      if (!user) return { ok: false as const };
      user.passwordHash = hashPassword(parsed.data.password);
      user.updatedAt = new Date().toISOString();
      entry.used = true;
      return { ok: true as const };
    });

    if (!result.ok) {
      return NextResponse.json({ error: "Token tidak valid atau sudah kedaluwarsa" }, { status: 400 });
    }

    return NextResponse.json({ ok: true, message: "Kata sandi berhasil diperbarui" });
  } catch {
    return NextResponse.json({ error: "Gagal mengatur ulang kata sandi" }, { status: 500 });
  }
}

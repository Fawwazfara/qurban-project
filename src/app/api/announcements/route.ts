import { NextResponse } from "next/server";
import { z } from "zod";
import { dataCreateAnnouncement, getDbState } from "@/lib/data";
import { requireRole } from "@/lib/server-auth";

const announcementSchema = z.object({
  title: z.string().min(4, "Judul pengumuman minimal 4 karakter").max(160),
  body: z.string().min(6, "Isi pengumuman minimal 6 karakter").max(600),
  category: z.enum(["Jadwal", "Pelaksanaan", "Distribusi"]).default("Pelaksanaan"),
  isPinned: z.boolean().optional().default(false),
});

export async function GET() {
  const db = await getDbState();
  const items = db.announcements
    .slice()
    .sort((a, b) => Number(b.isPinned) - Number(a.isPinned) || b.createdAt.localeCompare(a.createdAt));
  return NextResponse.json({ announcements: items });
}

export async function POST(request: Request) {
  const auth = await requireRole(["admin", "panitia"]);
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const body = await request.json();
    const parsed = announcementSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Data pengumuman tidak valid" },
        { status: 400 }
      );
    }

    const created = await dataCreateAnnouncement(auth.user, parsed.data);
    return NextResponse.json({ announcement: created }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Gagal menerbitkan pengumuman" }, { status: 500 });
  }
}

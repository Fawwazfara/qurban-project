import { NextResponse } from "next/server";
import { z } from "zod";
import { dataUpdateDeliveryStatus } from "@/lib/data";
import { requireRole } from "@/lib/server-auth";

const deliveryPatchSchema = z.object({
  deliveryStatus: z.enum(["BELUM_DIBUNGKUS", "SIAP_DIANTAR", "SUDAH_DIANTAR"]),
});

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireRole(["admin", "panitia"]);
  if (auth.errorResponse) return auth.errorResponse;

  const { id } = await context.params;
  try {
    const body = await request.json();
    const parsed = deliveryPatchSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Status pengantaran tidak valid" }, { status: 400 });
    }

    const updated = await dataUpdateDeliveryStatus(auth.user, id, parsed.data.deliveryStatus);
    if (!updated) {
      return NextResponse.json({ error: "Pesanan tidak ditemukan" }, { status: 404 });
    }

    return NextResponse.json({ registration: updated });
  } catch {
    return NextResponse.json({ error: "Gagal memperbarui status pengantaran" }, { status: 500 });
  }
}

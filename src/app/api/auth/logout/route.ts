import { NextResponse } from "next/server";
import { authLogout } from "@/lib/data";

export async function POST() {
  await authLogout();
  return NextResponse.json({ ok: true });
}

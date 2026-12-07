import { NextResponse } from "next/server";
import { getDbState } from "@/lib/data";
import { requireRole } from "@/lib/server-auth";

export async function GET() {
  const auth = await requireRole(["admin", "panitia"]);
  if (auth.errorResponse) return auth.errorResponse;

  const db = await getDbState();
  return NextResponse.json({ auditLogs: db.auditLogs });
}

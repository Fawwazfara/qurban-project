import { NextResponse } from "next/server";
import { buildPublicTransparencyReport, getDbState } from "@/lib/data";

export async function GET() {
  const db = await getDbState();
  const report = buildPublicTransparencyReport(db);
  return NextResponse.json(report);
}

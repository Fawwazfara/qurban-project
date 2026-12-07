import { NextResponse } from "next/server";
import { buildPublicTransparencyReport, getDbState } from "@/lib/data";
import { requireRole } from "@/lib/server-auth";

export async function GET() {
  const auth = await requireRole(["admin", "panitia"]);
  if (auth.errorResponse) return auth.errorResponse;

  const db = await getDbState();
  const publicReport = buildPublicTransparencyReport(db);
  const paidPayments = db.payments.filter((p) => p.status === "PAID");
  const totalRevenue = paidPayments.reduce((sum, p) => sum + p.amount, 0);

  return NextResponse.json({
    ...publicReport,
    finance: {
      totalTransactions: db.payments.length,
      paidTransactions: paidPayments.length,
      pendingTransactions: db.payments.filter((p) => p.status === "PENDING").length,
      totalRevenue,
    },
  });
}

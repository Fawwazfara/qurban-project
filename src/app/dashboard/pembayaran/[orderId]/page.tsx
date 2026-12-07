import { notFound, redirect } from "next/navigation";
import { DashboardShell } from "@/components/dashboard-shell";
import { PaymentCheckoutClient } from "@/components/payment-checkout-client";
import { getDbState } from "@/lib/data";
import { getCurrentPublicUser } from "@/lib/server-auth";

export const dynamic = "force-dynamic";

export default async function PaymentOrderPage({
  params,
}: {
  params: Promise<{ orderId: string }>;
}) {
  const user = await getCurrentPublicUser();
  if (!user) redirect("/login");

  const { orderId } = await params;
  const db = await getDbState();
  const payment = db.payments.find((p) => p.orderId === orderId || p.id === orderId);
  if (!payment) notFound();

  if (user.roleId === "peserta" && payment.participantId !== user.id) {
    redirect("/dashboard");
  }

  const registration = db.registrations.find((r) => r.id === payment.registrationId) || null;
  const animal = registration ? db.animals.find((a) => a.id === registration.animalId) || null : null;

  return (
    <DashboardShell
      user={user}
      title="Checkout pembayaran"
      subtitle={`Order ${payment.orderId}`}
    >
      <PaymentCheckoutClient
        payment={payment}
        registration={registration}
        animal={animal}
        midtransClientKey={(process.env.NEXT_PUBLIC_MIDTRANS_CLIENT_KEY || "").trim()}
        isProduction={process.env.MIDTRANS_IS_PRODUCTION === "true"}
      />
    </DashboardShell>
  );
}

"use client";
import AppLayout from "@/components/layout/app-layout";
import { PageContainer } from "@/components/shared/page-container";
import { PageHeader } from "@/components/shared/page-header";
import { RoleGuard } from "@/components/auth/role-guard";
import { PaymentForm } from "@/lib/finance/components/payment-form";

export default function ReceivePaymentPage() {
  return (
    <RoleGuard allowedRoles={["Admin", "Principal", "Finance"]}>
      <AppLayout>
        <PageContainer>
          <PageHeader
            title="Receive Payment"
            description="Record a new payment transaction."
            breadcrumbs={[
              { label: "Dashboard", href: "/dashboard" },
              { label: "Finance", href: "/finance" },
              { label: "Payments", href: "/finance/payments" },
              { label: "Receive" },
            ]}
          />
          <div className="py-6">
            <PaymentForm />
          </div>
        </PageContainer>
      </AppLayout>
    </RoleGuard>
  );
}

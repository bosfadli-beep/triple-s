"use client";
import AppLayout from "@/components/layout/app-layout";
import { PageContainer } from "@/components/shared/page-container";
import { PageHeader } from "@/components/shared/page-header";
import { Wallet, Receipt, CreditCard } from "lucide-react";
import { RoleGuard } from "@/components/auth/role-guard";
import { ROLES } from "@/lib/permissions/permission-constants";
import Link from "next/link";
import { Card, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";

export default function FinancePage() {
  return (
    <RoleGuard allowedRoles={[ROLES.SUPER_ADMIN, ROLES.PRINCIPAL, ROLES.FINANCE]}>
      <AppLayout>
        <PageContainer>
          <PageHeader
            title="Finance Hub"
            description="Manage tuition, invoices, and payments."
            breadcrumbs={[
              { label: "Dashboard", href: "/dashboard" },
              { label: "Finance" },
            ]}
          />

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 pt-6">
            <Link href="/finance/payments" className="block group">
              <Card className="h-full border-slate-200 shadow-sm hover:shadow-md transition-all group-hover:border-sd-primary/50">
                <CardHeader>
                  <div className="w-12 h-12 bg-emerald-50 rounded-lg flex items-center justify-center mb-4 text-emerald-600 group-hover:bg-emerald-100 transition-colors">
                    <Wallet className="w-6 h-6" />
                  </div>
                  <CardTitle className="text-lg group-hover:text-sd-primary transition-colors">Payments</CardTitle>
                  <CardDescription>
                    Receive payments, view payment history, and verify transactions.
                  </CardDescription>
                </CardHeader>
              </Card>
            </Link>

            <Link href="/finance/payments/receive" className="block group">
              <Card className="h-full border-slate-200 shadow-sm hover:shadow-md transition-all group-hover:border-sd-primary/50">
                <CardHeader>
                  <div className="w-12 h-12 bg-blue-50 rounded-lg flex items-center justify-center mb-4 text-blue-600 group-hover:bg-blue-100 transition-colors">
                    <CreditCard className="w-6 h-6" />
                  </div>
                  <CardTitle className="text-lg group-hover:text-sd-primary transition-colors">Receive Payment</CardTitle>
                  <CardDescription>
                    Quickly record a new payment transaction from a student.
                  </CardDescription>
                </CardHeader>
              </Card>
            </Link>

             <Card className="h-full border-slate-200 shadow-sm opacity-60 cursor-not-allowed">
              <CardHeader>
                <div className="w-12 h-12 bg-slate-100 rounded-lg flex items-center justify-center mb-4 text-slate-400">
                  <Receipt className="w-6 h-6" />
                </div>
                <CardTitle className="text-lg text-slate-500">Invoices & Billing</CardTitle>
                <CardDescription>
                  Manage master billing data and generate invoices. (Coming Soon)
                </CardDescription>
              </CardHeader>
            </Card>
          </div>
        </PageContainer>
      </AppLayout>
    </RoleGuard>
  );
}

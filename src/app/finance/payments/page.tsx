"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import AppLayout from "@/components/layout/app-layout";
import { PageContainer } from "@/components/shared/page-container";
import { PageHeader } from "@/components/shared/page-header";
import { RoleGuard } from "@/components/auth/role-guard";
import { TableShell } from "@/components/shared/data-table";
import { ActionDropdown } from "@/components/shared/action-dropdown";
import { Button } from "@/components/ui/button";
import { Plus, CheckCircle, XCircle } from "lucide-react";
import { FinanceService } from "@/lib/finance/services/finance-service";
import { PaymentTransaction } from "@/lib/finance/types/finance-types";
import { toastService } from "@/lib/errors/toast-service";
import { ROLES } from "@/lib/permissions/permission-constants";

export default function PaymentHistoryPage() {
  const [payments, setPayments] = useState<PaymentTransaction[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchPayments = async () => {
    try {
      const data = await FinanceService.getPaymentHistory();
      setPayments(data);
    } catch (error: unknown) {
      toastService.error(error instanceof Error ? error.message : "Failed to load payment history");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchPayments();
  }, []);

  const handleVerify = async (id: string) => {
    try {
      await FinanceService.verifyPayment(id, "admin-user-id", "Admin User");
      toastService.success("Payment verified successfully");
      fetchPayments(); // Refresh list
    } catch (error: unknown) {
      toastService.error(error instanceof Error ? error.message : "Failed to verify payment");
    }
  };

  const headers = ["Receipt No.", "Date", "Student", "Amount", "Method", "Status", "Actions"];

  return (
    <RoleGuard allowedRoles={[ROLES.SUPER_ADMIN, ROLES.PRINCIPAL, ROLES.FINANCE]}>
      <AppLayout>
        <PageContainer>
          <PageHeader
            title="Payment History"
            description="View and verify student payment transactions."
            breadcrumbs={[
              { label: "Dashboard", href: "/dashboard" },
              { label: "Finance", href: "/finance" },
              { label: "Payments" },
            ]}
            actions={
              <Button asChild>
                <Link href="/finance/payments/receive">
                  <Plus className="w-4 h-4 mr-2" />
                  Receive Payment
                </Link>
              </Button>
            }
          />

          <div className="py-6">
            <TableShell headers={headers}>
              {isLoading ? (
                <tr>
                  <td colSpan={7} className="px-6 py-4 text-center text-slate-500">
                    Loading payments...
                  </td>
                </tr>
              ) : payments.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-6 py-4 text-center text-slate-500">
                    No payment history found.
                  </td>
                </tr>
              ) : (
                payments.map((payment) => (
                  <tr key={payment.id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-6 py-4 font-medium text-slate-900">
                      {payment.receipt_number}
                    </td>
                    <td className="px-6 py-4 text-slate-500 whitespace-nowrap">
                      {new Date(payment.payment_date).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4">
                      <div className="text-sm font-medium text-slate-900">
                        {payment.student_billing?.student?.profile.full_name}
                      </div>
                      <div className="text-xs text-slate-500">
                        {payment.student_billing?.billing?.title}
                      </div>
                    </td>
                    <td className="px-6 py-4 text-slate-900 font-medium whitespace-nowrap">
                      Rp {payment.amount.toLocaleString()}
                    </td>
                    <td className="px-6 py-4 text-slate-500">
                      {payment.payment_method}
                    </td>
                    <td className="px-6 py-4">
                      {payment.verified ? (
                        <div className="flex items-center text-emerald-600 text-xs font-medium">
                          <CheckCircle className="w-3 h-3 mr-1" />
                          Verified
                        </div>
                      ) : (
                        <div className="flex items-center text-amber-600 text-xs font-medium">
                          <XCircle className="w-3 h-3 mr-1" />
                          Unverified
                        </div>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center justify-end gap-2">
                         {!payment.verified && (
                            <Button
                              variant="outline"
                              size="sm"
                              className="h-8 text-xs text-sd-primary border-sd-primary/20 hover:bg-sd-primary/10"
                              onClick={() => handleVerify(payment.id)}
                            >
                              Verify
                            </Button>
                         )}
                         <ActionDropdown
                           viewHref={`/finance/payments/${payment.id}`}
                           entityName="Payment"
                         />
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </TableShell>
          </div>
        </PageContainer>
      </AppLayout>
    </RoleGuard>
  );
}

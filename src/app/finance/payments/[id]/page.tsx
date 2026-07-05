"use client";

import { useEffect, useState, use } from "react";
import AppLayout from "@/components/layout/app-layout";
import { PageContainer } from "@/components/shared/page-container";
import { PageHeader } from "@/components/shared/page-header";
import { RoleGuard } from "@/components/auth/role-guard";
import { FinanceService } from "@/lib/finance/services/finance-service";
import { PaymentTransaction } from "@/lib/finance/types/finance-types";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { toastService } from "@/lib/errors/toast-service";
import { CheckCircle, XCircle, Printer } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ROLES } from "@/lib/permissions/permission-constants";

interface PaymentDetailsPageProps {
  params: Promise<{ id: string }>;
}

export default function PaymentDetailsPage({ params }: PaymentDetailsPageProps) {
  const { id } = use(params);
  const [payment, setPayment] = useState<PaymentTransaction | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchPayment = async () => {
      try {
        const data = await FinanceService.getPaymentDetails(id);
        setPayment(data);
      } catch (error: unknown) {
        toastService.error(error instanceof Error ? error.message : "Failed to load payment details");
      } finally {
        setIsLoading(false);
      }
    };
    fetchPayment();
  }, [id]);

  if (isLoading) {
    return (
      <RoleGuard allowedRoles={[ROLES.SUPER_ADMIN, ROLES.PRINCIPAL, ROLES.FINANCE]}>
        <AppLayout>
          <PageContainer>
            <div className="py-12 text-center text-slate-500">Loading details...</div>
          </PageContainer>
        </AppLayout>
      </RoleGuard>
    );
  }

  if (!payment) {
    return (
      <RoleGuard allowedRoles={[ROLES.SUPER_ADMIN, ROLES.PRINCIPAL, ROLES.FINANCE]}>
        <AppLayout>
          <PageContainer>
            <div className="py-12 text-center text-red-500">Payment transaction not found.</div>
          </PageContainer>
        </AppLayout>
      </RoleGuard>
    );
  }

  return (
    <RoleGuard allowedRoles={[ROLES.SUPER_ADMIN, ROLES.PRINCIPAL, ROLES.FINANCE]}>
      <AppLayout>
        <PageContainer>
          <PageHeader
            title="Payment Details"
            breadcrumbs={[
              { label: "Dashboard", href: "/dashboard" },
              { label: "Finance", href: "/finance" },
              { label: "Payments", href: "/finance/payments" },
              { label: "Details" },
            ]}
          />

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-6">
            <div className="space-y-6">
              <Card className="border-0 shadow-sm">
                <CardHeader className="pb-4">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-lg">Transaction Info</CardTitle>
                    <div className="flex items-center gap-2">
                      {!payment.verified && (
                        <Button
                          variant="outline"
                          size="sm"
                          className="h-6 px-2 text-xs text-sd-primary border-sd-primary/20 hover:bg-sd-primary/10"
                          onClick={async () => {
                            try {
                              const updated = await FinanceService.verifyPayment(payment.id, "admin-user-id", "Admin User");
                              setPayment(updated);
                              toastService.success("Payment verified successfully");
                            } catch (error: unknown) {
                              toastService.error(error instanceof Error ? error.message : "Failed to verify payment");
                            }
                          }}
                        >
                          Verify Payment
                        </Button>
                      )}
                      {payment.verified ? (
                        <Badge variant="outline" className="bg-emerald-50 text-emerald-700 border-emerald-200">
                          <CheckCircle className="w-3 h-3 mr-1" /> Verified
                        </Badge>
                      ) : (
                        <Badge variant="outline" className="bg-amber-50 text-amber-700 border-amber-200">
                          <XCircle className="w-3 h-3 mr-1" /> Unverified
                        </Badge>
                      )}
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <dl className="space-y-4 text-sm">
                    <div className="grid grid-cols-3 gap-4">
                      <dt className="text-slate-500">Receipt No.</dt>
                      <dd className="col-span-2 font-medium">{payment.receipt_number}</dd>
                    </div>
                    <div className="grid grid-cols-3 gap-4">
                      <dt className="text-slate-500">Date</dt>
                      <dd className="col-span-2">{new Date(payment.payment_date).toLocaleString()}</dd>
                    </div>
                    <div className="grid grid-cols-3 gap-4">
                      <dt className="text-slate-500">Amount</dt>
                      <dd className="col-span-2 font-medium text-slate-900">Rp {payment.amount.toLocaleString()}</dd>
                    </div>
                    <div className="grid grid-cols-3 gap-4">
                      <dt className="text-slate-500">Method</dt>
                      <dd className="col-span-2">{payment.payment_method}</dd>
                    </div>
                    {payment.transfer_proof_url && (
                      <div className="grid grid-cols-3 gap-4">
                        <dt className="text-slate-500">Proof</dt>
                        <dd className="col-span-2">
                          <a href={payment.transfer_proof_url} target="_blank" rel="noreferrer" className="text-blue-600 hover:underline">
                            View Document
                          </a>
                        </dd>
                      </div>
                    )}
                    {payment.notes && (
                      <div className="grid grid-cols-3 gap-4">
                        <dt className="text-slate-500">Notes</dt>
                        <dd className="col-span-2 text-slate-700">{payment.notes}</dd>
                      </div>
                    )}
                    {payment.verified && payment.verified_by && (
                      <div className="grid grid-cols-3 gap-4 mt-4 pt-4 border-t border-slate-100">
                        <dt className="text-slate-500">Verified By</dt>
                        <dd className="col-span-2">
                           {payment.verifier?.profile.full_name || "Admin"} <br />
                           <span className="text-xs text-slate-400">{new Date(payment.verified_at!).toLocaleString()}</span>
                        </dd>
                      </div>
                    )}
                  </dl>
                </CardContent>
              </Card>

              <Card className="border-0 shadow-sm">
                <CardHeader>
                  <CardTitle className="text-lg">Billing Details</CardTitle>
                </CardHeader>
                <CardContent>
                   <dl className="space-y-4 text-sm">
                    <div className="grid grid-cols-3 gap-4">
                      <dt className="text-slate-500">Student</dt>
                      <dd className="col-span-2 font-medium">
                        {payment.student_billing?.student?.profile.full_name}
                        <span className="text-xs text-slate-400 ml-2">({payment.student_billing?.student?.nis})</span>
                      </dd>
                    </div>
                    <div className="grid grid-cols-3 gap-4">
                      <dt className="text-slate-500">Class</dt>
                      <dd className="col-span-2">{payment.student_billing?.student?.current_classroom?.name}</dd>
                    </div>
                    <div className="grid grid-cols-3 gap-4 mt-2 pt-2 border-t border-slate-100">
                      <dt className="text-slate-500">Description</dt>
                      <dd className="col-span-2 font-medium">{payment.student_billing?.billing?.title}</dd>
                    </div>
                    <div className="grid grid-cols-3 gap-4">
                      <dt className="text-slate-500">Total Billed</dt>
                      <dd className="col-span-2">Rp {payment.student_billing?.total_amount.toLocaleString()}</dd>
                    </div>
                    <div className="grid grid-cols-3 gap-4">
                      <dt className="text-slate-500">Remaining Bal.</dt>
                      <dd className="col-span-2">Rp {payment.student_billing?.remaining_amount.toLocaleString()}</dd>
                    </div>
                  </dl>
                </CardContent>
              </Card>
            </div>

            <div>
              <Card className="border-0 shadow-sm sticky top-6">
                <CardHeader className="flex flex-row items-center justify-between pb-2 border-b">
                  <CardTitle className="text-lg">Receipt Preview</CardTitle>
                  <Button variant="outline" size="sm" onClick={() => window.print()}>
                    <Printer className="w-4 h-4 mr-2" />
                    Print
                  </Button>
                </CardHeader>
                <CardContent className="pt-6">
                  {/* Printable Receipt Area */}
                  <div className="print:block p-6 border rounded-lg bg-slate-50 font-mono text-sm max-w-sm mx-auto">
                    <div className="text-center border-b pb-4 mb-4 border-slate-200">
                      <h2 className="font-bold text-lg">TRIPLE S ACADEMY</h2>
                      <p className="text-xs text-slate-500 mt-1">OFFICIAL PAYMENT RECEIPT</p>
                    </div>

                    <div className="space-y-2 mb-6">
                      <div className="flex justify-between">
                        <span className="text-slate-500">Receipt No:</span>
                        <span className="font-medium">{payment.receipt_number}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-500">Date:</span>
                        <span>{new Date(payment.payment_date).toLocaleDateString()}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-500">Student:</span>
                        <span className="font-medium text-right max-w-[150px] truncate">{payment.student_billing?.student?.profile.full_name}</span>
                      </div>
                    </div>

                    <div className="border-t border-b border-slate-200 py-4 mb-6 space-y-2">
                       <div className="text-xs text-slate-500 mb-1">Payment For:</div>
                       <div className="font-medium text-sm leading-tight">{payment.student_billing?.billing?.title}</div>
                    </div>

                    <div className="flex justify-between items-end">
                      <span className="text-slate-500">Amount Paid:</span>
                      <span className="text-xl font-bold">Rp {payment.amount.toLocaleString()}</span>
                    </div>

                    <div className="mt-8 pt-4 border-t border-slate-200 text-center text-xs text-slate-500">
                      <p>Method: {payment.payment_method}</p>
                      {payment.verified && <p className="mt-1">Verified by Finance Dept.</p>}
                      <p className="mt-4 italic">Thank you for your payment.</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </PageContainer>
      </AppLayout>
    </RoleGuard>
  );
}

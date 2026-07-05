"use client";

import { useState } from "react";
import AppLayout from "@/components/layout/app-layout";
import { PageContainer } from "@/components/shared/page-container";
import { PageHeader } from "@/components/shared/page-header";
import { Card, CardContent } from "@/components/ui/card";
import { RoleGuard } from "@/components/auth/role-guard";
import { ROLES } from "@/lib/permissions/permission-constants";
import { EmptyState } from "@/components/shared/empty-state";
import { FileText, Wallet, ArrowDownToLine, Receipt, User, AlertCircle, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";

// Only specific reports requested:
// - Daily Income
// - Monthly Income
// - Outstanding Bills
// - Payment Summary
// - Student Payment History

const REPORTS = [
  { id: "daily-income", title: "Daily Income", icon: Wallet, desc: "Revenue collected today across all payment methods." },
  { id: "monthly-income", title: "Monthly Income", icon: Wallet, desc: "Monthly aggregated revenue and payment trends." },
  { id: "outstanding-bills", title: "Outstanding Bills", icon: AlertCircle, desc: "List of students with pending or overdue tuition payments." },
  { id: "payment-summary", title: "Payment Summary", icon: Receipt, desc: "Total collected, discounts applied, and penalty breakdown." },
  { id: "student-history", title: "Student Payment History", icon: User, desc: "Detailed payment ledger for individual students." },
];

export default function FinanceReportsPage() {
  const [selectedReport, setSelectedReport] = useState<string | null>(null);
  const [generating, setGenerating] = useState(false);

  const handleGenerate = () => {
    setGenerating(true);
    // Simulate generation
    setTimeout(() => {
      setGenerating(false);
      alert(`Report generated successfully.`);
    }, 1500);
  };

  return (
    <RoleGuard allowedRoles={[ROLES.SUPER_ADMIN, ROLES.FINANCE, ROLES.PRINCIPAL]}>
      <AppLayout>
        <PageContainer>
          <PageHeader
            title="Finance Reports"
            description="Generate financial statements and payment analytics."
            breadcrumbs={[
              { label: "Dashboard", href: "/dashboard" },
              { label: "Reports", href: "/reports" },
              { label: "Finance" },
            ]}
          />

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-6">
            <div className="md:col-span-1 space-y-4">
              <h3 className="text-sm font-semibold text-slate-500 uppercase tracking-wider mb-2">Available Reports</h3>
              {REPORTS.map((report) => {
                const Icon = report.icon;
                const isSelected = selectedReport === report.id;
                return (
                  <Card
                    key={report.id}
                    className={`cursor-pointer transition-all border ${isSelected ? 'border-sd-primary ring-1 ring-sd-primary shadow-md' : 'border-slate-200 hover:border-sd-primary/50'}`}
                    onClick={() => setSelectedReport(report.id)}
                  >
                    <CardContent className="p-4 flex items-start gap-4">
                      <div className={`p-2 rounded-lg ${isSelected ? 'bg-sd-primary/10 text-sd-primary' : 'bg-slate-100 text-slate-500'}`}>
                        <Icon className="w-5 h-5" />
                      </div>
                      <div>
                        <h4 className={`font-semibold ${isSelected ? 'text-sd-primary' : 'text-slate-700'}`}>{report.title}</h4>
                        <p className="text-xs text-slate-500 mt-1">{report.desc}</p>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>

            <div className="md:col-span-2">
              <Card className="h-full min-h-[400px] flex flex-col border-slate-200 shadow-sm">
                {!selectedReport ? (
                  <div className="flex-1 flex items-center justify-center p-8">
                    <EmptyState
                      icon={FileText}
                      title="Select a Report"
                      description="Choose a report from the list to configure and generate."
                    />
                  </div>
                ) : (
                  <div className="p-6 flex flex-col h-full">
                    <div className="border-b border-slate-100 pb-4 mb-6">
                      <h3 className="text-xl font-bold text-slate-800">
                        {REPORTS.find(r => r.id === selectedReport)?.title}
                      </h3>
                      <p className="text-sm text-slate-500">Configure parameters before generating.</p>
                    </div>

                    <div className="flex-1 space-y-6">
                       {/* Generic Report Parameters (mocked for simplicity as this is a foundation) */}
                       {selectedReport !== 'student-history' && (
                         <div className="grid grid-cols-2 gap-4">
                           <div>
                             <label className="text-sm font-medium text-slate-700 mb-1 block">Start Date</label>
                             <input type="date" className="w-full h-10 px-3 text-sm border border-slate-200 rounded-md bg-slate-50" />
                           </div>
                           <div>
                             <label className="text-sm font-medium text-slate-700 mb-1 block">End Date</label>
                             <input type="date" className="w-full h-10 px-3 text-sm border border-slate-200 rounded-md bg-slate-50" />
                           </div>
                         </div>
                       )}

                       {selectedReport === 'student-history' && (
                          <div>
                            <label className="text-sm font-medium text-slate-700 mb-1 block">Select Student</label>
                            <select className="w-full h-10 px-3 text-sm border border-slate-200 rounded-md bg-slate-50">
                              <option>Search student...</option>
                              <option>John Doe (NIS: 12345)</option>
                            </select>
                          </div>
                       )}
                    </div>

                    <div className="pt-6 border-t border-slate-100 flex justify-end gap-3 mt-auto">
                       <Button variant="outline" className="text-slate-600">Preview</Button>
                       <Button
                        onClick={handleGenerate}
                        disabled={generating}
                        className="bg-emerald-600 hover:bg-emerald-700 text-white"
                       >
                         {generating ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <ArrowDownToLine className="w-4 h-4 mr-2" />}
                         {generating ? "Generating..." : "Generate PDF"}
                       </Button>
                    </div>
                  </div>
                )}
              </Card>
            </div>
          </div>

        </PageContainer>
      </AppLayout>
    </RoleGuard>
  );
}

"use client";

import AppLayout from "@/components/layout/app-layout";
import { PageContainer } from "@/components/shared/page-container";
import { PageHeader } from "@/components/shared/page-header";
import { StatisticCard } from "@/components/shared/statistic-card";
import { RoleGuard } from "@/components/auth/role-guard";
import { ROLES } from "@/lib/permissions/permission-constants";
import { Megaphone, Users, FileCheck, ClipboardList } from "lucide-react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import Link from "next/link";

const stages = [
  { label: "Registration Open", count: 0, color: "bg-blue-500", description: "New applicant registrations" },
  { label: "Document Review", count: 0, color: "bg-amber-500", description: "Awaiting document verification" },
  { label: "Selection", count: 0, color: "bg-violet-500", description: "Under selection process" },
  { label: "Interview", count: 0, color: "bg-orange-500", description: "Scheduled for interview" },
  { label: "Accepted", count: 0, color: "bg-emerald-500", description: "Accepted applicants" },
  { label: "Rejected", count: 0, color: "bg-red-400", description: "Not proceeding" },
];

export default function PPDBPage() {
  return (
    <RoleGuard allowedRoles={[ROLES.SUPER_ADMIN, ROLES.PRINCIPAL, ROLES.MARKETING, ROLES.VICE_PRINCIPAL]}>
      <AppLayout>
        <PageContainer>
          <PageHeader
            title="Marketing / PPDB"
            description="Manage new student admissions, registrations, selections, and acceptance."
            breadcrumbs={[
              { label: "Dashboard", href: "/dashboard" },
              { label: "Marketing / PPDB" },
            ]}
            actions={
              <Button className="bg-sd-primary hover:bg-sd-primary/90 text-white shadow-sm h-9">
                <Megaphone className="w-4 h-4 mr-2" />
                Open Registration
              </Button>
            }
          />

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <StatisticCard title="Total Applicants" value={0} icon={Users} colorClass="text-sd-primary" bgClass="bg-sd-primary/10" />
            <StatisticCard title="Documents Pending" value={0} icon={FileCheck} colorClass="text-amber-600" bgClass="bg-amber-50" />
            <StatisticCard title="In Selection" value={0} icon={ClipboardList} colorClass="text-violet-600" bgClass="bg-violet-50" />
            <StatisticCard title="Accepted" value={0} icon={FileCheck} colorClass="text-emerald-600" bgClass="bg-emerald-50" />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
            <div className="lg:col-span-2">
              <Card className="border border-slate-100 shadow-sm">
                <CardHeader className="pb-2">
                  <h2 className="text-base font-semibold text-slate-800">Admission Pipeline</h2>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {stages.map((stage, i) => (
                      <div key={i} className="flex items-center gap-4">
                        <div className={`w-3 h-3 rounded-full ${stage.color} shrink-0`} />
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between">
                            <span className="text-sm font-medium text-slate-700">{stage.label}</span>
                            <span className="text-sm font-bold text-slate-900">{stage.count}</span>
                          </div>
                          <div className="w-full bg-slate-100 rounded-full h-1.5 mt-1">
                            <div className={`${stage.color} h-1.5 rounded-full`} style={{ width: "0%" }} />
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>

            <div className="space-y-4">
              <Card className="border border-slate-100 shadow-sm">
                <CardHeader className="pb-2">
                  <h2 className="text-base font-semibold text-slate-800">Quick Actions</h2>
                </CardHeader>
                <CardContent className="space-y-2">
                  <Link href="/ppdb/registrations">
                    <Button variant="outline" className="w-full justify-start text-sm h-9 border-slate-200">
                      <Users className="w-4 h-4 mr-2 text-sd-primary" />
                      View Registrations
                    </Button>
                  </Link>
                  <Link href="/ppdb/documents">
                    <Button variant="outline" className="w-full justify-start text-sm h-9 border-slate-200">
                      <FileCheck className="w-4 h-4 mr-2 text-amber-600" />
                      Review Documents
                    </Button>
                  </Link>
                  <Link href="/ppdb/selection">
                    <Button variant="outline" className="w-full justify-start text-sm h-9 border-slate-200">
                      <ClipboardList className="w-4 h-4 mr-2 text-violet-600" />
                      Run Selection
                    </Button>
                  </Link>
                  <Link href="/ppdb/acceptance">
                    <Button variant="outline" className="w-full justify-start text-sm h-9 border-slate-200">
                      <FileCheck className="w-4 h-4 mr-2 text-emerald-600" />
                      Manage Acceptance
                    </Button>
                  </Link>
                </CardContent>
              </Card>
            </div>
          </div>
        </PageContainer>
      </AppLayout>
    </RoleGuard>
  );
}

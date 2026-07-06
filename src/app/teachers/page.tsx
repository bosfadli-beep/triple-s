"use client";

import AppLayout from "@/components/layout/app-layout";
import { PageContainer } from "@/components/shared/page-container";
import { PageHeader } from "@/components/shared/page-header";
import { StatisticCard } from "@/components/shared/statistic-card";
import { RoleGuard } from "@/components/auth/role-guard";
import { ROLES } from "@/lib/permissions/permission-constants";
import { UserCog, Users, GraduationCap, BookOpen } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";

export default function TeachersPage() {
  return (
    <RoleGuard allowedRoles={[ROLES.SUPER_ADMIN, ROLES.PRINCIPAL, ROLES.VICE_PRINCIPAL]}>
      <AppLayout>
        <PageContainer>
          <PageHeader
            title="Teachers"
            description="Manage teacher records, assignments, and performance."
            breadcrumbs={[
              { label: "Dashboard", href: "/dashboard" },
              { label: "Teachers" },
            ]}
            actions={
              <Link href="/academic/teachers/new">
                <Button className="bg-sd-primary hover:bg-sd-primary/90 text-white shadow-sm h-9">
                  <Plus className="w-4 h-4 mr-2" />
                  Add Teacher
                </Button>
              </Link>
            }
          />

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <StatisticCard title="Total Teachers" value={0} icon={UserCog} colorClass="text-sd-primary" bgClass="bg-sd-primary/10" />
            <StatisticCard title="Active Teachers" value={0} icon={Users} colorClass="text-emerald-600" bgClass="bg-emerald-50" />
            <StatisticCard title="Homeroom Teachers" value={0} icon={GraduationCap} colorClass="text-blue-600" bgClass="bg-blue-50" />
            <StatisticCard title="Subject Teachers" value={0} icon={BookOpen} colorClass="text-violet-600" bgClass="bg-violet-50" />
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-slate-100 p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-base font-semibold text-slate-800">Teacher Directory</h2>
              <Link href="/academic/teachers">
                <Button variant="outline" size="sm" className="text-sd-primary border-sd-primary/30 hover:bg-sd-primary/5">
                  View Full List
                </Button>
              </Link>
            </div>
            <p className="text-sm text-slate-500">
              Full teacher management is available in{" "}
              <Link href="/academic/teachers" className="text-sd-primary font-medium hover:underline">
                Academic → Teachers
              </Link>
              . Use the link above to manage all teacher records, assignments, and profiles.
            </p>
          </div>
        </PageContainer>
      </AppLayout>
    </RoleGuard>
  );
}

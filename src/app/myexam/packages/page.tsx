import Link from "next/link";
import AppLayout from "@/components/layout/app-layout";
import { RoleGuard } from "@/components/auth/role-guard";
import ExamPackagesTable from "@/components/myexam/exam-packages-table";
import { Plus, Package } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PageContainer } from "@/components/shared/page-container";
import { PageHeader } from "@/components/shared/page-header";
import { StatisticCard } from "@/components/shared/statistic-card";
import { ROLES } from "@/lib/permissions/permission-constants";

export default function ExamPackagesPage() {
  // Simulated stats for UI parity
  const stats = {
    total: 25,
    active: 12,
  };

  return (
    <RoleGuard allowedRoles={[ROLES.SUPER_ADMIN, ROLES.TEACHER, ROLES.PRINCIPAL]}>
      <AppLayout>
        <PageContainer>
          <PageHeader
            title="Exam Packages"
            description="Manage exam packages and their configurations."
            breadcrumbs={[
              { label: "Dashboard", href: "/dashboard" },
              { label: "MyExam" },
              { label: "Packages" },
            ]}
            actions={
              <Link href="/myexam/packages/new">
                <Button className="bg-sd-primary hover:bg-sd-primary/90 text-white shadow-sm h-9">
                  <Plus className="w-4 h-4 mr-2" />
                  New Package
                </Button>
              </Link>
            }
          />

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-2">
            <StatisticCard title="Total Packages" value={stats.total} icon={Package} />
            <StatisticCard title="Active Packages" value={stats.active} icon={Package} colorClass="text-emerald-600" bgClass="bg-emerald-50" />
          </div>

          <ExamPackagesTable />
        </PageContainer>
      </AppLayout>
    </RoleGuard>
  );
}

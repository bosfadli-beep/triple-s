import Link from "next/link";
import AppLayout from "@/components/layout/app-layout";
import { RoleGuard } from "@/components/auth/role-guard";
import { ACTIONS } from "@/lib/permissions/permission-constants";
import { RefreshCw, History, CheckCircle, } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PageContainer } from "@/components/shared/page-container";
import { PageHeader } from "@/components/shared/page-header";
import { StatisticCard } from "@/components/shared/statistic-card";
import AssessmentSyncTable from "@/components/myexam/assessment-sync-table";

export default function AssessmentSyncPage() {
  const stats = {
    syncedToday: 15,
    pendingSync: 5,
  };

  return (
     <RoleGuard requiredAction={ACTIONS.VIEW}>
      <AppLayout>
        <PageContainer>
          <PageHeader
            title="Assessment Sync"
            description="Sync finalized exam scores directly into the academic gradebook."
            breadcrumbs={[
              { label: "Dashboard", href: "/dashboard" },
              { label: "MyExam" },
              { label: "Assessment Sync" },
            ]}
            actions={
              <Link href="/myexam/assessment-sync/history">
                <Button variant="outline" className="h-9">
                  <History className="w-4 h-4 mr-2" />
                  Sync History
                </Button>
              </Link>
            }
          />

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-2">
            <StatisticCard title="Synced Today" value={stats.syncedToday} icon={CheckCircle} colorClass="text-emerald-600" bgClass="bg-emerald-50" />
            <StatisticCard title="Pending Sync" value={stats.pendingSync} icon={RefreshCw} colorClass="text-amber-600" bgClass="bg-amber-50" />
          </div>

          <AssessmentSyncTable />
        </PageContainer>
      </AppLayout>
    </RoleGuard>
  );
}

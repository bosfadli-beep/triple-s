import Link from "next/link";
import AppLayout from "@/components/layout/app-layout";
import { RoleGuard } from "@/components/auth/role-guard";
import { ACTIONS } from "@/lib/permissions/permission-constants";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PageContainer } from "@/components/shared/page-container";
import { PageHeader } from "@/components/shared/page-header";
import SyncHistoryTable from "@/components/myexam/sync-history-table";

export default function AssessmentSyncHistoryPage() {
  return (
     <RoleGuard requiredAction={ACTIONS.VIEW}>
      <AppLayout>
        <PageContainer>
          <PageHeader
            title="Sync History"
            description="View the history of all synced exam scores."
            breadcrumbs={[
              { label: "Dashboard", href: "/dashboard" },
              { label: "MyExam" },
              { label: "Assessment Sync", href: "/myexam/assessment-sync" },
              { label: "History" },
            ]}
            actions={
              <Link href="/myexam/assessment-sync">
                <Button variant="outline" className="h-9">
                  <ArrowLeft className="w-4 h-4 mr-2" />
                  Back to Sync
                </Button>
              </Link>
            }
          />

          <SyncHistoryTable />
        </PageContainer>
      </AppLayout>
    </RoleGuard>
  );
}

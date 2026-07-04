import AppLayout from "@/components/layout/app-layout";
import { RoleGuard } from "@/components/auth/role-guard";
import { PageContainer } from "@/components/shared/page-container";
import { PageHeader } from "@/components/shared/page-header";
import ScoringDashboard from "@/components/myexam/scoring-dashboard";

export default function AutoScoringPage() {
  return (
    <RoleGuard allowedRoles={["Admin", "Teacher", "Principal"]}>
      <AppLayout>
        <PageContainer>
          <PageHeader
            title="Auto Scoring & Review"
            description="Manage auto-scored results and review essay questions."
            breadcrumbs={[
              { label: "Dashboard", href: "/dashboard" },
              { label: "MyExam" },
              { label: "Auto Scoring" },
            ]}
          />
          <ScoringDashboard />
        </PageContainer>
      </AppLayout>
    </RoleGuard>
  );
}

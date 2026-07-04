import Link from "next/link";
import AppLayout from "@/components/layout/app-layout";
import { RoleGuard } from "@/components/auth/role-guard";
import { ROLES } from "@/lib/permissions/permission-constants";
import QuestionBanksTable from "@/components/myexam/question-banks-table";
import { Plus, Database } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PageContainer } from "@/components/shared/page-container";
import { PageHeader } from "@/components/shared/page-header";
import { StatisticCard } from "@/components/shared/statistic-card";

export default function QuestionBankPage() {
  // Simulated stats for UI parity
  const stats = {
    total: 120,
    active: 95,
  };

  return (
    <RoleGuard allowedRoles={[ROLES.SUPER_ADMIN, ROLES.TEACHER, ROLES.PRINCIPAL]}>
      <AppLayout>
        <PageContainer>
          <PageHeader
            title="Question Bank"
            description="Manage pools of questions for various assessments."
            breadcrumbs={[
              { label: "Dashboard", href: "/dashboard" },
              { label: "MyExam" },
              { label: "Question Bank" },
            ]}
            actions={
              <Link href="/myexam/question-bank/new">
                <Button className="bg-sd-primary hover:bg-sd-primary/90 text-white shadow-sm h-9">
                  <Plus className="w-4 h-4 mr-2" />
                  Add Question Bank
                </Button>
              </Link>
            }
          />

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-2">
            <StatisticCard title="Total Banks" value={stats.total} icon={Database} />
            <StatisticCard title="Active Banks" value={stats.active} icon={Database} colorClass="text-emerald-600" bgClass="bg-emerald-50" />
          </div>

          <QuestionBanksTable />
        </PageContainer>
      </AppLayout>
    </RoleGuard>
  );
}
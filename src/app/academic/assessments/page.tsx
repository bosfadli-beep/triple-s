import Link from "next/link";
import AppLayout from "@/components/layout/app-layout";
import AssessmentsTable from "@/components/academic/assessments-table";
import { Plus, FileEdit, Calculator, Target, BookCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PageContainer } from "@/components/shared/page-container";
import { PageHeader } from "@/components/shared/page-header";
import { StatisticCard } from "@/components/shared/statistic-card";

export default function AssessmentsPage() {
  // Simulated KPI data since we don't have a reliable `assessments` table populated yet
  const stats = {
    total: 42,
    upcoming: 8,
    completed: 34,
    avgPassing: "75%"
  };

  return (
    <AppLayout>
      <PageContainer>
        <PageHeader
          title="Assessments"
          description="Manage assignments, quizzes, and exams."
          breadcrumbs={[
            { label: "Dashboard", href: "/dashboard" },
            { label: "Academic" },
            { label: "Assessments" },
          ]}
          actions={
            <Link href="/academic/assessments/new">
              <Button className="bg-sd-primary hover:bg-sd-primary/90 text-white shadow-sm h-9">
                <Plus className="w-4 h-4 mr-2" />
                Add Assessment
              </Button>
            </Link>
          }
        />

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-2">
          <StatisticCard title="Total Assessments" value={stats.total} icon={FileEdit} />
          <StatisticCard title="Upcoming" value={stats.upcoming} icon={Target} colorClass="text-amber-600" bgClass="bg-amber-50" />
          <StatisticCard title="Completed" value={stats.completed} icon={BookCheck} colorClass="text-emerald-600" bgClass="bg-emerald-50" />
          <StatisticCard title="Avg Passing Grade" value={stats.avgPassing} icon={Calculator} colorClass="text-purple-600" bgClass="bg-purple-50" />
        </div>

        <AssessmentsTable />
      </PageContainer>
    </AppLayout>
  );
}
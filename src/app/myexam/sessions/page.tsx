import Link from "next/link";
import AppLayout from "@/components/layout/app-layout";
import { RoleGuard } from "@/components/auth/role-guard";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PageContainer } from "@/components/shared/page-container";
import { PageHeader } from "@/components/shared/page-header";
import ExamSessionsTable from "@/components/myexam/exam-sessions-table";

export default function ExamSessionsPage() {
  return (
    <RoleGuard allowedRoles={["Admin", "Teacher", "Principal"]}>
      <AppLayout>
        <PageContainer>
          <PageHeader
            title="Exam Sessions"
            description="Manage and schedule exam sessions."
            breadcrumbs={[
              { label: "Dashboard", href: "/dashboard" },
              { label: "MyExam" },
              { label: "Sessions" },
            ]}
            actions={
              <Link href="/myexam/sessions/new">
                <Button className="bg-sd-primary hover:bg-sd-primary/90 text-white shadow-sm h-9">
                  <Plus className="w-4 h-4 mr-2" />
                  Add Session
                </Button>
              </Link>
            }
          />
          <ExamSessionsTable />
        </PageContainer>
      </AppLayout>
    </RoleGuard>
  );
}

import AppLayout from "@/components/layout/app-layout";
import { RoleGuard } from "@/components/auth/role-guard";
import { PageContainer } from "@/components/shared/page-container";
import { PageHeader } from "@/components/shared/page-header";
import ExamSessionForm from "@/components/myexam/exam-session-form";

export default function NewExamSessionPage() {
  return (
    <RoleGuard allowedRoles={["Admin", "Teacher", "Principal"]}>
      <AppLayout>
        <PageContainer>
          <PageHeader
            title="Create Exam Session"
            description="Schedule a new examination session."
            breadcrumbs={[
              { label: "Dashboard", href: "/dashboard" },
              { label: "MyExam", href: "/myexam" },
              { label: "Sessions", href: "/myexam/sessions" },
              { label: "New" },
            ]}
          />
          <ExamSessionForm />
        </PageContainer>
      </AppLayout>
    </RoleGuard>
  );
}

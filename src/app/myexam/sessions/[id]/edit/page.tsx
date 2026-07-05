import AppLayout from "@/components/layout/app-layout";
import { RoleGuard } from "@/components/auth/role-guard";
import { PageContainer } from "@/components/shared/page-container";
import { PageHeader } from "@/components/shared/page-header";
import ExamSessionForm from "@/components/myexam/exam-session-form";

// Static mock data to simulate an existing record being fetched
const MOCK_SESSION_DATA = {
  id: "sess-1",
  exam_package_id: "pkg-1",
  session_name: "Morning Session - Room A",
  session_type: "Midterm",
  start_at: new Date(Date.now() + 86400000).toISOString(),
  end_at: new Date(Date.now() + 93600000).toISOString(),
  is_active: true,
};

export default function EditExamSessionPage() {
  return (
    <RoleGuard allowedRoles={["Admin", "Teacher", "Principal"]}>
      <AppLayout>
        <PageContainer>
          <PageHeader
            title="Edit Exam Session"
            description="Update the details of the exam session."
            breadcrumbs={[
              { label: "Dashboard", href: "/dashboard" },
              { label: "MyExam", href: "/myexam" },
              { label: "Sessions", href: "/myexam/sessions" },
              { label: "Edit" },
            ]}
          />
          <ExamSessionForm initialData={MOCK_SESSION_DATA} isEdit />
        </PageContainer>
      </AppLayout>
    </RoleGuard>
  );
}

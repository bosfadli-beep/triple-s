import AppLayout from "@/components/layout/app-layout";
import { RoleGuard } from "@/components/auth/role-guard";
import { PageContainer } from "@/components/shared/page-container";
import { PageHeader } from "@/components/shared/page-header";
import AssignStudentsForm from "@/components/myexam/assign-students-form";

interface AssignStudentsPageProps {
  params: {
    id: string;
  };
}

export default async function AssignStudentsPage({ params }: AssignStudentsPageProps) {
  const { id } = await params;

  return (
    <RoleGuard allowedRoles={["Admin", "Teacher", "Principal"]}>
      <AppLayout>
        <PageContainer>
          <PageHeader
            title="Assign Students"
            description="Manage student enrollment for this exam session."
            breadcrumbs={[
              { label: "Dashboard", href: "/dashboard" },
              { label: "MyExam", href: "/myexam" },
              { label: "Sessions", href: "/myexam/sessions" },
              { label: "Assign Students" },
            ]}
          />
          <AssignStudentsForm sessionId={id} />
        </PageContainer>
      </AppLayout>
    </RoleGuard>
  );
}

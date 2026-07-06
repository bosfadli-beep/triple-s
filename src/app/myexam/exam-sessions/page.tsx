"use client";
import AppLayout from "@/components/layout/app-layout";
import { PageContainer } from "@/components/shared/page-container";
import { PageHeader } from "@/components/shared/page-header";
import { RoleGuard } from "@/components/auth/role-guard";
import { ROLES } from "@/lib/permissions/permission-constants";
import ExamSessionsTable from "@/components/myexam/exam-sessions-table";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";

export default function ExamSessionsPage() {
  return (
    <RoleGuard allowedRoles={[ROLES.SUPER_ADMIN, ROLES.PRINCIPAL, ROLES.TEACHER, ROLES.CURRICULUM]}>
      <AppLayout>
        <PageContainer>
          <PageHeader
            title="Exam Sessions"
            description="Schedule and manage exam sessions. Assign classrooms and students."
            breadcrumbs={[{ label: "Dashboard", href: "/dashboard" }, { label: "MyExam" }, { label: "Exam Sessions" }]}
            actions={
              <Link href="/myexam/exam-sessions/new">
                <Button className="bg-sd-primary hover:bg-sd-primary/90 text-white shadow-sm h-9">
                  <Plus className="w-4 h-4 mr-2" />Schedule Session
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

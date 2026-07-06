"use client";
import AppLayout from "@/components/layout/app-layout";
import { PageContainer } from "@/components/shared/page-container";
import { PageHeader } from "@/components/shared/page-header";
import { RoleGuard } from "@/components/auth/role-guard";
import { ROLES } from "@/lib/permissions/permission-constants";
import TeacherAssignmentsTable from "@/components/academic/teacher-assignments-table";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";

export default function TeacherAssignmentsPage() {
  return (
    <RoleGuard allowedRoles={[ROLES.SUPER_ADMIN, ROLES.PRINCIPAL, ROLES.VICE_PRINCIPAL, ROLES.CURRICULUM]}>
      <AppLayout>
        <PageContainer>
          <PageHeader
            title="Teaching Assignments"
            description="Assign teachers to subjects and classrooms per semester."
            breadcrumbs={[{ label: "Dashboard", href: "/dashboard" }, { label: "Academic" }, { label: "Teaching Assignments" }]}
            actions={
              <Link href="/academic/teacher-assignments/new">
                <Button className="bg-sd-primary hover:bg-sd-primary/90 text-white shadow-sm h-9">
                  <Plus className="w-4 h-4 mr-2" />Assign Teacher
                </Button>
              </Link>
            }
          />
          <TeacherAssignmentsTable />
        </PageContainer>
      </AppLayout>
    </RoleGuard>
  );
}

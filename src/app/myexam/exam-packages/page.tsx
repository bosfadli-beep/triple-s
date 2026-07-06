"use client";
import AppLayout from "@/components/layout/app-layout";
import { PageContainer } from "@/components/shared/page-container";
import { PageHeader } from "@/components/shared/page-header";
import { RoleGuard } from "@/components/auth/role-guard";
import { ROLES } from "@/lib/permissions/permission-constants";
import ExamPackagesTable from "@/components/myexam/exam-packages-table";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";

export default function ExamPackagesPage() {
  return (
    <RoleGuard allowedRoles={[ROLES.SUPER_ADMIN, ROLES.PRINCIPAL, ROLES.TEACHER, ROLES.CURRICULUM]}>
      <AppLayout>
        <PageContainer>
          <PageHeader
            title="Exam Packages"
            description="Build and manage exam packages from the question bank."
            breadcrumbs={[{ label: "Dashboard", href: "/dashboard" }, { label: "MyExam" }, { label: "Exam Packages" }]}
            actions={
              <Link href="/myexam/exam-packages/new">
                <Button className="bg-sd-primary hover:bg-sd-primary/90 text-white shadow-sm h-9">
                  <Plus className="w-4 h-4 mr-2" />New Exam Package
                </Button>
              </Link>
            }
          />
          <ExamPackagesTable />
        </PageContainer>
      </AppLayout>
    </RoleGuard>
  );
}

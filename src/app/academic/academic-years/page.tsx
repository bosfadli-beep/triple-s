"use client";
import AppLayout from "@/components/layout/app-layout";
import { PageContainer } from "@/components/shared/page-container";
import { PageHeader } from "@/components/shared/page-header";
import { RoleGuard } from "@/components/auth/role-guard";
import { ROLES } from "@/lib/permissions/permission-constants";
import AcademicYearsTable from "@/components/academic/academic-years-table";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";

export default function AcademicYearsPage() {
  return (
    <RoleGuard allowedRoles={[ROLES.SUPER_ADMIN, ROLES.PRINCIPAL, ROLES.VICE_PRINCIPAL]}>
      <AppLayout>
        <PageContainer>
          <PageHeader
            title="Academic Years"
            description="Manage academic years and activate the current year."
            breadcrumbs={[{ label: "Dashboard", href: "/dashboard" }, { label: "Academic" }, { label: "Academic Years" }]}
            actions={
              <Link href="/academic/academic-years/new">
                <Button className="bg-sd-primary hover:bg-sd-primary/90 text-white shadow-sm h-9">
                  <Plus className="w-4 h-4 mr-2" />Add Academic Year
                </Button>
              </Link>
            }
          />
          <AcademicYearsTable />
        </PageContainer>
      </AppLayout>
    </RoleGuard>
  );
}

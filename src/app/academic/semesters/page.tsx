"use client";
import AppLayout from "@/components/layout/app-layout";
import { PageContainer } from "@/components/shared/page-container";
import { PageHeader } from "@/components/shared/page-header";
import { RoleGuard } from "@/components/auth/role-guard";
import { ROLES } from "@/lib/permissions/permission-constants";
import SemestersTable from "@/components/academic/semesters-table";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";

export default function SemestersPage() {
  return (
    <RoleGuard allowedRoles={[ROLES.SUPER_ADMIN, ROLES.PRINCIPAL, ROLES.VICE_PRINCIPAL]}>
      <AppLayout>
        <PageContainer>
          <PageHeader
            title="Semesters"
            description="Manage semesters and set the active semester."
            breadcrumbs={[{ label: "Dashboard", href: "/dashboard" }, { label: "Academic" }, { label: "Semesters" }]}
            actions={
              <Link href="/academic/semesters/new">
                <Button className="bg-sd-primary hover:bg-sd-primary/90 text-white shadow-sm h-9">
                  <Plus className="w-4 h-4 mr-2" />Add Semester
                </Button>
              </Link>
            }
          />
          <SemestersTable />
        </PageContainer>
      </AppLayout>
    </RoleGuard>
  );
}

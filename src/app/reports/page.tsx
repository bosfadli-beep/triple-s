"use client";
import AppLayout from "@/components/layout/app-layout";
import { PageContainer } from "@/components/shared/page-container";
import { PageHeader } from "@/components/shared/page-header";
import { EmptyState } from "@/components/shared/empty-state";
import { BarChart3 } from "lucide-react";
import { RoleGuard } from "@/components/auth/role-guard";
import { PermissionService } from "@/lib/permissions/permission-service";

export default function ReportsPage() {
  return (
    <RoleGuard requiredAction={PermissionService.ACTIONS.VIEW}>
      <AppLayout>
        <PageContainer>
          <PageHeader
            title="Reports"
            description="Generate statistical analysis and academic reports."
            breadcrumbs={[
              { label: "Dashboard", href: "/dashboard" },
              { label: "Operations" },
              { label: "Reports" },
            ]}
          />
          <div className="bg-white rounded-xl shadow-sm overflow-hidden p-6 border-0">
             <EmptyState
                icon={BarChart3}
                title="Reports Module Coming Soon"
                description="This module is currently under development. Please check back later."
             />
          </div>
        </PageContainer>
      </AppLayout>
    </RoleGuard>
  );
}

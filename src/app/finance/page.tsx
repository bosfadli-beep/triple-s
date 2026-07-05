"use client";
import AppLayout from "@/components/layout/app-layout";
import { PageContainer } from "@/components/shared/page-container";
import { PageHeader } from "@/components/shared/page-header";
import { EmptyState } from "@/components/shared/empty-state";
import { Wallet } from "lucide-react";
import { RoleGuard } from "@/components/auth/role-guard";
import { PermissionService } from "@/lib/permissions/permission-service";

export default function FinancePage() {
  return (
    <RoleGuard requiredAction={PermissionService.ACTIONS.VIEW}>
      <AppLayout>
        <PageContainer>
          <PageHeader
            title="Finance"
            description="Manage tuition, invoices, and payments."
            breadcrumbs={[
              { label: "Dashboard", href: "/dashboard" },
              { label: "Operations" },
              { label: "Finance" },
            ]}
          />
          <div className="bg-white rounded-xl shadow-sm overflow-hidden p-6 border-0">
             <EmptyState
                icon={Wallet}
                title="Finance Module Coming Soon"
                description="This module is currently under development. Please check back later."
             />
          </div>
        </PageContainer>
      </AppLayout>
    </RoleGuard>
  );
}

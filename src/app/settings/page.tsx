"use client";
import AppLayout from "@/components/layout/app-layout";
import { PageContainer } from "@/components/shared/page-container";
import { PageHeader } from "@/components/shared/page-header";
import { EmptyState } from "@/components/shared/empty-state";
import { Settings } from "lucide-react";
import { RoleGuard } from "@/components/auth/role-guard";

export default function SettingsPage() {
  return (
    <RoleGuard allowedRoles={["Admin"]}>
      <AppLayout>
        <PageContainer>
          <PageHeader
            title="Settings"
            description="System configurations and preferences."
            breadcrumbs={[
              { label: "Dashboard", href: "/dashboard" },
              { label: "Settings" },
            ]}
          />
          <div className="bg-white rounded-xl shadow-sm overflow-hidden p-6 border-0">
             <EmptyState
                icon={Settings}
                title="Settings Module Coming Soon"
                description="This module is currently under development. Please check back later."
             />
          </div>
        </PageContainer>
      </AppLayout>
    </RoleGuard>
  );
}

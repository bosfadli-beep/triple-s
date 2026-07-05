"use client";
import AppLayout from "@/components/layout/app-layout";
import { PageContainer } from "@/components/shared/page-container";
import { PageHeader } from "@/components/shared/page-header";
import { RoleGuard } from "@/components/auth/role-guard";
import { ROLES } from "@/lib/permissions/permission-constants";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { BillingTypesTab } from "@/components/finance/billing-types-tab";
import { BillingsTab } from "@/components/finance/billings-tab";
import { StudentBillingsTab } from "@/components/finance/student-billings-tab";

export default function FinancePage() {
  return (
    <RoleGuard allowedRoles={[ROLES.SUPER_ADMIN, ROLES.PRINCIPAL, ROLES.FINANCE]}>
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
             <Tabs defaultValue="billing-types" className="w-full">
                <TabsList className="mb-4">
                   <TabsTrigger value="billing-types">Billing Types</TabsTrigger>
                   <TabsTrigger value="billings">Billings</TabsTrigger>
                   <TabsTrigger value="student-billings">Student Billings</TabsTrigger>
                </TabsList>
                <TabsContent value="billing-types">
                   <BillingTypesTab />
                </TabsContent>
                <TabsContent value="billings">
                   <BillingsTab />
                </TabsContent>
                <TabsContent value="student-billings">
                   <StudentBillingsTab />
                </TabsContent>
             </Tabs>
          </div>
        </PageContainer>
      </AppLayout>
    </RoleGuard>
  );
}

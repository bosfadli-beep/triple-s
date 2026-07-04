"use client";
import AppLayout from "@/components/layout/app-layout";
import { PageContainer } from "@/components/shared/page-container";
import { PageHeader } from "@/components/shared/page-header";
import { Card, CardHeader, CardContent } from "@/components/ui/card";
import { RoleGuard } from "@/components/auth/role-guard";
import { ROLES } from "@/lib/permissions/permission-constants";
import Link from "next/link";
import { MockReportsService } from "@/lib/services/mock-reports-service";

export default function ReportsPage() {
  const categories = MockReportsService.getReportCategories();

  return (
    <RoleGuard allowedRoles={[ROLES.SUPER_ADMIN, ROLES.PRINCIPAL, ROLES.TEACHER]}>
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

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mt-6">
            {categories.map((category, index) => {
              const Icon = category.icon;
              return (
                <Link key={index} href={category.href} className="block group">
                  <Card className="h-full border border-slate-200 shadow-sm transition-all hover:shadow-md hover:border-sd-primary/50 cursor-pointer">
                    <CardHeader className="pb-3 flex flex-row items-center gap-4">
                      <div className={`p-3 rounded-xl ${category.bgClass} group-hover:scale-105 transition-transform`}>
                        <Icon className={`w-6 h-6 ${category.colorClass}`} />
                      </div>
                      <h3 className="font-semibold text-slate-900 text-lg group-hover:text-sd-primary transition-colors">
                        {category.title}
                      </h3>
                    </CardHeader>
                    <CardContent>
                      <p className="text-slate-500 text-sm leading-relaxed">
                        {category.description}
                      </p>
                    </CardContent>
                  </Card>
                </Link>
              );
            })}
          </div>
        </PageContainer>
      </AppLayout>
    </RoleGuard>
  );
}

"use client";
import AppLayout from "@/components/layout/app-layout";
import { PageContainer } from "@/components/shared/page-container";
import { PageHeader } from "@/components/shared/page-header";
import { RoleGuard } from "@/components/auth/role-guard";
import Link from "next/link";
import {
  FileText,
  Tags,
  Ticket,
  AlertCircle,
  CalendarClock
} from "lucide-react";

export default function FinancePage() {
  const financeModules = [
    {
      title: "Billing Types",
      description: "Manage types of bills such as Tuition, Extracurricular, etc.",
      icon: FileText,
      href: "/finance/billing-types",
      color: "text-blue-600",
      bgColor: "bg-blue-100",
    },
    {
      title: "Payment Categories",
      description: "Setup categories for different payment classifications.",
      icon: Tags,
      href: "/finance/payment-categories",
      color: "text-green-600",
      bgColor: "bg-green-100",
    },
    {
      title: "Discounts",
      description: "Configure available discounts for student billings.",
      icon: Ticket,
      href: "/finance/discounts",
      color: "text-purple-600",
      bgColor: "bg-purple-100",
    },
    {
      title: "Penalties",
      description: "Setup penalties for late payments.",
      icon: AlertCircle,
      href: "/finance/penalties",
      color: "text-red-600",
      bgColor: "bg-red-100",
    },
    {
      title: "Payment Periods",
      description: "Manage active periods for financial transactions.",
      icon: CalendarClock,
      href: "/finance/payment-periods",
      color: "text-orange-600",
      bgColor: "bg-orange-100",
    },
  ];

  return (
    <RoleGuard allowedRoles={["Admin", "Principal"]}>
      <AppLayout>
        <PageContainer>
          <PageHeader
            title="Finance"
            description="Manage tuition, invoices, and payments master data."
            breadcrumbs={[
              { label: "Dashboard", href: "/dashboard" },
              { label: "Operations" },
              { label: "Finance" },
            ]}
          />

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mt-6">
            {financeModules.map((module) => {
              const Icon = module.icon;
              return (
                <Link key={module.href} href={module.href} className="group">
                  <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 transition-all hover:shadow-md hover:border-blue-100 h-full flex flex-col">
                    <div className="flex items-center gap-4 mb-4">
                      <div className={`p-3 rounded-lg ${module.bgColor}`}>
                        <Icon className={`w-6 h-6 ${module.color}`} />
                      </div>
                      <h3 className="font-semibold text-gray-900 group-hover:text-blue-700 transition-colors">
                        {module.title}
                      </h3>
                    </div>
                    <p className="text-sm text-gray-500 flex-grow">
                      {module.description}
                    </p>
                  </div>
                </Link>
              );
            })}
          </div>
        </PageContainer>
      </AppLayout>
    </RoleGuard>
  );
}

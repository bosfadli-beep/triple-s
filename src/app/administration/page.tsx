"use client";

import AppLayout from "@/components/layout/app-layout";
import { PageContainer } from "@/components/shared/page-container";
import { PageHeader } from "@/components/shared/page-header";
import { RoleGuard } from "@/components/auth/role-guard";
import { ROLES } from "@/lib/permissions/permission-constants";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Building2, FileText, Archive, Package, Printer } from "lucide-react";
import Link from "next/link";

const adminModules = [
  {
    icon: FileText,
    title: "Student Documents",
    description: "Manage enrollment documents, status records, transfer letters, and graduation documents.",
    href: "/administration/student-documents",
    colorClass: "text-blue-600",
    bgClass: "bg-blue-50",
  },
  {
    icon: FileText,
    title: "Letters",
    description: "Generate certificates of enrollment, transfer letters, graduation letters, and official correspondence.",
    href: "/administration/letters",
    colorClass: "text-violet-600",
    bgClass: "bg-violet-50",
  },
  {
    icon: Archive,
    title: "Archives",
    description: "Maintain organized archives for student records, teacher files, and school documents.",
    href: "/administration/archives",
    colorClass: "text-amber-600",
    bgClass: "bg-amber-50",
  },
  {
    icon: Package,
    title: "Inventory",
    description: "Track school furniture, electronics, and learning equipment inventory.",
    href: "/administration/inventory",
    colorClass: "text-emerald-600",
    bgClass: "bg-emerald-50",
  },
  {
    icon: Building2,
    title: "Assets",
    description: "Manage school buildings, rooms, and physical assets.",
    href: "/administration/assets",
    colorClass: "text-sd-primary",
    bgClass: "bg-sd-primary/10",
  },
  {
    icon: Printer,
    title: "Print Center",
    description: "Generate and print official documents, labels, QR cards, and certificates.",
    href: "/administration/print-center",
    colorClass: "text-slate-600",
    bgClass: "bg-slate-100",
  },
];

export default function AdministrationPage() {
  return (
    <RoleGuard allowedRoles={[ROLES.SUPER_ADMIN, ROLES.PRINCIPAL, ROLES.VICE_PRINCIPAL]}>
      <AppLayout>
        <PageContainer>
          <PageHeader
            title="Administration"
            description="Manage school administration, documents, archives, and assets."
            breadcrumbs={[
              { label: "Dashboard", href: "/dashboard" },
              { label: "Administration" },
            ]}
          />

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {adminModules.map((mod, index) => {
              const Icon = mod.icon;
              return (
                <Link key={index} href={mod.href} className="block group">
                  <Card className="h-full border border-slate-100 shadow-sm hover:shadow-md hover:border-sd-primary/30 transition-all cursor-pointer">
                    <CardHeader className="pb-3 flex flex-row items-center gap-4">
                      <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${mod.bgClass} group-hover:scale-105 transition-transform shrink-0`}>
                        <Icon className={`w-6 h-6 ${mod.colorClass}`} />
                      </div>
                      <h3 className="font-semibold text-slate-900 text-base group-hover:text-sd-primary transition-colors">{mod.title}</h3>
                    </CardHeader>
                    <CardContent>
                      <p className="text-slate-500 text-sm leading-relaxed">{mod.description}</p>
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

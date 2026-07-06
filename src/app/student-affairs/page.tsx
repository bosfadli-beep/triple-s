"use client";

import AppLayout from "@/components/layout/app-layout";
import { PageContainer } from "@/components/shared/page-container";
import { PageHeader } from "@/components/shared/page-header";
import { StatisticCard } from "@/components/shared/statistic-card";
import { RoleGuard } from "@/components/auth/role-guard";
import { ROLES } from "@/lib/permissions/permission-constants";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { HeartHandshake, AlertTriangle, MessageCircle, Trophy, Star } from "lucide-react";
import Link from "next/link";

const saModules = [
  {
    icon: AlertTriangle,
    title: "Violations",
    description: "Record and track student disciplinary violations, warnings, and sanctions.",
    href: "/student-affairs/violations",
    colorClass: "text-red-600",
    bgClass: "bg-red-50",
  },
  {
    icon: MessageCircle,
    title: "Counseling",
    description: "Schedule and record counseling sessions for students requiring guidance.",
    href: "/student-affairs/counseling",
    colorClass: "text-blue-600",
    bgClass: "bg-blue-50",
  },
  {
    icon: Trophy,
    title: "Achievements",
    description: "Document student achievements, competitions, and awards.",
    href: "/student-affairs/achievements",
    colorClass: "text-amber-600",
    bgClass: "bg-amber-50",
  },
  {
    icon: Star,
    title: "Extracurricular",
    description: "Manage extracurricular activities, clubs, and student participation.",
    href: "/student-affairs/extracurricular",
    colorClass: "text-violet-600",
    bgClass: "bg-violet-50",
  },
];

export default function StudentAffairsPage() {
  return (
    <RoleGuard allowedRoles={[ROLES.SUPER_ADMIN, ROLES.PRINCIPAL, ROLES.STUDENT_AFFAIRS, ROLES.VICE_PRINCIPAL]}>
      <AppLayout>
        <PageContainer>
          <PageHeader
            title="Student Affairs"
            description="Manage student discipline, counseling, achievements, and extracurricular activities."
            breadcrumbs={[
              { label: "Dashboard", href: "/dashboard" },
              { label: "Student Affairs" },
            ]}
          />

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <StatisticCard title="Open Violations" value={0} icon={AlertTriangle} colorClass="text-red-600" bgClass="bg-red-50" />
            <StatisticCard title="Counseling Sessions" value={0} icon={MessageCircle} colorClass="text-blue-600" bgClass="bg-blue-50" />
            <StatisticCard title="Achievements" value={0} icon={Trophy} colorClass="text-amber-600" bgClass="bg-amber-50" />
            <StatisticCard title="Active Extracurricular" value={0} icon={Star} colorClass="text-violet-600" bgClass="bg-violet-50" />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {saModules.map((mod, index) => {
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

          <Card className="border border-slate-100 shadow-sm">
            <CardHeader className="pb-2">
              <div className="flex items-center gap-2">
                <HeartHandshake className="w-5 h-5 text-sd-primary" />
                <h2 className="text-base font-semibold text-slate-800">Recent Activity</h2>
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-center py-8 text-slate-400 text-sm">
                No recent student affairs activity.
              </div>
            </CardContent>
          </Card>
        </PageContainer>
      </AppLayout>
    </RoleGuard>
  );
}

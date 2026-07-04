"use client";

import { PageHeader } from "@/components/shared/page-header";
import { StatisticCard } from "@/components/shared/statistic-card";
import { Bell, CalendarDays, FileText, Wallet, UserCircle } from "lucide-react";
import Link from "next/link";
import { RoleGuard } from "@/components/auth/role-guard";
import { ROLES } from "@/lib/permissions/permission-constants";

export default function ParentDashboardPage() {
  return (
    <RoleGuard allowedRoles={[ROLES.SUPER_ADMIN, ROLES.PARENT]}>
      <div className="space-y-6">
        <PageHeader
          title="Parent Dashboard"
          description="Overview of your child's academic progress and school information."
        />

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          <Link href="/parent/announcements" className="block h-full hover:-translate-y-1 transition-transform">
            <StatisticCard
              title="Announcements"
              value="3 New"
              icon={Bell}
              colorClass="text-amber-500"
              bgClass="bg-amber-50"
            />
          </Link>

          <Link href="/parent/attendance" className="block h-full hover:-translate-y-1 transition-transform">
            <StatisticCard
              title="Attendance"
              value="Present"
              icon={CalendarDays}
              colorClass="text-emerald-500"
              bgClass="bg-emerald-50"
              trend={{ value: "Today", isPositive: true }}
            />
          </Link>

          <Link href="/parent/exam-results" className="block h-full hover:-translate-y-1 transition-transform">
            <StatisticCard
              title="Exam Results"
              value="View"
              icon={FileText}
              colorClass="text-blue-500"
              bgClass="bg-blue-50"
            />
          </Link>

          <Link href="/parent/finance" className="block h-full hover:-translate-y-1 transition-transform">
            <StatisticCard
              title="Finance"
              value="Pending"
              icon={Wallet}
              colorClass="text-red-500"
              bgClass="bg-red-50"
            />
          </Link>

          <Link href="/parent/profile" className="block h-full hover:-translate-y-1 transition-transform">
            <StatisticCard
              title="Profile"
              value="Manage"
              icon={UserCircle}
              colorClass="text-purple-500"
              bgClass="bg-purple-50"
            />
          </Link>
        </div>
      </div>
    </RoleGuard>
  );
}

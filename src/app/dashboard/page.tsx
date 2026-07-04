"use client";

import AppLayout from "@/components/layout/app-layout";
import UserCard from "@/components/dashboard/user-card";
import { PageContainer } from "@/components/shared/page-container";
import AcademicSummary from "@/components/dashboard/academic-summary";
import FinanceSummary from "@/components/dashboard/finance-summary";
import MyExamSummary from "@/components/dashboard/myexam-summary";
import QuickActions from "@/components/dashboard/quick-actions";
import PinnedMenu from "@/components/dashboard/pinned-menu";
import RecentActivity from "@/components/dashboard/recent-activity";
import UpcomingTasks from "@/components/dashboard/upcoming-tasks";

export default function DashboardPage() {
  return (
    <AppLayout>
      <PageContainer>
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Dashboard Overview</h1>
            <p className="text-sm text-slate-500 mt-1">Here is what is happening at SD Presiden today.</p>
          </div>
          <div className="flex gap-2">
            <button className="px-4 py-2 bg-white border border-slate-200 text-sm font-medium rounded-lg text-slate-700 hover:bg-slate-50 transition-colors shadow-sm">
              Generate Report
            </button>
          </div>
        </div>

        <UserCard />

        <AcademicSummary />

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Content Area - Left 2 Columns */}
          <div className="lg:col-span-2 space-y-6">
            <RecentActivity />
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <FinanceSummary />
              <MyExamSummary />
            </div>
          </div>

          {/* Sidebar Area - Right Column */}
          <div className="space-y-6">
            <QuickActions />
            <PinnedMenu />
            <UpcomingTasks />
          </div>
        </div>
      </PageContainer>
    </AppLayout>
  );
}
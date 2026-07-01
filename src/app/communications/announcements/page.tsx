import Link from "next/link";
import AppLayout from "@/components/layout/app-layout";
import AnnouncementsTable from "@/components/communications/announcements-table";
import { Plus, Bell, Megaphone, Users, UserCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PageContainer } from "@/components/shared/page-container";
import { PageHeader } from "@/components/shared/page-header";
import { StatisticCard } from "@/components/shared/statistic-card";

export default function AnnouncementsPage() {
  // Simulated KPI data for Announcements
  const stats = {
    total: 24,
    published: 18,
    drafts: 4,
    archived: 2
  };

  return (
    <AppLayout>
      <PageContainer>
        <PageHeader
          title="Announcements"
          description="Broadcast important messages to students, teachers, or parents."
          breadcrumbs={[
            { label: "Dashboard", href: "/dashboard" },
            { label: "Communications" },
            { label: "Announcements" },
          ]}
          actions={
            <Link href="/communications/announcements/new">
              <Button className="bg-sd-primary hover:bg-sd-primary/90 text-white shadow-sm h-9">
                <Plus className="w-4 h-4 mr-2" />
                New Announcement
              </Button>
            </Link>
          }
        />

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-2">
          <StatisticCard title="Total Announcements" value={stats.total} icon={Megaphone} />
          <StatisticCard title="Published" value={stats.published} icon={Bell} colorClass="text-emerald-600" bgClass="bg-emerald-50" />
          <StatisticCard title="Drafts" value={stats.drafts} icon={Users} colorClass="text-slate-600" bgClass="bg-slate-100" />
          <StatisticCard title="Archived" value={stats.archived} icon={UserCheck} colorClass="text-amber-600" bgClass="bg-amber-50" />
        </div>

        <AnnouncementsTable />
      </PageContainer>
    </AppLayout>
  );
}
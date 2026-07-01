"use client";

import Link from "next/link";
import AppLayout from "@/components/layout/app-layout";
import TeachersTable from "@/components/academic/teachers-table";
import { Plus, Users, UserCheck, UserMinus, Clock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PageContainer } from "@/components/shared/page-container";
import { PageHeader } from "@/components/shared/page-header";
import { StatisticCard } from "@/components/shared/statistic-card";
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase-client";

export default function TeachersPage() {
  const [stats, setStats] = useState({ total: 0, active: 0, inactive: 0, onLeave: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const [
          { count: totalCount },
          { count: activeCount },
          { count: inactiveCount },
          { count: leaveCount },
        ] = await Promise.all([
          supabase.from("teachers").select('*', { count: 'exact', head: true }),
          supabase.from("teachers").select('*', { count: 'exact', head: true }).eq('status', 'Active'),
          supabase.from("teachers").select('*', { count: 'exact', head: true }).in('status', ['Inactive', 'Resigned']),
          supabase.from("teachers").select('*', { count: 'exact', head: true }).eq('status', 'On Leave'),
        ]);

        setStats({
          total: totalCount || 0,
          active: activeCount || 0,
          inactive: inactiveCount || 0,
          onLeave: leaveCount || 0,
        });
      } catch (err) {
        console.error("Error loading stats", err);
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  return (
    <AppLayout>
      <PageContainer>
        <PageHeader
          title="Teachers Directory"
          description="Manage teaching staff and their details."
          breadcrumbs={[
            { label: "Dashboard", href: "/dashboard" },
            { label: "Academic" },
            { label: "Teachers" },
          ]}
          actions={
            <Link href="/academic/teachers/new">
              <Button className="bg-sd-primary hover:bg-sd-primary/90 text-white shadow-sm h-9">
                <Plus className="w-4 h-4 mr-2" />
                Add Teacher
              </Button>
            </Link>
          }
        />

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-2">
          <StatisticCard title="Total Teachers" value={stats.total} icon={Users} loading={loading} />
          <StatisticCard title="Active Teachers" value={stats.active} icon={UserCheck} loading={loading} colorClass="text-emerald-600" bgClass="bg-emerald-50" />
          <StatisticCard title="Inactive/Resigned" value={stats.inactive} icon={UserMinus} loading={loading} colorClass="text-red-600" bgClass="bg-red-50" />
          <StatisticCard title="On Leave" value={stats.onLeave} icon={Clock} loading={loading} colorClass="text-amber-600" bgClass="bg-amber-50" />
        </div>

        <TeachersTable />
      </PageContainer>
    </AppLayout>
  );
}
"use client";

import Link from "next/link";
import AppLayout from "@/components/layout/app-layout";
import StudentsTable from "@/components/students/students-table";
import { Plus, Upload, Download, Users, UserCheck, UserMinus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PageContainer } from "@/components/shared/page-container";
import { PageHeader } from "@/components/shared/page-header";
import { StatisticCard } from "@/components/shared/statistic-card";
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase-client";

export default function StudentsPage() {
  const [stats, setStats] = useState({ total: 0, male: 0, female: 0, inactive: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const [
          { count: totalCount },
          { count: maleCount },
          { count: femaleCount },
          { count: inactiveCount },
        ] = await Promise.all([
          supabase.from("students").select('*', { count: 'exact', head: true }),
          supabase.from("students").select('*', { count: 'exact', head: true }).eq('gender', 'L'),
          supabase.from("students").select('*', { count: 'exact', head: true }).eq('gender', 'P'),
          supabase.from("students").select('*', { count: 'exact', head: true }).neq('status', 'Active'),
        ]);

        setStats({
          total: totalCount || 0,
          male: maleCount || 0,
          female: femaleCount || 0,
          inactive: inactiveCount || 0,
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
          title="Students Directory"
          description="Manage student records, enrollments, and academic statuses."
          breadcrumbs={[
            { label: "Dashboard", href: "/dashboard" },
            { label: "Students" },
          ]}
          actions={
            <>
              <Link href="/students/import">
                <Button variant="outline" className="bg-white hover:bg-slate-50 border-slate-200 text-slate-700 h-9">
                  <Upload className="w-4 h-4 mr-2" />
                  Import
                </Button>
              </Link>
              <Button variant="outline" className="bg-white hover:bg-slate-50 border-slate-200 text-slate-700 h-9">
                <Download className="w-4 h-4 mr-2" />
                Export
              </Button>
              <Link href="/students/new">
                <Button className="bg-sd-primary hover:bg-sd-primary/90 text-white shadow-sm h-9">
                  <Plus className="w-4 h-4 mr-2" />
                  Add Student
                </Button>
              </Link>
            </>
          }
        />

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-2">
          <StatisticCard title="Total Students" value={stats.total} icon={Users} loading={loading} />
          <StatisticCard title="Male Students" value={stats.male} icon={UserCheck} loading={loading} colorClass="text-blue-600" bgClass="bg-blue-50" />
          <StatisticCard title="Female Students" value={stats.female} icon={UserCheck} loading={loading} colorClass="text-pink-600" bgClass="bg-pink-50" />
          <StatisticCard title="Inactive/Transferred" value={stats.inactive} icon={UserMinus} loading={loading} colorClass="text-amber-600" bgClass="bg-amber-50" />
        </div>

        <StudentsTable />
      </PageContainer>
    </AppLayout>
  );
}
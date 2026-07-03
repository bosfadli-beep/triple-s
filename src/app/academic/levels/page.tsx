"use client";

import Link from "next/link";
import AppLayout from "@/components/layout/app-layout";
import LevelsTable from "@/components/academic/levels-table";
import { Plus, Layers } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PageContainer } from "@/components/shared/page-container";
import { PageHeader } from "@/components/shared/page-header";
import { StatisticCard } from "@/components/shared/statistic-card";
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase-client";

export default function LevelsPage() {
  const [stats, setStats] = useState({ total: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const { count: totalCount } = await supabase
          .from("levels")
          .select('*', { count: 'exact', head: true });

        setStats({
          total: totalCount || 0,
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
          title="Academic Levels"
          description="Manage grade levels and educational stages."
          breadcrumbs={[
            { label: "Dashboard", href: "/dashboard" },
            { label: "Academic" },
            { label: "Levels" },
          ]}
          actions={
            <Link href="/academic/levels/new">
              <Button className="bg-sd-primary hover:bg-sd-primary/90 text-white shadow-sm h-9">
                <Plus className="w-4 h-4 mr-2" />
                Add Level
              </Button>
            </Link>
          }
        />

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-2">
          <StatisticCard title="Total Levels" value={stats.total} icon={Layers} loading={loading} />
        </div>

        <LevelsTable />
      </PageContainer>
    </AppLayout>
  );
}

"use client";

import { useEffect, useState } from "react";
import AppLayout from "@/components/layout/app-layout";
import { RoleGuard } from "@/components/auth/role-guard";
import { PageContainer } from "@/components/shared/page-container";
import { PageHeader } from "@/components/shared/page-header";
import { StatisticCard } from "@/components/shared/statistic-card";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { supabase } from "@/lib/supabase-client";
import { Bot, MessageSquare, Cpu, Zap, Activity } from "lucide-react";
import { AIProviderCard } from "@/components/ai/ai-provider-card";
import { AIProvider, AIJob } from "@/components/ai/types";
import { JobHistoryTable } from "@/components/ai/job-history-table";

export default function AIDashboardPage() {
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({ providers: 0, prompts: 0, jobsToday: 0, tokens: 0 });
  const [recentJobs, setRecentJobs] = useState<AIJob[]>([]);
  const [activeProviders, setActiveProviders] = useState<AIProvider[]>([]);

  useEffect(() => {
    let isMounted = true;
    const loadDashboard = async () => {
      setLoading(true);
      try {
        const today = new Date().toISOString().split('T')[0];

        const [
          { count: pCount },
          { count: prCount },
          { count: jCount },
          { data: recentProviders },
          { data: recentJ }
        ] = await Promise.all([
          supabase.from("ai_providers").select('*', { count: 'exact', head: true }).eq('status', 'Active'),
          supabase.from("ai_prompts").select('*', { count: 'exact', head: true }).eq('status', 'Active'),
          supabase.from("ai_jobs").select('*', { count: 'exact', head: true }).gte('created_at', today),
          supabase.from("ai_providers").select('*').eq('status', 'Active').limit(2),
          supabase.from("ai_jobs").select(`
            id, status, started_at, completed_at, tokens_used, error_message, created_at,
            ai_prompts ( name, code ), ai_providers ( name )
          `).order('created_at', { ascending: false }).limit(5)
        ]);

        if (isMounted) {
          setStats({
             providers: pCount || 0,
             prompts: prCount || 0,
             jobsToday: jCount || 0,
             tokens: 12500 // Mock accumulated token aggregation
          });
          if (recentProviders) setActiveProviders(recentProviders as AIProvider[]);
          if (recentJ) setRecentJobs(recentJ as unknown as AIJob[]);
        }
      } catch (e) {
        console.error(e);
      } finally {
        if (isMounted) setLoading(false);
      }
    };
    loadDashboard();
    return () => { isMounted = false; };
  }, []);

  return (
    <RoleGuard allowedRoles={["Admin", "Teacher", "Principal"]}>
      <AppLayout>
        <PageContainer>
          <PageHeader
            title="AI Center Dashboard"
            description="Overview of AI services, usage, and system health."
            breadcrumbs={[
              { label: "Dashboard", href: "/dashboard" },
              { label: "AI Center" },
            ]}
          />

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
            <StatisticCard title="Active Providers" value={stats.providers} icon={Server} loading={loading} />
            <StatisticCard title="Active Prompts" value={stats.prompts} icon={MessageSquare} loading={loading} colorClass="text-emerald-600" bgClass="bg-emerald-50" />
            <StatisticCard title="Jobs Today" value={stats.jobsToday} icon={Activity} loading={loading} colorClass="text-blue-600" bgClass="bg-blue-50" />
            <StatisticCard title="Tokens Used (Month)" value={stats.tokens.toLocaleString()} icon={Zap} loading={loading} colorClass="text-amber-600" bgClass="bg-amber-50" />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 space-y-6">
              <Card className="border-0 shadow-sm bg-white">
                <CardHeader className="border-b border-slate-100 pb-4">
                  <CardTitle className="text-lg font-semibold flex items-center gap-2">
                    <Cpu className="w-5 h-5 text-sd-primary" />
                    Recent AI Processing Jobs
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-0">
                  <JobHistoryTable jobs={recentJobs} loading={loading} />
                </CardContent>
              </Card>
            </div>

            <div className="space-y-6">
              <Card className="border-0 shadow-sm bg-white">
                <CardHeader className="border-b border-slate-100 pb-4">
                  <CardTitle className="text-lg font-semibold flex items-center gap-2">
                    <Bot className="w-5 h-5 text-sd-secondary" />
                    Primary Providers
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-4 space-y-4">
                  {loading ? (
                    <div className="h-32 bg-slate-50 animate-pulse rounded-xl"></div>
                  ) : activeProviders.length === 0 ? (
                    <div className="text-center p-6 text-sm text-slate-500">No active providers found.</div>
                  ) : (
                    activeProviders.map(p => <AIProviderCard key={p.id} provider={p} />)
                  )}
                </CardContent>
              </Card>
            </div>
          </div>

        </PageContainer>
      </AppLayout>
    </RoleGuard>
  );
}
import { Server } from "lucide-react";

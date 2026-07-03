"use client";

import { useEffect, useState } from "react";
import AppLayout from "@/components/layout/app-layout";
import { RoleGuard } from "@/components/auth/role-guard";
import { PageContainer } from "@/components/shared/page-container";
import { PageHeader } from "@/components/shared/page-header";
import { FilterToolbar } from "@/components/shared/filter-toolbar";
import { supabase } from "@/lib/supabase-client";
import { AIJob } from "@/components/ai/types";
import { JobHistoryTable } from "@/components/ai/job-history-table";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Card } from "@/components/ui/card";

export default function AIJobsPage() {
  const [jobs, setJobs] = useState<AIJob[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");

  // Pagination
  const [page, setPage] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const pageSize = 10;

  useEffect(() => {
    let isMounted = true;

    const loadJobs = async () => {
      setLoading(true);
      try {
        let query = supabase
          .from("ai_jobs")
          .select(`
            id,
            status,
            started_at,
            completed_at,
            tokens_used,
            error_message,
            created_at,
            ai_prompts ( name, code ),
            ai_providers ( name )
          `, { count: "exact" });

        // If we needed to search by prompt name it requires a more complex text search or view,
        // for simplicity we might skip complex relation search or handle it loosely.

        const from = (page - 1) * pageSize;
        const to = from + pageSize - 1;
        query = query.range(from, to).order("created_at", { ascending: false });

        const { data, count, error } = await query;
        if (!error && data && isMounted) {
          setJobs(data as unknown as AIJob[]);
          setTotalCount(count || 0);
        } else if (isMounted) {
          setJobs([]);
          setTotalCount(0);
        }
      } catch {
        if (isMounted) setJobs([]);
      } finally {
        if (isMounted) setLoading(false);
      }
    };
    loadJobs();

    return () => { isMounted = false; };
  }, [searchQuery, page]);

  const totalPages = Math.ceil(totalCount / pageSize);

  return (
    <RoleGuard allowedRoles={["Admin", "Teacher", "Principal"]}>
      <AppLayout>
        <PageContainer>
          <PageHeader
            title="AI Job History"
            description="Track and audit AI generation requests and token usage."
            breadcrumbs={[
              { label: "Dashboard", href: "/dashboard" },
              { label: "AI Center", href: "/ai" },
              { label: "Jobs" },
            ]}
          />

          <FilterToolbar
            searchPlaceholder="Filter jobs..."
            searchValue={searchQuery}
            onSearchChange={(val) => { setSearchQuery(val); setPage(1); }}
          />

          <JobHistoryTable jobs={jobs} loading={loading} />

          {/* Pagination Controls */}
          {!loading && totalPages > 0 && (
            <Card className="border-0 shadow-sm mt-4">
              <div className="px-6 py-4 flex items-center justify-between bg-white rounded-xl">
                <span className="text-sm text-slate-500">
                  Showing <span className="font-medium text-slate-900">{(page - 1) * pageSize + 1}</span> to <span className="font-medium text-slate-900">{Math.min(page * pageSize, totalCount)}</span> of <span className="font-medium text-slate-900">{totalCount}</span> results
                </span>
                <div className="flex items-center gap-1">
                  <button
                    disabled={page === 1}
                    onClick={() => setPage((p) => p - 1)}
                    className="p-1.5 rounded-md border border-slate-200 bg-white text-slate-500 hover:bg-slate-50 disabled:opacity-50 transition-colors"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <div className="px-3 py-1 text-sm font-medium text-slate-700">
                    Page {page} of {totalPages}
                  </div>
                  <button
                    disabled={page === totalPages}
                    onClick={() => setPage((p) => p + 1)}
                    className="p-1.5 rounded-md border border-slate-200 bg-white text-slate-500 hover:bg-slate-50 disabled:opacity-50 transition-colors"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </Card>
          )}

        </PageContainer>
      </AppLayout>
    </RoleGuard>
  );
}

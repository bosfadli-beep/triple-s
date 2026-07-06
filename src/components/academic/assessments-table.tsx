"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase-client";
import { FilterToolbar } from "@/components/shared/filter-toolbar";
import { EmptyState } from "@/components/shared/empty-state";
import { ActionDropdown } from "@/components/shared/action-dropdown";
import { TableShell } from "@/components/shared/data-table";
import { Pagination } from "@/components/shared/pagination";
import { FileEdit } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { StatusBadge } from "@/components/shared/status-badge";

type Assessment = {
  id: string;
  title: string;
  topic: string | null;
  assessment_date: string | null;
  max_score: number;
  source_type: string | null;
  assessment_types: { name: string } | null;
  teacher_assignments: {
    subjects: { name: string } | null;
    classrooms: { name: string } | null;
  } | null;
  semesters: { name: string } | null;
};

const HEADERS = ["Title", "Subject / Class", "Type", "Date", "Max Score", "Actions"];

export default function AssessmentsTable() {
  const [assessments, setAssessments] = useState<Assessment[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [page, setPage] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const pageSize = 10;

  useEffect(() => {
    let isMounted = true;
    const load = async () => {
      setLoading(true);
      let query = supabase
        .from("assessments")
        .select(`
          id, title, topic, assessment_date, max_score, source_type,
          assessment_types ( name ),
          teacher_assignments (
            subjects ( name ),
            classrooms ( name )
          ),
          semesters ( name )
        `, { count: "exact" })
        .order("assessment_date", { ascending: false });

      if (searchQuery) query = query.ilike("title", `%${searchQuery}%`);

      const from = (page - 1) * pageSize;
      const to = from + pageSize - 1;
      query = query.range(from, to);

      const { data, count, error } = await query;
      if (isMounted) {
        if (!error && data) {
          setAssessments(data as unknown as Assessment[]);
          setTotalCount(count || 0);
        }
        setLoading(false);
      }
    };
    load();
    return () => { isMounted = false; };
  }, [searchQuery, page]);

  const totalPages = Math.ceil(totalCount / pageSize);

  return (
    <div className="space-y-4">
      <FilterToolbar
        searchPlaceholder="Search assessments by title..."
        searchValue={searchQuery}
        onSearchChange={(v) => { setSearchQuery(v); setPage(1); }}
      />
      <TableShell headers={HEADERS}>
        {loading ? (
          Array.from({ length: 5 }).map((_, i) => (
            <tr key={i}>
              {Array.from({ length: 6 }).map((__, j) => (
                <td key={j} className="px-6 py-4"><Skeleton className="h-4 w-24" /></td>
              ))}
            </tr>
          ))
        ) : assessments.length === 0 ? (
          <tr>
            <td colSpan={6} className="px-6 py-12">
              <EmptyState icon={FileEdit} title="No assessments found"
                description={searchQuery ? "No assessments match your search." : "Create your first assessment."} />
            </td>
          </tr>
        ) : (
          assessments.map((a) => (
            <tr key={a.id} className="hover:bg-slate-50/50 transition-colors">
              <td className="px-6 py-4">
                <div className="font-medium text-slate-900">{a.title}</div>
                {a.topic && <div className="text-xs text-slate-400">{a.topic}</div>}
              </td>
              <td className="px-6 py-4 text-slate-600 text-sm">
                <div>{a.teacher_assignments?.subjects?.name ?? "—"}</div>
                <div className="text-xs text-slate-400">{a.teacher_assignments?.classrooms?.name ?? ""}</div>
              </td>
              <td className="px-6 py-4">
                {a.assessment_types?.name ? (
                  <StatusBadge status={a.assessment_types.name} />
                ) : "—"}
              </td>
              <td className="px-6 py-4 text-slate-600 text-sm">{a.assessment_date ?? "—"}</td>
              <td className="px-6 py-4 text-slate-600 text-sm font-mono">{a.max_score}</td>
              <td className="px-6 py-4 text-right">
                <ActionDropdown
                  editHref={`/academic/assessments/${a.id}/edit`}
                  entityName="Assessment"
                />
              </td>
            </tr>
          ))
        )}
      </TableShell>
      {!loading && (
        <Pagination page={page} totalPages={totalPages} totalCount={totalCount} pageSize={pageSize} onPageChange={setPage} />
      )}
    </div>
  );
}

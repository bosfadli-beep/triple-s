"use client";
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase-client";
import { FilterToolbar } from "@/components/shared/filter-toolbar";
import { EmptyState } from "@/components/shared/empty-state";
import { StatusBadge } from "@/components/shared/status-badge";
import { ActionDropdown } from "@/components/shared/action-dropdown";
import { TableShell } from "@/components/shared/data-table";
import { Pagination } from "@/components/shared/pagination";
import { BookOpenCheck } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { toastService } from "@/lib/errors/toast-service";

type ExamPackage = {
  id: string;
  title: string;
  description: string | null;
  duration_minutes: number;
  status: string;
  created_at: string;
  teachers: { full_name: string } | null;
  assessments: { title: string } | null;
};
const HEADERS = ["Title", "Created By", "Duration", "Status", "Actions"];

export default function ExamPackagesTable() {
  const [items, setItems] = useState<ExamPackage[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [page, setPage] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const pageSize = 10;

  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    let isMounted = true;
    const fetch = async () => {
      setLoading(true);
      let q = supabase.from("exam_packages").select(`
        id, title, description, duration_minutes, status, created_at,
        teachers:created_by_teacher_id ( full_name ),
        assessments ( title )
      `, { count: "exact" }).order("created_at", { ascending: false });
      if (searchQuery) q = q.ilike("title", `%${searchQuery}%`);
      q = q.range((page - 1) * pageSize, page * pageSize - 1);
      const { data, count, error } = await q;
      if (isMounted) {
        if (!error && data) { setItems(data as unknown as ExamPackage[]); setTotalCount(count || 0); }
        setLoading(false);
      }
    };
    fetch();
    return () => { isMounted = false; };
  }, [searchQuery, page, refreshKey]);

  const load = () => setRefreshKey(k => k + 1);

  const handleDelete = async (id: string) => {
    const { error } = await supabase.from("exam_packages").delete().eq("id", id);
    if (error) { toastService.error(error.message); } else { toastService.success("Deleted"); load(); }
  };

  return (
    <div className="space-y-4">
      <FilterToolbar searchPlaceholder="Search exam packages..." searchValue={searchQuery} onSearchChange={(v) => { setSearchQuery(v); setPage(1); }} />
      <TableShell headers={HEADERS}>
        {loading ? Array.from({ length: 4 }).map((_, i) => (
          <tr key={i}>{HEADERS.map((__, j) => <td key={j} className="px-6 py-4"><Skeleton className="h-4 w-24" /></td>)}</tr>
        )) : items.length === 0 ? (
          <tr><td colSpan={5} className="px-6 py-12"><EmptyState icon={BookOpenCheck} title="No exam packages" description="Create your first exam package from the question bank." /></td></tr>
        ) : items.map((ep) => (
          <tr key={ep.id} className="hover:bg-slate-50/50 transition-colors">
            <td className="px-6 py-4">
              <div className="font-medium text-slate-900">{ep.title}</div>
              {ep.assessments?.title && <div className="text-xs text-slate-400">{ep.assessments.title}</div>}
            </td>
            <td className="px-6 py-4 text-slate-600 text-sm">{ep.teachers?.full_name ?? "—"}</td>
            <td className="px-6 py-4 text-slate-600 text-sm">{ep.duration_minutes} min</td>
            <td className="px-6 py-4"><StatusBadge status={ep.status} /></td>
            <td className="px-6 py-4 text-right">
              <ActionDropdown
                editHref={`/myexam/exam-packages/${ep.id}/edit`}
                entityName="Exam Package"
                onDelete={() => handleDelete(ep.id)}
              />
            </td>
          </tr>
        ))}
      </TableShell>
      {!loading && <Pagination page={page} totalPages={Math.ceil(totalCount / pageSize)} totalCount={totalCount} pageSize={pageSize} onPageChange={setPage} />}
    </div>
  );
}

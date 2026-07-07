"use client";
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase-client";
import { FilterToolbar } from "@/components/shared/filter-toolbar";
import { EmptyState } from "@/components/shared/empty-state";
import { StatusBadge } from "@/components/shared/status-badge";
import { ActionDropdown } from "@/components/shared/action-dropdown";
import { TableShell } from "@/components/shared/data-table";
import { Pagination } from "@/components/shared/pagination";
import { Clock } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { toastService } from "@/lib/errors/toast-service";

type ExamSession = {
  id: string;
  session_name: string;
  session_type: string;
  start_at: string;
  end_at: string;
  is_active: boolean;
  exam_packages: { title: string } | null;
};
const HEADERS = ["Session Name", "Exam Package", "Type", "Start", "End", "Status", "Actions"];

export default function ExamSessionsTable() {
  const [items, setItems] = useState<ExamSession[]>([]);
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
      let q = supabase.from("exam_sessions").select(`
        id, session_name, session_type, start_at, end_at, is_active,
        exam_packages ( title )
      `, { count: "exact" }).order("start_at", { ascending: false });
      if (searchQuery) q = q.ilike("session_name", `%${searchQuery}%`);
      q = q.range((page - 1) * pageSize, page * pageSize - 1);
      const { data, count, error } = await q;
      if (isMounted) {
        if (!error && data) { setItems(data as unknown as ExamSession[]); setTotalCount(count || 0); }
        setLoading(false);
      }
    };
    fetch();
    return () => { isMounted = false; };
  }, [searchQuery, page, refreshKey]);

  const load = () => setRefreshKey(k => k + 1);

  const handleDelete = async (id: string) => {
    const { error } = await supabase.from("exam_sessions").delete().eq("id", id);
    if (error) { toastService.error(error.message); } else { toastService.success("Session deleted"); load(); }
  };

  const handleToggleActive = async (id: string, current: boolean) => {
    const { error } = await supabase
      .from("exam_sessions")
      .update({ is_active: !current })
      .eq("id", id);
    if (error) { toastService.error(error.message); }
    else { toastService.success(current ? "Session deactivated" : "Session activated"); load(); }
  };

  const fmt = (dt: string) => dt ? new Date(dt).toLocaleString("id-ID", { dateStyle: "short", timeStyle: "short" }) : "—";

  return (
    <div className="space-y-4">
      <FilterToolbar searchPlaceholder="Search sessions..." searchValue={searchQuery} onSearchChange={(v) => { setSearchQuery(v); setPage(1); }} />
      <TableShell headers={HEADERS}>
        {loading ? Array.from({ length: 4 }).map((_, i) => (
          <tr key={i}>{HEADERS.map((__, j) => <td key={j} className="px-6 py-4"><Skeleton className="h-4 w-24" /></td>)}</tr>
        )) : items.length === 0 ? (
          <tr><td colSpan={7} className="px-6 py-12"><EmptyState icon={Clock} title="No exam sessions" description="Schedule your first exam session." /></td></tr>
        ) : items.map((s) => (
          <tr key={s.id} className="hover:bg-slate-50/50 transition-colors">
            <td className="px-6 py-4 font-medium text-slate-900">{s.session_name}</td>
            <td className="px-6 py-4 text-slate-600 text-sm">{s.exam_packages?.title ?? "—"}</td>
            <td className="px-6 py-4 text-slate-600 text-sm">{s.session_type}</td>
            <td className="px-6 py-4 text-slate-600 text-sm">{fmt(s.start_at)}</td>
            <td className="px-6 py-4 text-slate-600 text-sm">{fmt(s.end_at)}</td>
            <td className="px-6 py-4"><StatusBadge status={s.is_active ? "Active" : "Inactive"} /></td>
            <td className="px-6 py-4 text-right">
              <ActionDropdown
                editHref={`/myexam/exam-sessions/${s.id}/edit`}
                entityName="Exam Session"
                onDelete={() => handleDelete(s.id)}
                extraActions={[
                  {
                    label: s.is_active ? "Deactivate" : "Activate",
                    onClick: () => handleToggleActive(s.id, s.is_active),
                  },
                  { label: "Manage Students", href: `/myexam/exam-sessions/${s.id}/students` },
                  { label: "Review Essays", href: `/myexam/exam-sessions/${s.id}/review` },
                ]}
              />
            </td>
          </tr>
        ))}
      </TableShell>
      {!loading && <Pagination page={page} totalPages={Math.ceil(totalCount / pageSize)} totalCount={totalCount} pageSize={pageSize} onPageChange={setPage} />}
    </div>
  );
}

"use client";
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase-client";
import { FilterToolbar } from "@/components/shared/filter-toolbar";
import { EmptyState } from "@/components/shared/empty-state";
import { ActionDropdown } from "@/components/shared/action-dropdown";
import { TableShell } from "@/components/shared/data-table";
import { Pagination } from "@/components/shared/pagination";
import { BookMarked } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { toastService } from "@/lib/errors/toast-service";

type TeacherAssignment = {
  id: string;
  teachers: { full_name: string } | null;
  subjects: { name: string } | null;
  classrooms: { name: string } | null;
  academic_years: { name: string } | null;
  semesters: { name: string } | null;
};
const HEADERS = ["Teacher", "Subject", "Classroom", "Academic Year", "Semester", "Actions"];

export default function TeacherAssignmentsTable() {
  const [items, setItems] = useState<TeacherAssignment[]>([]);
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
      let q = supabase.from("teacher_assignments").select(`
        id,
        teachers ( full_name ),
        subjects ( name ),
        classrooms ( name ),
        academic_years ( name ),
        semesters ( name )
      `, { count: "exact" }).order("created_at", { ascending: false });
      if (searchQuery) {
        // filter client-side for joined fields
      }
      q = q.range((page - 1) * pageSize, page * pageSize - 1);
      const { data, count, error } = await q;
      if (isMounted) {
        if (!error && data) { setItems(data as unknown as TeacherAssignment[]); setTotalCount(count || 0); }
        setLoading(false);
      }
    };
    fetch();
    return () => { isMounted = false; };
  }, [searchQuery, page, refreshKey]);

  const load = () => setRefreshKey(k => k + 1);

  const handleDelete = async (id: string) => {
    const { error } = await supabase.from("teacher_assignments").delete().eq("id", id);
    if (error) { toastService.error(error.message); } else { toastService.success("Assignment removed"); load(); }
  };

  const filtered = searchQuery
    ? items.filter(i => i.teachers?.full_name?.toLowerCase().includes(searchQuery.toLowerCase()) || i.subjects?.name?.toLowerCase().includes(searchQuery.toLowerCase()))
    : items;

  return (
    <div className="space-y-4">
      <FilterToolbar searchPlaceholder="Search by teacher or subject..." searchValue={searchQuery} onSearchChange={(v) => { setSearchQuery(v); setPage(1); }} />
      <TableShell headers={HEADERS}>
        {loading ? Array.from({ length: 4 }).map((_, i) => (
          <tr key={i}>{HEADERS.map((__, j) => <td key={j} className="px-6 py-4"><Skeleton className="h-4 w-24" /></td>)}</tr>
        )) : filtered.length === 0 ? (
          <tr><td colSpan={6} className="px-6 py-12"><EmptyState icon={BookMarked} title="No teaching assignments" description="Assign teachers to subjects and classrooms." /></td></tr>
        ) : filtered.map((ta) => (
          <tr key={ta.id} className="hover:bg-slate-50/50 transition-colors">
            <td className="px-6 py-4">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-sd-secondary/10 flex items-center justify-center text-sd-secondary font-bold text-xs shrink-0">
                  {ta.teachers?.full_name?.charAt(0) ?? "?"}
                </div>
                <span className="font-medium text-slate-900">{ta.teachers?.full_name ?? "—"}</span>
              </div>
            </td>
            <td className="px-6 py-4 text-slate-600 text-sm">{ta.subjects?.name ?? "—"}</td>
            <td className="px-6 py-4 text-slate-600 text-sm">{ta.classrooms?.name ?? "—"}</td>
            <td className="px-6 py-4 text-slate-600 text-sm">{ta.academic_years?.name ?? "—"}</td>
            <td className="px-6 py-4 text-slate-600 text-sm">{ta.semesters?.name ?? "—"}</td>
            <td className="px-6 py-4 text-right">
              <ActionDropdown entityName="Assignment" onDelete={() => handleDelete(ta.id)} />
            </td>
          </tr>
        ))}
      </TableShell>
      {!loading && <Pagination page={page} totalPages={Math.ceil(totalCount / pageSize)} totalCount={totalCount} pageSize={pageSize} onPageChange={setPage} />}
    </div>
  );
}

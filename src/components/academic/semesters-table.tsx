"use client";
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase-client";
import { FilterToolbar } from "@/components/shared/filter-toolbar";
import { EmptyState } from "@/components/shared/empty-state";
import { StatusBadge } from "@/components/shared/status-badge";
import { ActionDropdown } from "@/components/shared/action-dropdown";
import { TableShell } from "@/components/shared/data-table";
import { Pagination } from "@/components/shared/pagination";
import { Calendar } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { toastService } from "@/lib/errors/toast-service";

type Semester = { id: string; name: string; academic_year_id: string; start_date: string | null; end_date: string | null; is_active: boolean; academic_years: { name: string } | null };
const HEADERS = ["Name", "Academic Year", "Start", "End", "Status", "Actions"];

export default function SemestersTable() {
  const [items, setItems] = useState<Semester[]>([]);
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
      let q = supabase.from("semesters").select("*, academic_years(name)", { count: "exact" }).order("created_at", { ascending: false });
      if (searchQuery) q = q.ilike("name", `%${searchQuery}%`);
      q = q.range((page - 1) * pageSize, page * pageSize - 1);
      const { data, count, error } = await q;
      if (isMounted) {
        if (!error && data) { setItems(data as unknown as Semester[]); setTotalCount(count || 0); }
        setLoading(false);
      }
    };
    fetch();
    return () => { isMounted = false; };
  }, [searchQuery, page, refreshKey]);

  const load = () => setRefreshKey(k => k + 1);

  const handleSetActive = async (id: string) => {
    await supabase.from("semesters").update({ is_active: false }).neq("id", id);
    const { error } = await supabase.from("semesters").update({ is_active: true }).eq("id", id);
    if (error) { toastService.error("Failed"); } else { toastService.success("Semester activated"); load(); }
  };

  const handleDelete = async (id: string) => {
    const { error } = await supabase.from("semesters").delete().eq("id", id);
    if (error) { toastService.error(error.message); } else { toastService.success("Deleted"); load(); }
  };

  return (
    <div className="space-y-4">
      <FilterToolbar searchPlaceholder="Search semesters..." searchValue={searchQuery} onSearchChange={(v) => { setSearchQuery(v); setPage(1); }} />
      <TableShell headers={HEADERS}>
        {loading ? Array.from({ length: 4 }).map((_, i) => (
          <tr key={i}>{HEADERS.map((__, j) => <td key={j} className="px-6 py-4"><Skeleton className="h-4 w-24" /></td>)}</tr>
        )) : items.length === 0 ? (
          <tr><td colSpan={6} className="px-6 py-12"><EmptyState icon={Calendar} title="No semesters" description="Add your first semester." /></td></tr>
        ) : items.map((s) => (
          <tr key={s.id} className="hover:bg-slate-50/50 transition-colors">
            <td className="px-6 py-4 font-medium text-slate-900">{s.name}</td>
            <td className="px-6 py-4 text-slate-600 text-sm">{s.academic_years?.name ?? "—"}</td>
            <td className="px-6 py-4 text-slate-600 text-sm">{s.start_date ?? "—"}</td>
            <td className="px-6 py-4 text-slate-600 text-sm">{s.end_date ?? "—"}</td>
            <td className="px-6 py-4"><StatusBadge status={s.is_active ? "Active" : "Inactive"} /></td>
            <td className="px-6 py-4 text-right">
              <ActionDropdown editHref={`/academic/semesters/${s.id}/edit`} entityName="Semester" onDelete={() => handleDelete(s.id)}
                extraActions={!s.is_active ? [{ label: "Set Active", onClick: () => handleSetActive(s.id) }] : []} />
            </td>
          </tr>
        ))}
      </TableShell>
      {!loading && <Pagination page={page} totalPages={Math.ceil(totalCount / pageSize)} totalCount={totalCount} pageSize={pageSize} onPageChange={setPage} />}
    </div>
  );
}

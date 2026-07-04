"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase-client";
import { FilterToolbar } from "@/components/shared/filter-toolbar";
import { EmptyState } from "@/components/shared/empty-state";
import { StatusBadge } from "@/components/shared/status-badge";
import { ActionDropdown } from "@/components/shared/action-dropdown";
import { TableShell } from "@/components/shared/data-table";
import { Pagination } from "@/components/shared/pagination";
import { Users } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

type Teacher = {
  id: string;
  nik: string;
  full_name: string;
  gender: string;
  is_active: boolean;
};

const HEADERS = ["Teacher", "NIK", "Gender", "Status", "Actions"];

export default function TeachersTable() {
  const [teachers, setTeachers] = useState<Teacher[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");

  const [page, setPage] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const pageSize = 10;

  useEffect(() => {
    let isMounted = true;

    const loadTeachers = async () => {
      setLoading(true);

      let query = supabase
        .from("teachers")
        .select("*", { count: "exact" });

      if (searchQuery) {
        query = query.or(`full_name.ilike.%${searchQuery}%,nik.ilike.%${searchQuery}%`);
      }

      const from = (page - 1) * pageSize;
      const to = from + pageSize - 1;
      query = query.range(from, to).order("full_name", { ascending: true });

      const { data, count, error } = await query;

      if (isMounted) {
        if (!error && data) {
          setTeachers(data as Teacher[]);
          setTotalCount(count || 0);
        }
        setLoading(false);
      }
    };

    loadTeachers();

    return () => {
      isMounted = false;
    };
  }, [searchQuery, page]);

  const handleSearchChange = (value: string) => {
    setSearchQuery(value);
    setPage(1);
  };

  const totalPages = Math.ceil(totalCount / pageSize);

  return (
    <div className="space-y-4">
      <FilterToolbar
        searchPlaceholder="Search teachers by name or NIK..."
        searchValue={searchQuery}
        onSearchChange={handleSearchChange}
      />

      <TableShell headers={HEADERS}>
        {loading ? (
          Array.from({ length: 5 }).map((_, i) => (
            <tr key={i}>
              <td className="px-6 py-4"><div className="flex items-center gap-3"><Skeleton className="w-8 h-8 rounded-full" /><Skeleton className="h-4 w-32" /></div></td>
              <td className="px-6 py-4"><Skeleton className="h-4 w-24" /></td>
              <td className="px-6 py-4"><Skeleton className="h-4 w-16" /></td>
              <td className="px-6 py-4"><Skeleton className="h-6 w-20 rounded-full" /></td>
              <td className="px-6 py-4"><Skeleton className="h-8 w-8 ml-auto rounded-md" /></td>
            </tr>
          ))
        ) : teachers.length === 0 ? (
          <tr>
            <td colSpan={5} className="px-6 py-12">
              <EmptyState
                icon={Users}
                title="No teachers found"
                description={searchQuery ? "No teachers match your search query." : "Get started by adding your first teacher."}
              />
            </td>
          </tr>
        ) : (
          teachers.map((teacher) => (
            <tr key={teacher.id} className="hover:bg-slate-50/50 transition-colors group">
              <td className="px-6 py-4">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-sd-secondary/10 flex items-center justify-center text-sd-secondary font-bold text-xs shrink-0">
                    {teacher.full_name.charAt(0)}
                  </div>
                  <span className="font-medium text-slate-900">{teacher.full_name}</span>
                </div>
              </td>
              <td className="px-6 py-4 font-mono text-slate-600">{teacher.nik}</td>
              <td className="px-6 py-4 text-slate-600">{teacher.gender === 'L' ? 'Male (L)' : teacher.gender === 'P' ? 'Female (P)' : teacher.gender}</td>
              <td className="px-6 py-4">
                <StatusBadge status={teacher.is_active ? "Active" : "Inactive"} />
              </td>
              <td className="px-6 py-4 text-right">
                <ActionDropdown
                  viewHref={`/academic/teachers/${teacher.id}`}
                  editHref={`/academic/teachers/${teacher.id}/edit`}
                  entityName="Teacher"
                />
              </td>
            </tr>
          ))
        )}
      </TableShell>

      {!loading && (
        <Pagination
          page={page}
          totalPages={totalPages}
          totalCount={totalCount}
          pageSize={pageSize}
          onPageChange={setPage}
        />
      )}
    </div>
  );
}

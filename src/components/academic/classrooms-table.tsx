"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase-client";
import { FilterToolbar } from "@/components/shared/filter-toolbar";
import { EmptyState } from "@/components/shared/empty-state";
import { StatusBadge } from "@/components/shared/status-badge";
import { ActionDropdown } from "@/components/shared/action-dropdown";
import { TableShell } from "@/components/shared/data-table";
import { Pagination } from "@/components/shared/pagination";
import { GraduationCap } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

type Classroom = {
  id: string;
  name: string;
  capacity: number;
  is_active: boolean;
  academic_years: { name: string } | null;
  levels: { name: string } | null;
  teachers: { full_name: string } | null;
};

const HEADERS = ["Name", "Level", "Homeroom Teacher", "Academic Year", "Capacity", "Status", "Actions"];

export default function ClassroomsTable() {
  const [classrooms, setClassrooms] = useState<Classroom[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");

  const [page, setPage] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const pageSize = 10;

  useEffect(() => {
    let isMounted = true;

    const loadClassrooms = async () => {
      setLoading(true);

      let query = supabase
        .from("classrooms")
        .select(`
          id,
          name,
          capacity,
          is_active,
          academic_years ( name ),
          levels ( name ),
          teachers:homeroom_teacher_id ( full_name )
        `, { count: "exact" });

      if (searchQuery) {
        query = query.ilike("name", `%${searchQuery}%`);
      }

      const from = (page - 1) * pageSize;
      const to = from + pageSize - 1;
      query = query.range(from, to).order("name", { ascending: true });

      const { data, count, error } = await query;

      if (isMounted) {
        if (!error && data) {
          setClassrooms(data as unknown as Classroom[]);
          setTotalCount(count || 0);
        }
        setLoading(false);
      }
    };

    loadClassrooms();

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
        searchPlaceholder="Search classrooms by name..."
        searchValue={searchQuery}
        onSearchChange={handleSearchChange}
      />

      <TableShell headers={HEADERS}>
        {loading ? (
          Array.from({ length: 5 }).map((_, i) => (
            <tr key={i}>
              <td className="px-6 py-4"><Skeleton className="h-4 w-32" /></td>
              <td className="px-6 py-4"><Skeleton className="h-4 w-20" /></td>
              <td className="px-6 py-4"><Skeleton className="h-4 w-32" /></td>
              <td className="px-6 py-4"><Skeleton className="h-4 w-24" /></td>
              <td className="px-6 py-4"><Skeleton className="h-4 w-12" /></td>
              <td className="px-6 py-4"><Skeleton className="h-6 w-20 rounded-full" /></td>
              <td className="px-6 py-4"><Skeleton className="h-8 w-8 ml-auto rounded-md" /></td>
            </tr>
          ))
        ) : classrooms.length === 0 ? (
          <tr>
            <td colSpan={7} className="px-6 py-12">
              <EmptyState
                icon={GraduationCap}
                title="No classrooms found"
                description={searchQuery ? "No classrooms match your search." : "Get started by adding your first classroom."}
              />
            </td>
          </tr>
        ) : (
          classrooms.map((classroom) => (
            <tr key={classroom.id} className="hover:bg-slate-50/50 transition-colors group">
              <td className="px-6 py-4 font-medium text-slate-900">{classroom.name}</td>
              <td className="px-6 py-4 text-slate-700">{classroom.levels?.name || "-"}</td>
              <td className="px-6 py-4 text-slate-700">{classroom.teachers?.full_name || "Unassigned"}</td>
              <td className="px-6 py-4 text-slate-700">{classroom.academic_years?.name || "-"}</td>
              <td className="px-6 py-4 text-slate-700">{classroom.capacity}</td>
              <td className="px-6 py-4">
                <StatusBadge status={classroom.is_active ? "Active" : "Inactive"} />
              </td>
              <td className="px-6 py-4 text-right">
                <ActionDropdown
                  viewHref={`/academic/classrooms/${classroom.id}`}
                  editHref={`/academic/classrooms/${classroom.id}/edit`}
                  entityName="Classroom"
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

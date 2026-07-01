"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase-client";
import { FilterToolbar } from "@/components/shared/filter-toolbar";
import { EmptyState } from "@/components/shared/empty-state";
import { StatusBadge } from "@/components/shared/status-badge";
import { ActionDropdown } from "@/components/shared/action-dropdown";
import { GraduationCap, ChevronLeft, ChevronRight } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

type Classroom = {
  id: string;
  name: string;
  capacity: number;
  status: string;
  academic_years: { name: string } | null;
  levels: { name: string } | null;
  teachers: { full_name: string } | null;
};

export default function ClassroomsTable() {
  const [classrooms, setClassrooms] = useState<Classroom[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");

  // Pagination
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
          status,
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
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          setClassrooms(data as any);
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

      <Card className="border-0 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="text-xs text-slate-500 uppercase bg-slate-50 border-b border-slate-100 font-semibold sticky top-0">
              <tr>
                <th className="px-6 py-4">Name</th>
                <th className="px-6 py-4">Level</th>
                <th className="px-6 py-4">Homeroom Teacher</th>
                <th className="px-6 py-4">Academic Year</th>
                <th className="px-6 py-4">Capacity</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 bg-white">
              {loading ? (
                Array.from({length: 5}).map((_, i) => (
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
                      <StatusBadge status={classroom.status} />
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
            </tbody>
          </table>
        </div>

        {/* Pagination Controls */}
        {!loading && totalPages > 0 && (
          <div className="px-6 py-4 border-t border-slate-100 flex items-center justify-between bg-slate-50/50">
            <span className="text-sm text-slate-500">
              Showing <span className="font-medium text-slate-900">{(page - 1) * pageSize + 1}</span> to <span className="font-medium text-slate-900">{Math.min(page * pageSize, totalCount)}</span> of <span className="font-medium text-slate-900">{totalCount}</span> results
            </span>
            <div className="flex items-center gap-1">
              <button
                disabled={page === 1}
                onClick={() => setPage((p) => p - 1)}
                className="p-1.5 rounded-md border border-slate-200 bg-white text-slate-500 hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <div className="px-3 py-1 text-sm font-medium text-slate-700">
                Page {page} of {totalPages}
              </div>
              <button
                disabled={page === totalPages}
                onClick={() => setPage((p) => p + 1)}
                className="p-1.5 rounded-md border border-slate-200 bg-white text-slate-500 hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </Card>
    </div>
  );
}
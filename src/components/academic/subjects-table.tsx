"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase-client";
import { FilterToolbar } from "@/components/shared/filter-toolbar";
import { EmptyState } from "@/components/shared/empty-state";
import { StatusBadge } from "@/components/shared/status-badge";
import { ActionDropdown } from "@/components/shared/action-dropdown";
import { TableShell } from "@/components/shared/data-table";
import { Pagination } from "@/components/shared/pagination";
import { BookOpen } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

type Subject = {
  id: string;
  name: string;
  code: string;
  is_active: boolean;
};

const HEADERS = ["Code", "Name", "Status", "Actions"];

export default function SubjectsTable() {
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");

  const [page, setPage] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const pageSize = 10;

  useEffect(() => {
    let isMounted = true;

    const loadSubjects = async () => {
      setLoading(true);

      let query = supabase
        .from("subjects")
        .select("*", { count: "exact" });

      if (searchQuery) {
        query = query.or(`name.ilike.%${searchQuery}%,code.ilike.%${searchQuery}%`);
      }

      const from = (page - 1) * pageSize;
      const to = from + pageSize - 1;
      query = query.range(from, to).order("name", { ascending: true });

      const { data, count, error } = await query;

      if (isMounted) {
        if (!error && data) {
          setSubjects(data as Subject[]);
          setTotalCount(count || 0);
        }
        setLoading(false);
      }
    };

    loadSubjects();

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
        searchPlaceholder="Search subjects by name or code..."
        searchValue={searchQuery}
        onSearchChange={handleSearchChange}
      />

      <TableShell headers={HEADERS}>
        {loading ? (
          Array.from({ length: 5 }).map((_, i) => (
            <tr key={i}>
              <td className="px-6 py-4"><Skeleton className="h-4 w-16" /></td>
              <td className="px-6 py-4"><Skeleton className="h-4 w-32" /></td>
              <td className="px-6 py-4"><Skeleton className="h-6 w-20 rounded-full" /></td>
              <td className="px-6 py-4"><Skeleton className="h-8 w-8 ml-auto rounded-md" /></td>
            </tr>
          ))
        ) : subjects.length === 0 ? (
          <tr>
            <td colSpan={4} className="px-6 py-12">
              <EmptyState
                icon={BookOpen}
                title="No subjects found"
                description={searchQuery ? "No academic subjects match your search query." : "Get started by adding your first academic subject."}
              />
            </td>
          </tr>
        ) : (
          subjects.map((subject) => (
            <tr key={subject.id} className="hover:bg-slate-50/50 transition-colors group">
              <td className="px-6 py-4 font-mono font-medium text-slate-900">{subject.code}</td>
              <td className="px-6 py-4 text-slate-700 font-medium">{subject.name}</td>
              <td className="px-6 py-4">
                <StatusBadge status={subject.is_active ? "Active" : "Inactive"} />
              </td>
              <td className="px-6 py-4 text-right">
                <ActionDropdown
                  editHref={`/academic/subjects/${subject.id}/edit`}
                  entityName="Subject"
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

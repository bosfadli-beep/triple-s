"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase-client";
import { FilterToolbar } from "@/components/shared/filter-toolbar";
import { EmptyState } from "@/components/shared/empty-state";
import { StatusBadge } from "@/components/shared/status-badge";
import { ActionDropdown } from "@/components/shared/action-dropdown";
import { TableShell } from "@/components/shared/data-table";
import { Pagination } from "@/components/shared/pagination";
import { Layers } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

type Level = {
  id: string;
  name: string;
  code: string;
  order_idx: number;
  status: string;
};

const HEADERS = ["Order", "Code", "Name", "Status", "Actions"];

export default function LevelsTable() {
  const [levels, setLevels] = useState<Level[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");

  const [page, setPage] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const pageSize = 10;

  useEffect(() => {
    let isMounted = true;

    const loadLevels = async () => {
      setLoading(true);

      let query = supabase
        .from("levels")
        .select("*", { count: "exact" });

      if (searchQuery) {
        query = query.or(`name.ilike.%${searchQuery}%,code.ilike.%${searchQuery}%`);
      }

      const from = (page - 1) * pageSize;
      const to = from + pageSize - 1;
      query = query.range(from, to).order("order_idx", { ascending: true });

      const { data, count, error } = await query;

      if (isMounted) {
        if (!error && data) {
          setLevels(data as Level[]);
          setTotalCount(count || 0);
        }
        setLoading(false);
      }
    };

    loadLevels();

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
        searchPlaceholder="Search levels by name or code..."
        searchValue={searchQuery}
        onSearchChange={handleSearchChange}
      />

      <TableShell headers={HEADERS}>
        {loading ? (
          Array.from({ length: 5 }).map((_, i) => (
            <tr key={i}>
              <td className="px-6 py-4"><Skeleton className="h-4 w-8" /></td>
              <td className="px-6 py-4"><Skeleton className="h-4 w-16" /></td>
              <td className="px-6 py-4"><Skeleton className="h-4 w-32" /></td>
              <td className="px-6 py-4"><Skeleton className="h-6 w-20 rounded-full" /></td>
              <td className="px-6 py-4"><Skeleton className="h-8 w-8 ml-auto rounded-md" /></td>
            </tr>
          ))
        ) : levels.length === 0 ? (
          <tr>
            <td colSpan={5} className="px-6 py-12">
              <EmptyState
                icon={Layers}
                title="No levels found"
                description={searchQuery ? "No academic levels match your search query. Try adjusting your filters." : "Get started by adding your first academic level."}
              />
            </td>
          </tr>
        ) : (
          levels.map((level) => (
            <tr key={level.id} className="hover:bg-slate-50/50 transition-colors group">
              <td className="px-6 py-4 font-mono text-slate-500">{level.order_idx}</td>
              <td className="px-6 py-4 font-medium text-slate-900">{level.code}</td>
              <td className="px-6 py-4 text-slate-700">{level.name}</td>
              <td className="px-6 py-4">
                <StatusBadge status={level.status} />
              </td>
              <td className="px-6 py-4 text-right">
                <ActionDropdown
                  editHref={`/academic/levels/${level.id}/edit`}
                  entityName="Level"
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

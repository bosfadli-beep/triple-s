"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase-client";
import { FilterToolbar } from "@/components/shared/filter-toolbar";
import { EmptyState } from "@/components/shared/empty-state";
import { StatusBadge } from "@/components/shared/status-badge";
import { ActionDropdown } from "@/components/shared/action-dropdown";
import { TableShell } from "@/components/shared/data-table";
import { Pagination } from "@/components/shared/pagination";
import { Circle as HelpCircle } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

type QuestionBank = {
  id: string;
  title: string;
  subject_id: string | null;
  level_id: string | null;
  status: string;
  subjects?: { name: string } | null;
  levels?: { name: string } | null;
};

const HEADERS = ["Title", "Subject", "Level", "Status", "Actions"];

export default function QuestionBanksTable() {
  const [banks, setBanks] = useState<QuestionBank[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");

  const [page, setPage] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const pageSize = 10;

  useEffect(() => {
    let isMounted = true;

    const loadBanks = async () => {
      setLoading(true);

      let query = supabase
        .from("question_banks")
        .select(`
          *,
          subjects(name),
          levels(name)
        `, { count: "exact" });

      if (searchQuery) {
        query = query.ilike("title", `%${searchQuery}%`);
      }

      const from = (page - 1) * pageSize;
      const to = from + pageSize - 1;
      query = query.range(from, to).order("title", { ascending: true });

      const { data, count, error } = await query;

      if (isMounted) {
        if (!error && data) {
          setBanks(data as unknown as QuestionBank[]);
          setTotalCount(count || 0);
        } else {
          setBanks([]);
          setTotalCount(0);
        }
        setLoading(false);
      }
    };

    loadBanks();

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
        searchPlaceholder="Search question banks..."
        searchValue={searchQuery}
        onSearchChange={handleSearchChange}
      />

      <TableShell headers={HEADERS}>
        {loading ? (
          Array.from({length: 5}).map((_, i) => (
            <tr key={i}>
              <td className="px-6 py-4"><Skeleton className="h-4 w-48" /></td>
              <td className="px-6 py-4"><Skeleton className="h-4 w-24" /></td>
              <td className="px-6 py-4"><Skeleton className="h-4 w-24" /></td>
              <td className="px-6 py-4"><Skeleton className="h-6 w-20 rounded-full" /></td>
              <td className="px-6 py-4"><Skeleton className="h-8 w-8 ml-auto rounded-md" /></td>
            </tr>
          ))
        ) : banks.length === 0 ? (
          <tr>
            <td colSpan={5} className="px-6 py-12">
              <EmptyState
                icon={HelpCircle}
                title="No Question Banks found"
                description={searchQuery ? "No question banks match your search." : "Create your first question bank to start managing exam questions."}
              />
            </td>
          </tr>
        ) : (
          banks.map((item) => (
            <tr key={item.id} className="hover:bg-slate-50/50 transition-colors group">
              <td className="px-6 py-4 font-medium text-slate-900">{item.title}</td>
              <td className="px-6 py-4 text-slate-600">{item.subjects?.name || "-"}</td>
              <td className="px-6 py-4 text-slate-600">{item.levels?.name || "-"}</td>
              <td className="px-6 py-4">
                <StatusBadge status={item.status} />
              </td>
              <td className="px-6 py-4 text-right">
                <ActionDropdown
                  editHref={`/myexam/question-bank/${item.id}/edit`}
                  entityName="Question Bank"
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

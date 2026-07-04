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
  grade_level: number | null;
  question_type: string | null;
  status: string;
  subjects?: { name: string } | null;
  level_name?: string;
};

const HEADERS = ["Title", "Subject", "Level", "Type", "Status", "Actions"];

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

      const levelsRes = await supabase.from("levels").select("name, sort_order");
      const levelsMap = new Map();
      if (levelsRes.data) {
        levelsRes.data.forEach(l => levelsMap.set(l.sort_order, l.name));
      }

      let query = supabase
        .from("question_banks")
        .select(`
          id, title, subject_id, grade_level, question_type, status,
          subjects(name)
        `, { count: "exact" })
        .neq("is_deleted", true);

      if (searchQuery) {
        query = query.ilike("title", `%${searchQuery}%`);
      }

      const from = (page - 1) * pageSize;
      const to = from + pageSize - 1;
      query = query.range(from, to).order("title", { ascending: true });

      const { data, count, error } = await query;

      if (isMounted) {
        if (!error && data) {
          const mappedData = data.map((item: Record<string, unknown>) => ({
            ...item,
            level_name: item.grade_level != null ? levelsMap.get(item.grade_level) : undefined
          }));
          setBanks(mappedData as QuestionBank[]);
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
              <td className="px-6 py-4"><Skeleton className="h-4 w-24" /></td>
              <td className="px-6 py-4"><Skeleton className="h-6 w-20 rounded-full" /></td>
              <td className="px-6 py-4"><Skeleton className="h-8 w-8 ml-auto rounded-md" /></td>
            </tr>
          ))
        ) : banks.length === 0 ? (
          <tr>
            <td colSpan={6} className="px-6 py-12">
              <EmptyState
                icon={HelpCircle}
                title="No Questions found"
                description={searchQuery ? "No questions match your search." : "Create your first question to start managing exam questions."}
              />
            </td>
          </tr>
        ) : (
          banks.map((item) => (
            <tr key={item.id} className="hover:bg-slate-50/50 transition-colors group">
              <td className="px-6 py-4 font-medium text-slate-900">{item.title}</td>
              <td className="px-6 py-4 text-slate-600">{item.subjects?.name || "-"}</td>
              <td className="px-6 py-4 text-slate-600">{item.level_name || "-"}</td>
              <td className="px-6 py-4 text-slate-600">{item.question_type || "-"}</td>
              <td className="px-6 py-4">
                <StatusBadge status={item.status} />
              </td>
              <td className="px-6 py-4 text-right">
                <ActionDropdown
                  editHref={`/myexam/question-bank/${item.id}/edit`}
                  entityName="Question"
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

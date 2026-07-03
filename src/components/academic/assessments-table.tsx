"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase-client";
import { FilterToolbar } from "@/components/shared/filter-toolbar";
import { EmptyState } from "@/components/shared/empty-state";
import { ActionDropdown } from "@/components/shared/action-dropdown";
import { TableShell } from "@/components/shared/data-table";
import { Pagination } from "@/components/shared/pagination";
import { FileEdit } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

type Assessment = {
  id: string;
  title: string;
  type: string;
  weight: number;
  max_score: number;
  passing_grade: number;
  date: string;
  subjects?: { name: string } | null;
  classrooms?: { name: string } | null;
};

const HEADERS = ["Title", "Type", "Subject & Class", "Date", "Weight", "Actions"];

export default function AssessmentsTable() {
  const [assessments, setAssessments] = useState<Assessment[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [page, setPage] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const pageSize = 10;

  useEffect(() => {
    let isMounted = true;

    const loadAssessments = async () => {
      setLoading(true);

      let query = supabase
        .from("assessments")
        .select(`
          id,
          title,
          type,
          weight,
          max_score,
          passing_grade,
          date,
          subjects ( name ),
          classrooms ( name )
        `, { count: "exact" });

      if (searchQuery) {
        query = query.ilike("title", `%${searchQuery}%`);
      }

      const from = (page - 1) * pageSize;
      const to = from + pageSize - 1;
      query = query.range(from, to).order("date", { ascending: false });

      const { data, count, error } = await query;

      if (isMounted) {
        if (!error && data) {
          setAssessments(data as unknown as Assessment[]);
          setTotalCount(count || 0);
        } else {
          setAssessments([]);
          setTotalCount(0);
        }
        setLoading(false);
      }
    };

    loadAssessments();

    return () => {
      isMounted = false;
    };
  }, [searchQuery, page]);

  const handleSearchChange = (value: string) => {
    setSearchQuery(value);
    setPage(1);
  };

  const totalPages = Math.ceil(totalCount / pageSize);

  const getTypeColor = (type: string) => {
    switch(type) {
      case 'Assignment': return 'bg-blue-100 text-blue-700';
      case 'Quiz': return 'bg-purple-100 text-purple-700';
      case 'Daily Test': return 'bg-amber-100 text-amber-700';
      case 'Mid Semester': return 'bg-orange-100 text-orange-700';
      case 'Final Semester': return 'bg-red-100 text-red-700';
      case 'Practice': return 'bg-emerald-100 text-emerald-700';
      default: return 'bg-slate-100 text-slate-700';
    }
  };

  return (
    <div className="space-y-4">
      <FilterToolbar
        searchPlaceholder="Search assessments by title..."
        searchValue={searchQuery}
        onSearchChange={handleSearchChange}
      />

      <TableShell headers={HEADERS}>
        {loading ? (
          Array.from({length: 5}).map((_, i) => (
            <tr key={i}>
              <td className="px-6 py-4"><Skeleton className="h-4 w-32" /></td>
              <td className="px-6 py-4"><Skeleton className="h-6 w-20 rounded-full" /></td>
              <td className="px-6 py-4"><Skeleton className="h-4 w-24" /></td>
              <td className="px-6 py-4"><Skeleton className="h-4 w-20" /></td>
              <td className="px-6 py-4"><Skeleton className="h-4 w-12" /></td>
              <td className="px-6 py-4"><Skeleton className="h-8 w-8 ml-auto rounded-md" /></td>
            </tr>
          ))
        ) : assessments.length === 0 ? (
          <tr>
            <td colSpan={6} className="px-6 py-12">
              <EmptyState
                icon={FileEdit}
                title="No assessments found"
                description={searchQuery ? "No assessments match your search." : "Get started by adding your first assessment."}
              />
            </td>
          </tr>
        ) : (
          assessments.map((assessment) => (
            <tr key={assessment.id} className="hover:bg-slate-50/50 transition-colors group">
              <td className="px-6 py-4 font-medium text-slate-900">{assessment.title}</td>
              <td className="px-6 py-4">
                <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${getTypeColor(assessment.type)}`}>
                  {assessment.type}
                </span>
              </td>
              <td className="px-6 py-4">
                <div className="flex flex-col">
                   <span className="text-slate-900 font-medium">{assessment.subjects?.name || "No Subject"}</span>
                   <span className="text-xs text-slate-500">{assessment.classrooms?.name || "No Class"}</span>
                </div>
              </td>
              <td className="px-6 py-4 text-slate-700">{assessment.date}</td>
              <td className="px-6 py-4 text-slate-700">{assessment.weight}%</td>
              <td className="px-6 py-4 text-right">
                <ActionDropdown
                  editHref={`/academic/assessments/${assessment.id}/edit`}
                  entityName="Assessment"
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

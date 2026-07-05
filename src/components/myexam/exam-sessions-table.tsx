"use client";

import { useState, useEffect } from "react";
import { FilterToolbar } from "@/components/shared/filter-toolbar";
import { EmptyState } from "@/components/shared/empty-state";
import { StatusBadge } from "@/components/shared/status-badge";
import { ActionDropdown } from "@/components/shared/action-dropdown";
import { TableShell } from "@/components/shared/data-table";
import { Pagination } from "@/components/shared/pagination";
import { Circle as HelpCircle } from "lucide-react";
import { format } from "date-fns";
import { MyExamService } from "@/lib/services/myexam-service";
import { Skeleton } from "@/components/ui/skeleton";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Session = any;
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Package = any;

const HEADERS = ["Session Name", "Exam Package", "Type", "Schedule", "Status", "Actions"];

export default function ExamSessionsTable() {
  const [sessions, setSessions] = useState<Session[]>([]);
  const [packages, setPackages] = useState<Package[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [page, setPage] = useState(1);
  const pageSize = 10;

  useEffect(() => {
    let isMounted = true;
    const loadData = async () => {
      setLoading(true);
      try {
        const [fetchedSessions, fetchedPackages] = await Promise.all([
          MyExamService.getSessions(),
          MyExamService.getPackages()
        ]);
        if (isMounted) {
          setSessions(fetchedSessions);
          setPackages(fetchedPackages);
        }
      } catch (error) {
        console.error(error);
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };
    loadData();
    return () => { isMounted = false; };
  }, []);

  const filteredSessions = sessions.filter(s =>
    s.session_name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const totalCount = filteredSessions.length;
  const totalPages = Math.ceil(totalCount / pageSize);

  const currentSessions = filteredSessions.slice((page - 1) * pageSize, page * pageSize);

  const getPackageTitle = (pkgId: string) => {
    return packages.find(p => p.id === pkgId)?.title || "Unknown Package";
  };

  const handleSearchChange = (value: string) => {
    setSearchQuery(value);
    setPage(1);
  };

  const handleToggleStatus = async (id: string, currentStatus: boolean) => {
    await MyExamService.toggleSessionStatus(id, currentStatus);
    // Optimistic update
    setSessions(prev => prev.map(s =>
      s.id === id ? { ...s, is_active: !currentStatus } : s
    ));
  };

  return (
    <div className="space-y-4">
      <FilterToolbar
        searchPlaceholder="Search sessions..."
        searchValue={searchQuery}
        onSearchChange={handleSearchChange}
      />

      <TableShell headers={HEADERS}>
        {loading ? (
           Array.from({length: 5}).map((_, i) => (
            <tr key={i}>
              <td className="px-6 py-4"><Skeleton className="h-4 w-48" /></td>
              <td className="px-6 py-4"><Skeleton className="h-4 w-32" /></td>
              <td className="px-6 py-4"><Skeleton className="h-4 w-24" /></td>
              <td className="px-6 py-4"><Skeleton className="h-8 w-32" /></td>
              <td className="px-6 py-4"><Skeleton className="h-6 w-20 rounded-full" /></td>
              <td className="px-6 py-4"><Skeleton className="h-8 w-8 ml-auto rounded-md" /></td>
            </tr>
          ))
        ) : currentSessions.length === 0 ? (
          <tr>
            <td colSpan={6} className="px-6 py-12">
              <EmptyState
                icon={HelpCircle}
                title="No Exam Sessions found"
                description={searchQuery ? "No sessions match your search." : "Create your first exam session."}
              />
            </td>
          </tr>
        ) : (
          currentSessions.map((item) => (
            <tr key={item.id} className="hover:bg-slate-50/50 transition-colors group">
              <td className="px-6 py-4 font-medium text-slate-900">{item.session_name}</td>
              <td className="px-6 py-4 text-slate-600">{getPackageTitle(item.exam_package_id)}</td>
              <td className="px-6 py-4 text-slate-600">{item.session_type}</td>
              <td className="px-6 py-4 text-slate-600">
                <div className="text-sm">
                  {format(new Date(item.start_at), "MMM d, yyyy HH:mm")}
                </div>
                <div className="text-xs text-slate-400">
                  to {format(new Date(item.end_at), "HH:mm")}
                </div>
              </td>
              <td className="px-6 py-4">
                <StatusBadge status={item.is_active ? "Active" : "Inactive"} />
              </td>
              <td className="px-6 py-4 text-right">
                <ActionDropdown
                  editHref={`/myexam/sessions/${item.id}/edit`}
                  entityName="Exam Session"
                  customActions={[
                    {
                      label: item.is_active ? "Close Session" : "Open Session",
                      onClick: () => handleToggleStatus(item.id, item.is_active)
                    },
                    {
                      label: "Assign Students",
                      href: `/myexam/sessions/${item.id}/students`
                    }
                  ]}
                />
              </td>
            </tr>
          ))
        )}
      </TableShell>

      {!loading && totalCount > 0 && (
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

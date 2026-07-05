"use client";

import { useState } from "react";
import { FilterToolbar } from "@/components/shared/filter-toolbar";
import { EmptyState } from "@/components/shared/empty-state";
import { StatusBadge } from "@/components/shared/status-badge";
import { ActionDropdown } from "@/components/shared/action-dropdown";
import { TableShell } from "@/components/shared/data-table";
import { Pagination } from "@/components/shared/pagination";
import { Circle as HelpCircle } from "lucide-react";
import { format } from "date-fns";

// Static mock data since database connections are failing
const MOCK_PACKAGES = [
  { id: "pkg-1", title: "Midterm Math Exam" },
  { id: "pkg-2", title: "Final English Exam" }
];

const MOCK_SESSIONS = [
  {
    id: "sess-1",
    exam_package_id: "pkg-1",
    session_name: "Morning Session - Room A",
    session_type: "Midterm",
    start_at: new Date(Date.now() + 86400000).toISOString(), // Tomorrow
    end_at: new Date(Date.now() + 93600000).toISOString(),   // Tomorrow + 2 hours
    is_active: true,
  },
  {
    id: "sess-2",
    exam_package_id: "pkg-2",
    session_name: "Afternoon Session - Room B",
    session_type: "Final",
    start_at: new Date(Date.now() - 86400000).toISOString(), // Yesterday
    end_at: new Date(Date.now() - 79200000).toISOString(),   // Yesterday + 2 hours
    is_active: false,
  }
];

const HEADERS = ["Session Name", "Exam Package", "Type", "Schedule", "Status", "Actions"];

export default function ExamSessionsTable() {
  const [sessions, setSessions] = useState(MOCK_SESSIONS);
  const [searchQuery, setSearchQuery] = useState("");
  const [page, setPage] = useState(1);
  const pageSize = 10;

  const filteredSessions = sessions.filter(s =>
    s.session_name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const totalCount = filteredSessions.length;
  const totalPages = Math.ceil(totalCount / pageSize);

  const currentSessions = filteredSessions.slice((page - 1) * pageSize, page * pageSize);

  const getPackageTitle = (pkgId: string) => {
    return MOCK_PACKAGES.find(p => p.id === pkgId)?.title || "Unknown Package";
  };

  const handleSearchChange = (value: string) => {
    setSearchQuery(value);
    setPage(1);
  };

  const handleToggleStatus = (id: string, currentStatus: boolean) => {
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
        {currentSessions.length === 0 ? (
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

      {totalCount > 0 && (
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

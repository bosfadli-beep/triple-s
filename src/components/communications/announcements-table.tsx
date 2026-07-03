"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase-client";
import { FilterToolbar } from "@/components/shared/filter-toolbar";
import { EmptyState } from "@/components/shared/empty-state";
import { ActionDropdown } from "@/components/shared/action-dropdown";
import { TableShell } from "@/components/shared/data-table";
import { Pagination } from "@/components/shared/pagination";
import { Bell } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

type Announcement = {
  id: string;
  title: string;
  audience: string;
  status: string;
  created_at: string;
};

const HEADERS = ["Title", "Audience", "Date", "Status", "Actions"];

export default function AnnouncementsTable() {
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");

  const [page, setPage] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const pageSize = 10;

  useEffect(() => {
    let isMounted = true;

    const loadAnnouncements = async () => {
      setLoading(true);

      let query = supabase
        .from("announcements")
        .select("*", { count: "exact" });

      if (searchQuery) {
        query = query.ilike("title", `%${searchQuery}%`);
      }

      const from = (page - 1) * pageSize;
      const to = from + pageSize - 1;
      query = query.range(from, to).order("created_at", { ascending: false });

      const { data, count, error } = await query;

      if (isMounted) {
        if (!error && data) {
          setAnnouncements(data as Announcement[]);
          setTotalCount(count || 0);
        } else {
          setAnnouncements([]);
          setTotalCount(0);
        }
        setLoading(false);
      }
    };

    loadAnnouncements();

    return () => {
      isMounted = false;
    };
  }, [searchQuery, page]);

  const handleSearchChange = (value: string) => {
    setSearchQuery(value);
    setPage(1);
  };

  const totalPages = Math.ceil(totalCount / pageSize);

  const getStatusColor = (status: string) => {
    switch(status) {
      case 'Published': return 'bg-emerald-100 text-emerald-700';
      case 'Draft': return 'bg-slate-100 text-slate-700';
      case 'Archived': return 'bg-amber-100 text-amber-700';
      default: return 'bg-slate-100 text-slate-700';
    }
  };

  return (
    <div className="space-y-4">
      <FilterToolbar
        searchPlaceholder="Search announcements..."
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
        ) : announcements.length === 0 ? (
          <tr>
            <td colSpan={5} className="px-6 py-12">
              <EmptyState
                icon={Bell}
                title="No announcements found"
                description={searchQuery ? "No announcements match your search." : "Get started by creating your first announcement."}
              />
            </td>
          </tr>
        ) : (
          announcements.map((item) => (
            <tr key={item.id} className="hover:bg-slate-50/50 transition-colors group">
              <td className="px-6 py-4 font-medium text-slate-900">{item.title}</td>
              <td className="px-6 py-4 text-slate-600">{item.audience}</td>
              <td className="px-6 py-4 text-slate-600">{new Date(item.created_at).toLocaleDateString()}</td>
              <td className="px-6 py-4">
                <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-bold tracking-wider ${getStatusColor(item.status)}`}>
                  {item.status}
                </span>
              </td>
              <td className="px-6 py-4 text-right">
                <ActionDropdown
                  editHref={`/communications/announcements/${item.id}/edit`}
                  entityName="Announcement"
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

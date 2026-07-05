"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { FilterToolbar } from "@/components/shared/filter-toolbar";
import { EmptyState } from "@/components/shared/empty-state";
import { StatusBadge } from "@/components/shared/status-badge";
import { ActionDropdown } from "@/components/shared/action-dropdown";
import { TableShell } from "@/components/shared/data-table";
import { Pagination } from "@/components/shared/pagination";
import { Package } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { ExamPackage } from "@/lib/services/myexam-service";
import { MockMyExamService } from "@/lib/services/mock-myexam-service";

const HEADERS = ["Title", "Duration", "Created", "Status", "Actions"];

export default function ExamPackagesTable() {
  const router = useRouter();
  const [packages, setPackages] = useState<ExamPackage[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");

  const [page, setPage] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const pageSize = 10;

  useEffect(() => {
    let isMounted = true;

    const loadPackages = async () => {
      setLoading(true);
      try {
        const { data, count } = await MockMyExamService.getPackages(page, pageSize, searchQuery);
        if (isMounted) {
          setPackages(data);
          setTotalCount(count);
        }
      } catch (error) {
        console.error("Error loading packages:", error);
        if (isMounted) {
          setPackages([]);
          setTotalCount(0);
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    loadPackages();

    return () => {
      isMounted = false;
    };
  }, [searchQuery, page]);

  const handleSearchChange = (query: string) => {
    setSearchQuery(query);
    setPage(1);
  };

  return (
    <div className="space-y-4">
      <FilterToolbar
        searchPlaceholder="Search packages..."
        searchValue={searchQuery}
        onSearchChange={handleSearchChange}
      />

      {loading ? (
        <div className="bg-white rounded-lg border border-slate-200 overflow-hidden">
          <div className="p-4 space-y-4">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="flex gap-4">
                <Skeleton className="h-12 w-full" />
              </div>
            ))}
          </div>
        </div>
      ) : packages.length === 0 ? (
        <EmptyState
          icon={Package}
          title="No exam packages found"
          description={
            searchQuery
              ? `No packages match "${searchQuery}".`
              : "Create an exam package to get started."
          }
          action={
            <button
              onClick={() => {
                if (searchQuery) {
                  setSearchQuery("");
                } else {
                  router.push("/myexam/packages/new");
                }
              }}
              className="inline-flex items-center justify-center whitespace-nowrap rounded-md text-sm font-medium ring-offset-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-950 focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 bg-sd-primary text-white hover:bg-sd-primary/90 h-10 px-4 py-2"
            >
              {searchQuery ? "Clear Search" : "New Package"}
            </button>
          }
        />
      ) : (
        <div className="bg-white rounded-lg border border-slate-200 overflow-hidden">
          <TableShell headers={HEADERS}>
            {packages.map((pkg) => (
              <tr
                key={pkg.id}
                className="hover:bg-slate-50 border-b border-slate-100 last:border-0"
              >
                <td className="px-4 py-3 text-sm">
                  <div className="font-medium text-slate-900">{pkg.title}</div>
                  {pkg.description && (
                    <div className="text-slate-500 text-xs truncate max-w-[200px]">
                      {pkg.description}
                    </div>
                  )}
                </td>
                <td className="px-4 py-3 text-sm text-slate-600">
                  {pkg.duration_minutes} min
                </td>
                <td className="px-4 py-3 text-sm text-slate-600">
                  {new Date(pkg.created_at).toLocaleDateString()}
                </td>
                <td className="px-4 py-3 text-sm">
                  <StatusBadge status={pkg.status} />
                </td>
                <td className="px-4 py-3 text-sm text-right">
                  <ActionDropdown
                    viewHref={`/myexam/packages/${pkg.id}`}
                    editHref={`/myexam/packages/${pkg.id}`}
                  />
                </td>
              </tr>
            ))}
          </TableShell>
          <div className="p-4 border-t border-slate-100">
            <Pagination
              page={page}
              totalPages={Math.ceil(totalCount / pageSize)}
              totalCount={totalCount}
              pageSize={pageSize}
              onPageChange={setPage}
            />
          </div>
        </div>
      )}
    </div>
  );
}

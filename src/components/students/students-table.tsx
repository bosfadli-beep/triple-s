"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase-client";
import { FilterToolbar } from "@/components/shared/filter-toolbar";
import { EmptyState } from "@/components/shared/empty-state";
import { StatusBadge } from "@/components/shared/status-badge";
import { ActionDropdown } from "@/components/shared/action-dropdown";
import { TableShell } from "@/components/shared/data-table";
import { Pagination } from "@/components/shared/pagination";
import { User } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

type Classroom = {
  id: string;
  name: string;
};

type Student = {
  id: string;
  nis: string;
  full_name: string;
  gender: string;
  status: string;
  classrooms?: {
    name: string;
  } | null;
};

const HEADERS = ["Student", "NIS", "Gender", "Classroom", "Status", "Actions"];

export default function StudentsTable() {
  const [students, setStudents] = useState<Student[]>([]);
  const [classrooms, setClassrooms] = useState<Classroom[]>([]);
  const [loading, setLoading] = useState(true);

  const [searchQuery, setSearchQuery] = useState("");
  const [selectedClassroom, setSelectedClassroom] = useState("");
  const [selectedStatus, setSelectedStatus] = useState("");

  const [page, setPage] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const pageSize = 10;

  useEffect(() => {
    const loadClassrooms = async () => {
      const { data } = await supabase
        .from("classrooms")
        .select("id, name")
        .order("name");
      if (data) {
        setClassrooms(data);
      }
    };
    loadClassrooms();
  }, []);

  useEffect(() => {
    let isMounted = true;

    const loadStudents = async () => {
      setLoading(true);
      let query = supabase
        .from("students")
        .select(`id, nis, full_name, gender, status, current_classroom_id`, { count: "exact" });

      if (searchQuery) {
        query = query.or(`full_name.ilike.%${searchQuery}%,nis.ilike.%${searchQuery}%`);
      }
      if (selectedClassroom) {
        query = query.eq("current_classroom_id", selectedClassroom);
      }
      if (selectedStatus) {
        query = query.eq("status", selectedStatus);
      }
      const from = (page - 1) * pageSize;
      const to = from + pageSize - 1;
      query = query.range(from, to).order("full_name");

      const { data, count, error } = await query;

      if (isMounted) {
        if (!error && data) {
          // Fetch classroom names for the returned students
          const classroomIds = [...new Set(
            (data as { current_classroom_id: string | null }[])
              .map(s => s.current_classroom_id)
              .filter(Boolean) as string[]
          )];
          let classroomMap: Record<string, string> = {};
          if (classroomIds.length > 0) {
            const { data: clsData } = await supabase
              .from("classrooms")
              .select("id, name")
              .in("id", classroomIds);
            classroomMap = Object.fromEntries(
              (clsData ?? []).map((c: { id: string; name: string }) => [c.id, c.name])
            );
          }
          const enriched = (data as { id: string; nis: string; full_name: string; gender: string; status: string; current_classroom_id: string | null }[]).map(s => ({
            ...s,
            classrooms: s.current_classroom_id ? { name: classroomMap[s.current_classroom_id] ?? "—" } : null,
          }));
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          setStudents(enriched as any);
          setTotalCount(count || 0);
        }
        setLoading(false);
      }
    };

    loadStudents();

    return () => {
      isMounted = false;
    };
  }, [searchQuery, selectedClassroom, selectedStatus, page]);

  const handleSearchChange = (value: string) => {
    setSearchQuery(value);
    setPage(1);
  };

  const handleClassroomChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setSelectedClassroom(e.target.value);
    setPage(1);
  };

  const handleStatusChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setSelectedStatus(e.target.value);
    setPage(1);
  };

  const totalPages = Math.ceil(totalCount / pageSize);

  const filters = (
    <>
      <div className="relative w-full md:w-48 shrink-0">
        <select
          className="w-full h-10 px-3 text-sm bg-slate-50 border border-slate-200 rounded-md focus:outline-none focus:ring-2 focus:ring-sd-primary focus:border-transparent appearance-none text-slate-700 font-medium"
          value={selectedClassroom}
          onChange={handleClassroomChange}
        >
          <option value="">All Classrooms</option>
          {classrooms.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
        <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-slate-500">
          <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path></svg>
        </div>
      </div>

      <div className="relative w-full md:w-48 shrink-0">
        <select
          className="w-full h-10 px-3 text-sm bg-slate-50 border border-slate-200 rounded-md focus:outline-none focus:ring-2 focus:ring-sd-primary focus:border-transparent appearance-none text-slate-700 font-medium"
          value={selectedStatus}
          onChange={handleStatusChange}
        >
          <option value="">All Statuses</option>
          <option value="Active">Active</option>
          <option value="Inactive">Inactive</option>
          <option value="Graduated">Graduated</option>
          <option value="Transferred">Transferred</option>
        </select>
        <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-slate-500">
          <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path></svg>
        </div>
      </div>
    </>
  );

  return (
    <div className="space-y-4">
      <FilterToolbar
        searchPlaceholder="Search students by name or NIS..."
        searchValue={searchQuery}
        onSearchChange={handleSearchChange}
        filters={filters}
      />

      <TableShell headers={HEADERS}>
        {loading ? (
          Array.from({length: 5}).map((_, i) => (
            <tr key={i}>
              <td className="px-6 py-4"><div className="flex items-center gap-3"><Skeleton className="w-8 h-8 rounded-full" /><Skeleton className="h-4 w-32" /></div></td>
              <td className="px-6 py-4"><Skeleton className="h-4 w-24" /></td>
              <td className="px-6 py-4"><Skeleton className="h-4 w-16" /></td>
              <td className="px-6 py-4"><Skeleton className="h-4 w-20" /></td>
              <td className="px-6 py-4"><Skeleton className="h-6 w-20 rounded-full" /></td>
              <td className="px-6 py-4"><Skeleton className="h-8 w-8 ml-auto rounded-md" /></td>
            </tr>
          ))
        ) : students.length === 0 ? (
          <tr>
            <td colSpan={6} className="px-6 py-12">
              <EmptyState
                icon={User}
                title="No students found"
                description="Try adjusting your search query or filters to find what you're looking for."
              />
            </td>
          </tr>
        ) : (
          students.map((student) => (
            <tr key={student.id} className="hover:bg-slate-50/50 transition-colors group">
              <td className="px-6 py-4">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-sd-primary/10 flex items-center justify-center text-sd-primary font-bold text-xs shrink-0">
                    {student.full_name.charAt(0)}
                  </div>
                  <span className="font-medium text-slate-900">{student.full_name}</span>
                </div>
              </td>
              <td className="px-6 py-4 text-slate-600 font-medium">{student.nis}</td>
              <td className="px-6 py-4 text-slate-600">{student.gender}</td>
              <td className="px-6 py-4">
                <span className="inline-flex items-center px-2 py-1 rounded bg-slate-100 text-slate-700 text-xs font-medium border border-slate-200">
                  {student.classrooms?.name || "Unassigned"}
                </span>
              </td>
              <td className="px-6 py-4">
                <StatusBadge status={student.status} />
              </td>
              <td className="px-6 py-4 text-right">
                <ActionDropdown
                  viewHref={`/students/${student.id}`}
                  editHref={`/students/${student.id}/edit`}
                  entityName="Student"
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

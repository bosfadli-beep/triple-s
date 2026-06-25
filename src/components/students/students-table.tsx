"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase-client";
import Link from "next/link";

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

export default function StudentsTable() {
  const [students, setStudents] = useState<Student[]>([]);
  const [classrooms, setClassrooms] = useState<Classroom[]>([]);
  const [loading, setLoading] = useState(true);

  // Filters
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedClassroom, setSelectedClassroom] = useState("");
  const [selectedStatus, setSelectedStatus] = useState("");

  // Pagination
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
        .select(`
          id,
          nis,
          full_name,
          gender,
          status,
          classrooms:current_classroom_id (
            name
          )
        `, { count: "exact" });

      if (searchQuery) {
        query = query.or(`full_name.ilike.%${searchQuery}%,nis.ilike.%${searchQuery}%`);
      }

      if (selectedClassroom) {
        query = query.eq("current_classroom_id", selectedClassroom);
      }

      if (selectedStatus) {
        query = query.eq("status", selectedStatus);
      }

      // Pagination
      const from = (page - 1) * pageSize;
      const to = from + pageSize - 1;
      query = query.range(from, to).order("full_name");

      const { data, count, error } = await query;

      if (isMounted) {
        if (!error && data) {
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          setStudents(data as any);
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

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchQuery(e.target.value);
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

  return (
    <div>
      <div className="bg-white rounded-xl shadow p-4 mb-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <input
            type="text"
            placeholder="Search by name or NIS..."
            className="border rounded-lg px-3 py-2"
            value={searchQuery}
            onChange={handleSearchChange}
          />

          <select
            className="border rounded-lg px-3 py-2"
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

          <select
            className="border rounded-lg px-3 py-2"
            value={selectedStatus}
            onChange={handleStatusChange}
          >
            <option value="">All Status</option>
            <option value="Active">Active</option>
            <option value="Inactive">Inactive</option>
            <option value="Graduated">Graduated</option>
            <option value="Transferred">Transferred</option>
          </select>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b bg-slate-50">
                <th className="text-left p-4">NIS</th>
                <th className="text-left p-4">Full Name</th>
                <th className="text-left p-4">Gender</th>
                <th className="text-left p-4">Classroom</th>
                <th className="text-left p-4">Status</th>
                <th className="text-left p-4">Actions</th>
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={6} className="text-center p-8 text-slate-500">
                    Loading students...
                  </td>
                </tr>
              ) : students.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    className="text-center p-8 text-slate-500"
                  >
                    No students found
                  </td>
                </tr>
              ) : (
                students.map((student) => (
                  <tr key={student.id} className="border-b hover:bg-slate-50">
                    <td className="p-4">{student.nis}</td>
                    <td className="p-4">{student.full_name}</td>
                    <td className="p-4">{student.gender}</td>
                    <td className="p-4">{student.classrooms?.name || "-"}</td>
                    <td className="p-4">{student.status}</td>
                    <td className="p-4 flex gap-2">
                      <Link
                        href={`/students/${student.id}`}
                        className="text-blue-600 hover:underline text-sm"
                      >
                        View
                      </Link>
                      <Link
                        href={`/students/${student.id}/edit`}
                        className="text-yellow-600 hover:underline text-sm"
                      >
                        Edit
                      </Link>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Controls */}
        {!loading && totalPages > 1 && (
          <div className="p-4 border-t flex justify-between items-center bg-slate-50 rounded-b-xl">
            <span className="text-sm text-slate-500">
              Showing {(page - 1) * pageSize + 1} to {Math.min(page * pageSize, totalCount)} of {totalCount} students
            </span>
            <div className="flex gap-2">
              <button
                disabled={page === 1}
                onClick={() => setPage((p) => p - 1)}
                className="px-3 py-1 border rounded bg-white disabled:opacity-50"
              >
                Previous
              </button>
              <button
                disabled={page === totalPages}
                onClick={() => setPage((p) => p + 1)}
                className="px-3 py-1 border rounded bg-white disabled:opacity-50"
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

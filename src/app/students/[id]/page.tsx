"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import AppLayout from "@/components/layout/app-layout";
import { supabase } from "@/lib/supabase-client";

type StudentDetail = {
  id: string;
  nis: string;
  nisn: string;
  full_name: string;
  gender: string;
  status: string;
  entry_date: string;
  classrooms?: {
    name: string;
  } | null;
};

export default function StudentDetailPage() {
  const { id } = useParams() as { id: string };
  const router = useRouter();
  const [student, setStudent] = useState<StudentDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    const loadStudent = async () => {
      try {
        const { data, error } = await supabase
          .from("students")
          .select(`
            id,
            nis,
            nisn,
            full_name,
            gender,
            status,
            entry_date,
            classrooms:current_classroom_id (
              name
            )
          `)
          .eq("id", id)
          .single();

        if (error) throw new Error(error.message);
        if (data) setStudent(data as unknown as StudentDetail);
      } catch (err: unknown) {
        setErrorMsg((err as Error).message);
      } finally {
        setLoading(false);
      }
    };
    loadStudent();
  }, [id]);

  if (loading) {
    return <AppLayout><div className="p-6">Loading student data...</div></AppLayout>;
  }

  if (errorMsg || !student) {
    return (
      <AppLayout>
        <div className="bg-red-50 text-red-600 p-6 rounded-xl shadow">
          {errorMsg || "Student not found."}
        </div>
        <button onClick={() => router.push('/students')} className="mt-4 text-blue-600 hover:underline">
          &larr; Back to Students
        </button>
      </AppLayout>
    );
  }

  return (
    <AppLayout>
      <div className="mb-6 flex justify-between items-center">
        <h1 className="text-3xl font-bold">Student Detail</h1>
        <div className="flex gap-2">
          <button onClick={() => router.push('/students')} className="px-4 py-2 border rounded-lg bg-white">
            Back
          </button>
          <button onClick={() => router.push(`/students/${id}/edit`)} className="px-4 py-2 bg-yellow-600 text-white rounded-lg">
            Edit
          </button>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow p-6 max-w-2xl">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-y-4 gap-x-8">
          <div>
            <p className="text-sm text-slate-500 mb-1">NIS</p>
            <p className="font-semibold">{student.nis || "-"}</p>
          </div>
          <div>
            <p className="text-sm text-slate-500 mb-1">NISN</p>
            <p className="font-semibold">{student.nisn || "-"}</p>
          </div>

          <div className="md:col-span-2 border-t pt-4">
            <p className="text-sm text-slate-500 mb-1">Full Name</p>
            <p className="font-semibold text-xl">{student.full_name || "-"}</p>
          </div>

          <div>
            <p className="text-sm text-slate-500 mb-1">Gender</p>
            <p className="font-semibold">
              {student.gender === "L" ? "Laki-laki (L)" : student.gender === "P" ? "Perempuan (P)" : student.gender || "-"}
            </p>
          </div>
          <div>
            <p className="text-sm text-slate-500 mb-1">Status</p>
            <p className="font-semibold">
              <span className={`px-2 py-1 rounded text-sm ${student.status === 'Active' ? 'bg-green-100 text-green-800' : 'bg-slate-100'}`}>
                {student.status || "-"}
              </span>
            </p>
          </div>

          <div>
            <p className="text-sm text-slate-500 mb-1">Current Classroom</p>
            <p className="font-semibold">{student.classrooms?.name || "Not Assigned"}</p>
          </div>
          <div>
            <p className="text-sm text-slate-500 mb-1">Entry Date</p>
            <p className="font-semibold">{student.entry_date || "-"}</p>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}

"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase-client";

type Student = {
  id: string;
  nis: string;
  full_name: string;
  gender: string;
  status: string;
};

export default function StudentsTable() {
  const [students, setStudents] = useState<Student[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadStudents = async () => {
      const { data, error } = await supabase
        .from("students")
        .select("id, nis, full_name, gender, status")
        .order("full_name");

      if (!error && data) {
        setStudents(data);
      }

      setLoading(false);
    };

    loadStudents();
  }, []);

  if (loading) {
    return (
      <div className="bg-white rounded-xl shadow p-8">
        Loading students...
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl shadow">
      <table className="w-full">
        <thead>
          <tr className="border-b">
            <th className="text-left p-4">NIS</th>
            <th className="text-left p-4">Full Name</th>
            <th className="text-left p-4">Gender</th>
            <th className="text-left p-4">Status</th>
          </tr>
        </thead>

        <tbody>
          {students.length === 0 ? (
            <tr>
              <td
                colSpan={4}
                className="text-center p-8 text-slate-500"
              >
                No students found
              </td>
            </tr>
          ) : (
            students.map((student) => (
              <tr key={student.id} className="border-b">
                <td className="p-4">{student.nis}</td>
                <td className="p-4">{student.full_name}</td>
                <td className="p-4">{student.gender}</td>
                <td className="p-4">{student.status}</td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}

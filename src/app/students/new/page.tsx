"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import AppLayout from "@/components/layout/app-layout";
import { supabase } from "@/lib/supabase-client";

export default function NewStudentPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [classrooms, setClassrooms] = useState<{ id: string; name: string }[]>([]);
  const [errorMsg, setErrorMsg] = useState("");

  const [formData, setFormData] = useState({
    nis: "",
    nisn: "",
    full_name: "",
    gender: "",
    birth_place: "",
    birth_date: "",
    religion: "",
    address: "",
    status: "Active",
    current_classroom_id: "",
    entry_date: new Date().toISOString().split('T')[0]
  });

  useEffect(() => {
    const loadClassrooms = async () => {
      const { data } = await supabase
        .from("classrooms")
        .select("id, name")
        .order("name");
      if (data) setClassrooms(data);
    };
    loadClassrooms();
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg("");

    try {
      // 1. Get active Academic Year
      const { data: activeAy, error: ayError } = await supabase
        .from("academic_years")
        .select("id")
        .eq("is_active", true)
        .single();

      if (ayError || !activeAy) throw new Error("No active Academic Year found.");

      // 2. Get active Semester
      const { data: activeSem, error: semError } = await supabase
        .from("semesters")
        .select("id")
        .eq("is_active", true)
        .single();

      if (semError || !activeSem) throw new Error("No active Semester found.");

      // 3. Insert student
      const { data: studentData, error: studentError } = await supabase
        .from("students")
        .insert([{
          ...formData,
          entry_academic_year_id: activeAy.id,
          student_status_date: formData.entry_date
        }])
        .select("id")
        .single();

      if (studentError) throw new Error(studentError.message);

      // 4. Insert student_classroom mapping if classroom is selected
      if (formData.current_classroom_id) {
        const { error: mappingError } = await supabase
          .from("student_classrooms")
          .insert([{
            student_id: studentData.id,
            classroom_id: formData.current_classroom_id,
            academic_year_id: activeAy.id,
            semester_id: activeSem.id,
            start_date: formData.entry_date
          }]);

        if (mappingError) throw new Error(mappingError.message);
      }

      router.push("/students");
    } catch (err: unknown) {
      setErrorMsg((err as Error).message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AppLayout>
      <div className="mb-6">
        <h1 className="text-3xl font-bold">Add New Student</h1>
      </div>

      <div className="bg-white rounded-xl shadow p-6 max-w-2xl">
        {errorMsg && (
          <div className="bg-red-50 text-red-600 p-4 rounded-lg mb-6">
            {errorMsg}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1">NIS *</label>
              <input required name="nis" value={formData.nis} onChange={handleChange} className="w-full border rounded-lg px-3 py-2" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">NISN</label>
              <input name="nisn" value={formData.nisn} onChange={handleChange} className="w-full border rounded-lg px-3 py-2" />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Full Name *</label>
            <input required name="full_name" value={formData.full_name} onChange={handleChange} className="w-full border rounded-lg px-3 py-2" />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1">Gender *</label>
              <select required name="gender" value={formData.gender} onChange={handleChange} className="w-full border rounded-lg px-3 py-2">
                <option value="">Select Gender</option>
                <option value="L">Laki-laki (L)</option>
                <option value="P">Perempuan (P)</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Religion</label>
              <input name="religion" value={formData.religion} onChange={handleChange} className="w-full border rounded-lg px-3 py-2" />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1">Birth Place</label>
              <input name="birth_place" value={formData.birth_place} onChange={handleChange} className="w-full border rounded-lg px-3 py-2" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Birth Date</label>
              <input type="date" name="birth_date" value={formData.birth_date} onChange={handleChange} className="w-full border rounded-lg px-3 py-2" />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Address</label>
            <textarea name="address" value={formData.address} onChange={handleChange} className="w-full border rounded-lg px-3 py-2" rows={3} />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1">Entry Date *</label>
              <input required type="date" name="entry_date" value={formData.entry_date} onChange={handleChange} className="w-full border rounded-lg px-3 py-2" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Status *</label>
              <select required name="status" value={formData.status} onChange={handleChange} className="w-full border rounded-lg px-3 py-2">
                <option value="Active">Active</option>
                <option value="Inactive">Inactive</option>
                <option value="Graduated">Graduated</option>
                <option value="Transferred">Transferred</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Assign Classroom</label>
            <select name="current_classroom_id" value={formData.current_classroom_id} onChange={handleChange} className="w-full border rounded-lg px-3 py-2">
              <option value="">None</option>
              {classrooms.map(c => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </div>

          <div className="pt-4 flex gap-2">
            <button type="button" onClick={() => router.back()} className="px-4 py-2 border rounded-lg bg-white">Cancel</button>
            <button type="submit" disabled={loading} className="px-4 py-2 bg-black text-white rounded-lg disabled:opacity-50">
              {loading ? "Saving..." : "Save Student"}
            </button>
          </div>
        </form>
      </div>
    </AppLayout>
  );
}

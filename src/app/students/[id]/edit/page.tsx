"use client";

import { useState, useEffect } from "react";
import { useRouter, useParams } from "next/navigation";
import AppLayout from "@/components/layout/app-layout";
import { supabase } from "@/lib/supabase-client";

export default function EditStudentPage() {
  const router = useRouter();
  const { id } = useParams() as { id: string };
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [classrooms, setClassrooms] = useState<{ id: string; name: string }[]>([]);
  const [errorMsg, setErrorMsg] = useState("");
  const [originalClassroomId, setOriginalClassroomId] = useState("");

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
  });

  useEffect(() => {
    const loadData = async () => {
      try {
        const { data: cData } = await supabase.from("classrooms").select("id, name").order("name");
        if (cData) setClassrooms(cData);

        const { data: sData, error: sError } = await supabase
          .from("students")
          .select("*")
          .eq("id", id)
          .single();

        if (sError) throw new Error(sError.message);
        if (sData) {
          setFormData({
            nis: sData.nis || "",
            nisn: sData.nisn || "",
            full_name: sData.full_name || "",
            gender: sData.gender || "",
            birth_place: sData.birth_place || "",
            birth_date: sData.birth_date || "",
            religion: sData.religion || "",
            address: sData.address || "",
            status: sData.status || "Active",
            current_classroom_id: sData.current_classroom_id || "",
          });
          setOriginalClassroomId(sData.current_classroom_id || "");
        }
      } catch (err: unknown) {
        setErrorMsg((err as Error).message);
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, [id]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setErrorMsg("");

    try {
      // 1. Update student
      const { error: studentError } = await supabase
        .from("students")
        .update({
          nis: formData.nis,
          nisn: formData.nisn,
          full_name: formData.full_name,
          gender: formData.gender,
          birth_place: formData.birth_place,
          birth_date: formData.birth_date || null,
          religion: formData.religion,
          address: formData.address,
          status: formData.status,
          current_classroom_id: formData.current_classroom_id || null,
        })
        .eq("id", id);

      if (studentError) throw new Error(studentError.message);

      // 2. Handle classroom change
      if (formData.current_classroom_id !== originalClassroomId) {
        // If they removed the classroom, we might close the old mapping, but per req,
        // we just need to "update classroom assignment when changed".

        // End current mapping
        if (originalClassroomId) {
          const today = new Date().toISOString().split('T')[0];
          await supabase
            .from("student_classrooms")
            .update({ end_date: today })
            .eq("student_id", id)
            .eq("classroom_id", originalClassroomId)
            .is("end_date", null);
        }

        // Create new mapping if one is selected
        if (formData.current_classroom_id) {
          const { data: activeAy } = await supabase.from("academic_years").select("id").eq("is_active", true).single();
          const { data: activeSem } = await supabase.from("semesters").select("id").eq("is_active", true).single();

          if (activeAy && activeSem) {
            await supabase
              .from("student_classrooms")
              .insert([{
                student_id: id,
                classroom_id: formData.current_classroom_id,
                academic_year_id: activeAy.id,
                semester_id: activeSem.id,
                start_date: new Date().toISOString().split('T')[0]
              }]);
          }
        }
      }

      router.push("/students");
    } catch (err: unknown) {
      setErrorMsg((err as Error).message);
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <AppLayout><div className="p-6">Loading...</div></AppLayout>;

  return (
    <AppLayout>
      <div className="mb-6">
        <h1 className="text-3xl font-bold">Edit Student</h1>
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

          <div>
            <label className="block text-sm font-medium mb-1">Status *</label>
            <select required name="status" value={formData.status} onChange={handleChange} className="w-full border rounded-lg px-3 py-2">
              <option value="Active">Active</option>
              <option value="Inactive">Inactive</option>
              <option value="Graduated">Graduated</option>
              <option value="Transferred">Transferred</option>
            </select>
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
            <button type="submit" disabled={saving} className="px-4 py-2 bg-black text-white rounded-lg disabled:opacity-50">
              {saving ? "Saving..." : "Save Changes"}
            </button>
          </div>
        </form>
      </div>
    </AppLayout>
  );
}

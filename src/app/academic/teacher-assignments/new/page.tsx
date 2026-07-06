"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import AppLayout from "@/components/layout/app-layout";
import { supabase } from "@/lib/supabase-client";
import { ChevronLeft, Save, BookMarked, Loader as Loader2 } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { FormField, FormSelect } from "@/components/shared/form-fields";

export default function NewTeacherAssignmentPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [teachers, setTeachers] = useState<{id: string; full_name: string}[]>([]);
  const [subjects, setSubjects] = useState<{id: string; name: string}[]>([]);
  const [classrooms, setClassrooms] = useState<{id: string; name: string}[]>([]);
  const [academicYears, setAcademicYears] = useState<{id: string; name: string; is_active: boolean}[]>([]);
  const [semesters, setSemesters] = useState<{id: string; name: string; is_active: boolean; academic_year_id: string}[]>([]);
  const [formData, setFormData] = useState({ teacher_id: "", subject_id: "", classroom_id: "", academic_year_id: "", semester_id: "" });

  useEffect(() => {
    Promise.all([
      supabase.from("teachers").select("id, full_name").eq("is_active", true).order("full_name"),
      supabase.from("subjects").select("id, name").eq("is_active", true).order("name"),
      supabase.from("classrooms").select("id, name").eq("is_active", true).order("name"),
      supabase.from("academic_years").select("id, name, is_active").order("name", { ascending: false }),
      supabase.from("semesters").select("id, name, is_active, academic_year_id").order("name"),
    ]).then(([tRes, sRes, cRes, ayRes, semRes]) => {
      if (tRes.data) setTeachers(tRes.data);
      if (sRes.data) setSubjects(sRes.data);
      if (cRes.data) setClassrooms(cRes.data);
      if (ayRes.data) {
        setAcademicYears(ayRes.data);
        const active = ayRes.data.find(a => a.is_active);
        if (active) setFormData(f => ({ ...f, academic_year_id: active.id }));
      }
      if (semRes.data) {
        setSemesters(semRes.data);
        const active = semRes.data.find(s => s.is_active);
        if (active) setFormData(f => ({ ...f, semester_id: active.id }));
      }
    });
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => setFormData({ ...formData, [e.target.name]: e.target.value });

  const filteredSemesters = formData.academic_year_id
    ? semesters.filter(s => s.academic_year_id === formData.academic_year_id)
    : semesters;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg("");
    try {
      const { error } = await supabase.from("teacher_assignments").insert([{
        teacher_id: formData.teacher_id,
        subject_id: formData.subject_id,
        classroom_id: formData.classroom_id,
        academic_year_id: formData.academic_year_id || null,
        semester_id: formData.semester_id || null,
      }]);
      if (error) throw new Error(error.message);
      router.push("/academic/teacher-assignments");
    } catch (err: unknown) { setErrorMsg((err as Error).message); }
    finally { setLoading(false); }
  };

  return (
    <AppLayout>
      <div className="max-w-2xl mx-auto space-y-6">
        <div className="flex items-center gap-4">
          <Button variant="outline" size="icon" onClick={() => router.back()} className="h-9 w-9 bg-white"><ChevronLeft className="h-4 w-4" /></Button>
          <div><h1 className="text-2xl font-bold text-slate-900">Assign Teacher</h1><p className="text-sm text-slate-500 mt-1">Link a teacher to a subject and classroom.</p></div>
        </div>
        {errorMsg && <div className="bg-red-50 text-red-600 p-4 rounded-lg border border-red-100 text-sm">{errorMsg}</div>}
        <form onSubmit={handleSubmit} className="space-y-6">
          <Card className="border-0 shadow-sm">
            <CardHeader className="border-b border-slate-100 pb-4">
              <CardTitle className="text-lg font-semibold flex items-center gap-2"><BookMarked className="w-5 h-5 text-sd-primary" />Assignment Details</CardTitle>
            </CardHeader>
            <CardContent className="p-6 space-y-4">
              <FormField label="Teacher" required>
                <FormSelect name="teacher_id" value={formData.teacher_id} onChange={handleChange} required>
                  <option value="">Select teacher...</option>
                  {teachers.map(t => <option key={t.id} value={t.id}>{t.full_name}</option>)}
                </FormSelect>
              </FormField>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormField label="Subject" required>
                  <FormSelect name="subject_id" value={formData.subject_id} onChange={handleChange} required>
                    <option value="">Select subject...</option>
                    {subjects.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                  </FormSelect>
                </FormField>
                <FormField label="Classroom" required>
                  <FormSelect name="classroom_id" value={formData.classroom_id} onChange={handleChange} required>
                    <option value="">Select classroom...</option>
                    {classrooms.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                  </FormSelect>
                </FormField>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormField label="Academic Year">
                  <FormSelect name="academic_year_id" value={formData.academic_year_id} onChange={handleChange}>
                    <option value="">Select academic year...</option>
                    {academicYears.map(ay => <option key={ay.id} value={ay.id}>{ay.name}{ay.is_active ? " (Active)" : ""}</option>)}
                  </FormSelect>
                </FormField>
                <FormField label="Semester">
                  <FormSelect name="semester_id" value={formData.semester_id} onChange={handleChange}>
                    <option value="">Select semester...</option>
                    {filteredSemesters.map(s => <option key={s.id} value={s.id}>{s.name}{s.is_active ? " (Active)" : ""}</option>)}
                  </FormSelect>
                </FormField>
              </div>
            </CardContent>
          </Card>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => router.back()} className="bg-white">Cancel</Button>
            <Button type="submit" disabled={loading} className="bg-sd-primary hover:bg-sd-primary/90 text-white min-w-[120px]">
              {loading ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Save className="w-4 h-4 mr-2" />}{loading ? "Saving..." : "Save Assignment"}
            </Button>
          </div>
        </form>
      </div>
    </AppLayout>
  );
}

"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import AppLayout from "@/components/layout/app-layout";
import { supabase } from "@/lib/supabase-client";
import { ChevronLeft, Save, FileEdit, Loader as Loader2 } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { FormField, FormInput, FormSelect } from "@/components/shared/form-fields";

type TeacherAssignment = {
  id: string;
  subjects: { name: string } | null;
  classrooms: { name: string } | null;
  semesters: { name: string } | null;
  teachers: { full_name: string } | null;
};

export default function NewAssessmentPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const [teacherAssignments, setTeacherAssignments] = useState<TeacherAssignment[]>([]);
  const [assessmentTypes, setAssessmentTypes] = useState<{ id: string; name: string }[]>([]);
  const [semesters, setSemesters] = useState<{ id: string; name: string; is_active: boolean }[]>([]);

  const [formData, setFormData] = useState({
    teacher_assignment_id: "",
    assessment_type_id: "",
    semester_id: "",
    title: "",
    topic: "",
    assessment_date: new Date().toISOString().split("T")[0],
    max_score: "100",
    source_type: "Manual",
  });

  useEffect(() => {
    const load = async () => {
      const [taRes, atRes, semRes] = await Promise.all([
        supabase.from("teacher_assignments").select(`
          id,
          teachers ( full_name ),
          subjects ( name ),
          classrooms ( name ),
          semesters ( name )
        `).order("created_at", { ascending: false }),
        supabase.from("assessment_types").select("id, name").eq("is_active", true),
        supabase.from("semesters").select("id, name, is_active").order("name"),
      ]);
      if (taRes.data) setTeacherAssignments(taRes.data as unknown as TeacherAssignment[]);
      if (atRes.data) setAssessmentTypes(atRes.data);
      if (semRes.data) {
        setSemesters(semRes.data);
        const active = semRes.data.find((s) => s.is_active);
        if (active) setFormData((f) => ({ ...f, semester_id: active.id }));
      }
    };
    load();
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg("");
    try {
      const { error } = await supabase.from("assessments").insert([{
        teacher_assignment_id: formData.teacher_assignment_id || null,
        assessment_type_id: formData.assessment_type_id || null,
        semester_id: formData.semester_id || null,
        title: formData.title,
        topic: formData.topic || null,
        assessment_date: formData.assessment_date,
        max_score: parseFloat(formData.max_score),
        source_type: formData.source_type,
      }]);
      if (error) throw new Error(error.message);
      router.push("/academic/assessments");
    } catch (err: unknown) {
      setErrorMsg((err as Error).message);
    } finally {
      setLoading(false);
    }
  };

  const taLabel = (ta: TeacherAssignment) =>
    `${ta.teachers?.full_name ?? "?"} — ${ta.subjects?.name ?? "?"} (${ta.classrooms?.name ?? "?"})`;

  return (
    <AppLayout>
      <div className="max-w-3xl mx-auto space-y-6">
        <div className="flex items-center gap-4">
          <Button variant="outline" size="icon" onClick={() => router.back()} className="h-9 w-9 bg-white">
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <div>
            <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Create Assessment</h1>
            <p className="text-sm text-slate-500 mt-1">Create a new assessment linked to a teaching assignment.</p>
          </div>
        </div>

        {errorMsg && (
          <div className="bg-red-50 text-red-600 p-4 rounded-lg border border-red-100 text-sm font-medium">{errorMsg}</div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          <Card className="border-0 shadow-sm">
            <CardHeader className="border-b border-slate-100 pb-4">
              <CardTitle className="text-lg font-semibold flex items-center gap-2">
                <FileEdit className="w-5 h-5 text-sd-primary" />
                Assessment Details
              </CardTitle>
            </CardHeader>
            <CardContent className="p-6 space-y-4">
              <FormField label="Teaching Assignment" required>
                <FormSelect name="teacher_assignment_id" value={formData.teacher_assignment_id} onChange={handleChange} required>
                  <option value="">Select teaching assignment...</option>
                  {teacherAssignments.map((ta) => (
                    <option key={ta.id} value={ta.id}>{taLabel(ta)}</option>
                  ))}
                </FormSelect>
              </FormField>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormField label="Assessment Type" required>
                  <FormSelect name="assessment_type_id" value={formData.assessment_type_id} onChange={handleChange} required>
                    <option value="">Select type...</option>
                    {assessmentTypes.map((at) => (
                      <option key={at.id} value={at.id}>{at.name}</option>
                    ))}
                  </FormSelect>
                </FormField>
                <FormField label="Semester" required>
                  <FormSelect name="semester_id" value={formData.semester_id} onChange={handleChange} required>
                    <option value="">Select semester...</option>
                    {semesters.map((s) => (
                      <option key={s.id} value={s.id}>{s.name}{s.is_active ? " (Active)" : ""}</option>
                    ))}
                  </FormSelect>
                </FormField>
              </div>

              <FormField label="Title" required>
                <FormInput required name="title" value={formData.title} onChange={handleChange} placeholder="e.g. Midterm Exam Chapter 1-3" />
              </FormField>

              <FormField label="Topic">
                <FormInput name="topic" value={formData.topic} onChange={handleChange} placeholder="e.g. Fractions and Decimals" />
              </FormField>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <FormField label="Assessment Date" required>
                  <FormInput required type="date" name="assessment_date" value={formData.assessment_date} onChange={handleChange} />
                </FormField>
                <FormField label="Max Score" required>
                  <FormInput required type="number" name="max_score" value={formData.max_score} onChange={handleChange} placeholder="100" />
                </FormField>
                <FormField label="Source Type">
                  <FormSelect name="source_type" value={formData.source_type} onChange={handleChange}>
                    <option value="Manual">Manual</option>
                    <option value="MyExam">MyExam</option>
                  </FormSelect>
                </FormField>
              </div>
            </CardContent>
          </Card>

          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => router.back()} className="bg-white">Cancel</Button>
            <Button type="submit" disabled={loading} className="bg-sd-primary hover:bg-sd-primary/90 text-white shadow-sm min-w-[120px]">
              {loading ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Save className="w-4 h-4 mr-2" />}
              {loading ? "Saving..." : "Save Assessment"}
            </Button>
          </div>
        </form>
      </div>
    </AppLayout>
  );
}

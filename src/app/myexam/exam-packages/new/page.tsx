"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import AppLayout from "@/components/layout/app-layout";
import { supabase } from "@/lib/supabase-client";
import { ChevronLeft, Save, BookOpenCheck, Loader as Loader2 } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { FormField, FormInput, FormSelect } from "@/components/shared/form-fields";

export default function NewExamPackagePage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [assessments, setAssessments] = useState<{id: string; title: string}[]>([]);
  const [teachers, setTeachers] = useState<{id: string; full_name: string}[]>([]);
  const [formData, setFormData] = useState({
    title: "", description: "", duration_minutes: "60", status: "Draft",
    assessment_id: "", created_by_teacher_id: "",
    randomize_questions: false, randomize_options: false, show_result_after_submit: true,
  });

  useEffect(() => {
    Promise.all([
      supabase.from("assessments").select("id, title").order("title"),
      supabase.from("teachers").select("id, full_name").eq("is_active", true).order("full_name"),
    ]).then(([aRes, tRes]) => {
      if (aRes.data) setAssessments(aRes.data);
      if (tRes.data) setTeachers(tRes.data);
    });
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value, type } = e.target;
    const checked = (e.target as HTMLInputElement).checked;
    setFormData({ ...formData, [name]: type === "checkbox" ? checked : value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg("");
    try {
      const { error } = await supabase.from("exam_packages").insert([{
        title: formData.title,
        description: formData.description || null,
        duration_minutes: parseInt(formData.duration_minutes, 10),
        status: formData.status,
        assessment_id: formData.assessment_id || null,
        created_by_teacher_id: formData.created_by_teacher_id || null,
        randomize_questions: formData.randomize_questions,
        randomize_options: formData.randomize_options,
        show_result_after_submit: formData.show_result_after_submit,
      }]);
      if (error) throw new Error(error.message);
      router.push("/myexam/exam-packages");
    } catch (err: unknown) { setErrorMsg((err as Error).message); }
    finally { setLoading(false); }
  };

  return (
    <AppLayout>
      <div className="max-w-3xl mx-auto space-y-6">
        <div className="flex items-center gap-4">
          <Button variant="outline" size="icon" onClick={() => router.back()} className="h-9 w-9 bg-white"><ChevronLeft className="h-4 w-4" /></Button>
          <div><h1 className="text-2xl font-bold text-slate-900">New Exam Package</h1><p className="text-sm text-slate-500">Create an exam package from the question bank.</p></div>
        </div>
        {errorMsg && <div className="bg-red-50 text-red-600 p-4 rounded-lg border border-red-100 text-sm">{errorMsg}</div>}
        <form onSubmit={handleSubmit} className="space-y-6">
          <Card className="border-0 shadow-sm">
            <CardHeader className="border-b border-slate-100 pb-4">
              <CardTitle className="text-lg font-semibold flex items-center gap-2"><BookOpenCheck className="w-5 h-5 text-sd-primary" />Exam Details</CardTitle>
            </CardHeader>
            <CardContent className="p-6 space-y-4">
              <FormField label="Title" required>
                <FormInput required name="title" value={formData.title} onChange={handleChange} placeholder="e.g. Midterm Mathematics Grade 5" />
              </FormField>
              <FormField label="Description">
                <FormInput name="description" value={formData.description} onChange={handleChange} placeholder="Brief description of this exam package..." />
              </FormField>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormField label="Linked Assessment">
                  <FormSelect name="assessment_id" value={formData.assessment_id} onChange={handleChange}>
                    <option value="">None (standalone)</option>
                    {assessments.map(a => <option key={a.id} value={a.id}>{a.title}</option>)}
                  </FormSelect>
                </FormField>
                <FormField label="Created By (Teacher)">
                  <FormSelect name="created_by_teacher_id" value={formData.created_by_teacher_id} onChange={handleChange}>
                    <option value="">Select teacher...</option>
                    {teachers.map(t => <option key={t.id} value={t.id}>{t.full_name}</option>)}
                  </FormSelect>
                </FormField>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormField label="Duration (minutes)" required>
                  <FormInput required type="number" name="duration_minutes" value={formData.duration_minutes} onChange={handleChange} placeholder="60" />
                </FormField>
                <FormField label="Status">
                  <FormSelect name="status" value={formData.status} onChange={handleChange}>
                    <option value="Draft">Draft</option>
                    <option value="Published">Published</option>
                    <option value="Archived">Archived</option>
                  </FormSelect>
                </FormField>
              </div>
              <div className="flex flex-col gap-2 pt-2">
                <label className="flex items-center gap-2 text-sm cursor-pointer">
                  <input type="checkbox" name="randomize_questions" checked={formData.randomize_questions} onChange={handleChange} className="rounded" />
                  Randomize question order
                </label>
                <label className="flex items-center gap-2 text-sm cursor-pointer">
                  <input type="checkbox" name="randomize_options" checked={formData.randomize_options} onChange={handleChange} className="rounded" />
                  Randomize answer options
                </label>
                <label className="flex items-center gap-2 text-sm cursor-pointer">
                  <input type="checkbox" name="show_result_after_submit" checked={formData.show_result_after_submit} onChange={handleChange} className="rounded" />
                  Show result immediately after submission
                </label>
              </div>
            </CardContent>
          </Card>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => router.back()} className="bg-white">Cancel</Button>
            <Button type="submit" disabled={loading} className="bg-sd-primary hover:bg-sd-primary/90 text-white min-w-[120px]">
              {loading ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Save className="w-4 h-4 mr-2" />}{loading ? "Saving..." : "Save Package"}
            </Button>
          </div>
        </form>
      </div>
    </AppLayout>
  );
}

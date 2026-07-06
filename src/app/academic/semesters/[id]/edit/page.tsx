"use client";
import { useState, useEffect } from "react";
import { useRouter, useParams } from "next/navigation";
import AppLayout from "@/components/layout/app-layout";
import { supabase } from "@/lib/supabase-client";
import { ChevronLeft, Save, Calendar, Loader as Loader2 } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { FormField, FormInput, FormSelect } from "@/components/shared/form-fields";

export default function EditSemesterPage() {
  const router = useRouter();
  const { id } = useParams() as { id: string };
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [academicYears, setAcademicYears] = useState<{id: string; name: string}[]>([]);
  const [formData, setFormData] = useState({ name: "", academic_year_id: "", start_date: "", end_date: "" });

  useEffect(() => {
    Promise.all([
      supabase.from("semesters").select("*").eq("id", id).single(),
      supabase.from("academic_years").select("id, name").order("name", { ascending: false }),
    ]).then(([semRes, ayRes]) => {
      if (semRes.data) setFormData({ name: semRes.data.name, academic_year_id: semRes.data.academic_year_id ?? "", start_date: semRes.data.start_date ?? "", end_date: semRes.data.end_date ?? "" });
      if (ayRes.data) setAcademicYears(ayRes.data);
    });
  }, [id]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const { error } = await supabase.from("semesters").update({ name: formData.name, academic_year_id: formData.academic_year_id || null, start_date: formData.start_date || null, end_date: formData.end_date || null }).eq("id", id);
      if (error) throw new Error(error.message);
      router.push("/academic/semesters");
    } catch (err: unknown) { setErrorMsg((err as Error).message); }
    finally { setSaving(false); }
  };

  return (
    <AppLayout>
      <div className="max-w-2xl mx-auto space-y-6">
        <div className="flex items-center gap-4">
          <Button variant="outline" size="icon" onClick={() => router.back()} className="h-9 w-9 bg-white"><ChevronLeft className="h-4 w-4" /></Button>
          <div><h1 className="text-2xl font-bold text-slate-900">Edit Semester</h1></div>
        </div>
        {errorMsg && <div className="bg-red-50 text-red-600 p-4 rounded-lg border border-red-100 text-sm">{errorMsg}</div>}
        <form onSubmit={handleSubmit} className="space-y-6">
          <Card className="border-0 shadow-sm">
            <CardHeader className="border-b border-slate-100 pb-4">
              <CardTitle className="text-lg font-semibold flex items-center gap-2"><Calendar className="w-5 h-5 text-sd-primary" />Semester Details</CardTitle>
            </CardHeader>
            <CardContent className="p-6 space-y-4">
              <FormField label="Academic Year">
                <FormSelect name="academic_year_id" value={formData.academic_year_id} onChange={handleChange}>
                  <option value="">Select...</option>
                  {academicYears.map(ay => <option key={ay.id} value={ay.id}>{ay.name}</option>)}
                </FormSelect>
              </FormField>
              <FormField label="Name" required><FormInput required name="name" value={formData.name} onChange={handleChange} /></FormField>
              <div className="grid grid-cols-2 gap-4">
                <FormField label="Start Date"><FormInput type="date" name="start_date" value={formData.start_date} onChange={handleChange} /></FormField>
                <FormField label="End Date"><FormInput type="date" name="end_date" value={formData.end_date} onChange={handleChange} /></FormField>
              </div>
            </CardContent>
          </Card>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => router.back()} className="bg-white">Cancel</Button>
            <Button type="submit" disabled={saving} className="bg-sd-primary hover:bg-sd-primary/90 text-white min-w-[120px]">
              {saving ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Save className="w-4 h-4 mr-2" />}{saving ? "Saving..." : "Save"}
            </Button>
          </div>
        </form>
      </div>
    </AppLayout>
  );
}

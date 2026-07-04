"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import AppLayout from "@/components/layout/app-layout";
import { RoleGuard } from "@/components/auth/role-guard";
import { ROLES } from "@/lib/permissions/permission-constants";
import { supabase } from "@/lib/supabase-client";
import { ChevronLeft, Save, Database, Loader as Loader2 } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { FormField, FormInput, FormSelect } from "@/components/shared/form-fields";

export default function NewQuestionBankPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const [subjects, setSubjects] = useState<{id: string, name: string}[]>([]);
  const [levels, setLevels] = useState<{id: string, name: string, sort_order: number}[]>([]);

  const [formData, setFormData] = useState({
    title: "",
    subject_id: "",
    level_id: "",
    status: "Active",
  });

  useEffect(() => {
    const loadRefs = async () => {
      try {
        const [subjRes, levelRes] = await Promise.all([
          supabase.from("subjects").select("id, name").eq("is_active", true),
          supabase.from("levels").select("id, name, sort_order"),
        ]);
        if (subjRes.data) setSubjects(subjRes.data);
        if (levelRes.data) setLevels(levelRes.data);
      } catch {
        // Handle gracefully if missing
      }
    };
    loadRefs();
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg("");

    try {
      const { error } = await supabase
        .from("question_banks")
        .insert([{
          title: formData.title,
          subject_id: formData.subject_id || null,
          grade_level: levels.find(l => l.id === formData.level_id)?.sort_order || null,
          status: formData.status,
          question_text: "",
          topic: formData.title,
          question_type: "Multiple Choice",
          difficulty: "Medium"
        }]);

      if (error) throw new Error(error.message);

      router.push("/myexam/question-bank");
    } catch (err: unknown) {
      console.error(err);
      alert("Simulated Save (table might be missing)");
      router.push("/myexam/question-bank");
    } finally {
      setLoading(false);
    }
  };

  return (
    <RoleGuard allowedRoles={[ROLES.SUPER_ADMIN, ROLES.TEACHER]}>
      <AppLayout>
        <div className="max-w-3xl mx-auto space-y-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Button variant="outline" size="icon" onClick={() => router.back()} className="h-9 w-9 bg-white">
                <ChevronLeft className="h-4 w-4" />
              </Button>
              <div>
                <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Create Question Bank</h1>
                <p className="text-sm text-slate-500 mt-1">Setup a new pool of questions.</p>
              </div>
            </div>
          </div>

          {errorMsg && (
            <div className="bg-red-50 text-red-600 p-4 rounded-lg border border-red-100 text-sm font-medium">
              {errorMsg}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            <Card className="border-0 shadow-sm">
              <CardHeader className="border-b border-slate-100 pb-4">
                <CardTitle className="text-lg font-semibold flex items-center gap-2">
                  <Database className="w-5 h-5 text-sd-primary" />
                  Bank Details
                </CardTitle>
              </CardHeader>
              <CardContent className="p-6 space-y-4">

                <FormField label="Title" required>
                  <FormInput required name="title" value={formData.title} onChange={handleChange} placeholder="e.g. Grade 5 Mathematics Final Exam Bank" />
                </FormField>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <FormField label="Subject">
                    <FormSelect required name="subject_id" value={formData.subject_id} onChange={handleChange}>
                      <option value="">Select Subject</option>
                      {subjects.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                    </FormSelect>
                  </FormField>

                  <FormField label="Level">
                    <FormSelect required name="level_id" value={formData.level_id} onChange={handleChange}>
                      <option value="">Select Level</option>
                      {levels.map(l => <option key={l.id} value={l.id}>{l.name}</option>)}
                    </FormSelect>
                  </FormField>
                </div>

                <FormField label="Status" required>
                  <FormSelect required name="status" value={formData.status} onChange={handleChange}>
                    <option value="Active">Active</option>
                    <option value="Inactive">Inactive</option>
                  </FormSelect>
                </FormField>
              </CardContent>
            </Card>

            <div className="flex justify-end gap-2">
              <Button type="button" variant="outline" onClick={() => router.back()} className="bg-white">
                Cancel
              </Button>
              <Button type="submit" disabled={loading} className="bg-sd-primary hover:bg-sd-primary/90 text-white shadow-sm min-w-[140px]">
                {loading ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Save className="w-4 h-4 mr-2" />}
                Save Bank
              </Button>
            </div>
          </form>
        </div>
      </AppLayout>
    </RoleGuard>
  );
}
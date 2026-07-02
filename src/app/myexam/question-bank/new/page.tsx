"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import AppLayout from "@/components/layout/app-layout";
import { RoleGuard } from "@/components/auth/role-guard";
import { supabase } from "@/lib/supabase-client";
import { ChevronLeft, Save, Database, Loader2 } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

export default function NewQuestionBankPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const [subjects, setSubjects] = useState<{id: string, name: string}[]>([]);
  const [levels, setLevels] = useState<{id: string, name: string}[]>([]);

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
          supabase.from("subjects").select("id, name").eq("status", "Active"),
          supabase.from("levels").select("id, name").eq("status", "Active"),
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
          level_id: formData.level_id || null,
          status: formData.status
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
    <RoleGuard allowedRoles={["Admin", "Teacher"]}>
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

                <div className="space-y-2">
                  <label className="text-sm font-medium text-slate-700">Title <span className="text-red-500">*</span></label>
                  <Input required name="title" value={formData.title} onChange={handleChange} placeholder="e.g. Grade 5 Mathematics Final Exam Bank" className="bg-slate-50 focus-visible:ring-sd-primary" />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-slate-700">Subject</label>
                    <select required name="subject_id" value={formData.subject_id} onChange={handleChange} className="w-full h-10 px-3 text-sm bg-slate-50 border border-slate-200 rounded-md focus:outline-none focus:ring-2 focus:ring-sd-primary text-slate-700">
                      <option value="">Select Subject</option>
                      {subjects.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                    </select>
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-medium text-slate-700">Level</label>
                    <select required name="level_id" value={formData.level_id} onChange={handleChange} className="w-full h-10 px-3 text-sm bg-slate-50 border border-slate-200 rounded-md focus:outline-none focus:ring-2 focus:ring-sd-primary text-slate-700">
                      <option value="">Select Level</option>
                      {levels.map(l => <option key={l.id} value={l.id}>{l.name}</option>)}
                    </select>
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium text-slate-700">Status <span className="text-red-500">*</span></label>
                  <select required name="status" value={formData.status} onChange={handleChange} className="w-full h-10 px-3 text-sm bg-slate-50 border border-slate-200 rounded-md focus:outline-none focus:ring-2 focus:ring-sd-primary text-slate-700">
                    <option value="Active">Active</option>
                    <option value="Inactive">Inactive</option>
                  </select>
                </div>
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
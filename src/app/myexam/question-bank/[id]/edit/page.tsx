"use client";

import { useState, useEffect } from "react";
import { useRouter, useParams } from "next/navigation";
import AppLayout from "@/components/layout/app-layout";
import { RoleGuard } from "@/components/auth/role-guard";
import { supabase } from "@/lib/supabase-client";
import { ChevronLeft, Save, Database, Loader2, Plus, Trash2 } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { RichEditor } from "@/components/myexam/rich-editor";

type Question = {
  id?: string; // missing if new
  content: string;
  type: string;
  points: number;
};

export default function EditQuestionBankPage() {
  const router = useRouter();
  const { id } = useParams() as { id: string };
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const [subjects, setSubjects] = useState<{id: string, name: string}[]>([]);
  const [levels, setLevels] = useState<{id: string, name: string}[]>([]);

  const [formData, setFormData] = useState({
    title: "",
    subject_id: "",
    level_id: "",
    status: "Active",
  });

  const [questions, setQuestions] = useState<Question[]>([]);

  useEffect(() => {
    const loadData = async () => {
      try {
        const [subjRes, levelRes, bankRes] = await Promise.all([
          supabase.from("subjects").select("id, name").eq("status", "Active"),
          supabase.from("levels").select("id, name").eq("status", "Active"),
          supabase.from("question_banks").select("*").eq("id", id).single()
        ]);

        if (subjRes.data) setSubjects(subjRes.data);
        if (levelRes.data) setLevels(levelRes.data);
        if (bankRes.data) {
          setFormData({
            title: bankRes.data.title || "",
            subject_id: bankRes.data.subject_id || "",
            level_id: bankRes.data.level_id || "",
            status: bankRes.data.status || "Active",
          });
        }

        // Mock loading questions for now
        setQuestions([
          { id: "q1", content: "<p>What is 2 + 2?</p>", type: "Multiple Choice", points: 10 }
        ]);

      } catch (err: unknown) {
        setErrorMsg((err as Error).message || "Failed to load question bank");
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, [id]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const addQuestion = () => {
    setQuestions([...questions, { content: "", type: "Multiple Choice", points: 10 }]);
  };

  const updateQuestion = (index: number, key: string, val: unknown) => {
    const updated = [...questions];
    updated[index] = { ...updated[index], [key]: val };
    setQuestions(updated);
  };

  const removeQuestion = (index: number) => {
    const updated = questions.filter((_, i) => i !== index);
    setQuestions(updated);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setErrorMsg("");

    try {
      const { error } = await supabase
        .from("question_banks")
        .update({
          title: formData.title,
          subject_id: formData.subject_id || null,
          level_id: formData.level_id || null,
          status: formData.status
        })
        .eq("id", id);

      if (error) throw new Error(error.message);

      // Questions insert/update would go here, omitting for simulated demo.

      router.push("/myexam/question-bank");
    } catch (err: unknown) {
      console.error(err);
      alert("Simulated Update (table might be missing)");
      router.push("/myexam/question-bank");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <AppLayout>
        <div className="flex items-center justify-center h-[50vh]">
          <Loader2 className="w-8 h-8 animate-spin text-sd-primary" />
        </div>
      </AppLayout>
    );
  }

  return (
    <RoleGuard allowedRoles={["Admin", "Teacher"]}>
      <AppLayout>
        <div className="max-w-4xl mx-auto space-y-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Button variant="outline" size="icon" onClick={() => router.back()} className="h-9 w-9 bg-white">
                <ChevronLeft className="h-4 w-4" />
              </Button>
              <div>
                <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Edit Question Bank</h1>
                <p className="text-sm text-slate-500 mt-1">Manage bank details and its questions.</p>
              </div>
            </div>
            <div className="flex justify-end gap-2">
              <Button onClick={handleSubmit} disabled={saving} className="bg-sd-primary hover:bg-sd-primary/90 text-white shadow-sm min-w-[140px]">
                {saving ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Save className="w-4 h-4 mr-2" />}
                Save All Changes
              </Button>
            </div>
          </div>

          {errorMsg && (
            <div className="bg-red-50 text-red-600 p-4 rounded-lg border border-red-100 text-sm font-medium">
              {errorMsg}
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-1 space-y-6">
              <Card className="border-0 shadow-sm sticky top-24">
                <CardHeader className="border-b border-slate-100 pb-4">
                  <CardTitle className="text-lg font-semibold flex items-center gap-2">
                    <Database className="w-5 h-5 text-sd-primary" />
                    Bank Details
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-6 space-y-4">
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-slate-700">Title <span className="text-red-500">*</span></label>
                    <Input required name="title" value={formData.title} onChange={handleChange} placeholder="e.g. Final Exam" className="bg-slate-50 focus-visible:ring-sd-primary" />
                  </div>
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
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-slate-700">Status</label>
                    <select required name="status" value={formData.status} onChange={handleChange} className="w-full h-10 px-3 text-sm bg-slate-50 border border-slate-200 rounded-md focus:outline-none focus:ring-2 focus:ring-sd-primary text-slate-700">
                      <option value="Active">Active</option>
                      <option value="Inactive">Inactive</option>
                    </select>
                  </div>
                </CardContent>
              </Card>
            </div>

            <div className="lg:col-span-2 space-y-6">
              <div className="flex items-center justify-between mb-2">
                 <h2 className="text-lg font-bold text-slate-900">Questions ({questions.length})</h2>
                 <Button onClick={addQuestion} variant="outline" size="sm" className="bg-white">
                    <Plus className="w-4 h-4 mr-2" /> Add Question
                 </Button>
              </div>

              {questions.length === 0 ? (
                <div className="text-center p-12 bg-white rounded-xl border border-dashed border-slate-200">
                   <p className="text-slate-500">No questions added yet. Click &quot;Add Question&quot; to begin.</p>
                </div>
              ) : (
                <div className="space-y-6">
                  {questions.map((q, idx) => (
                    <Card key={idx} className="border border-slate-200 shadow-sm relative overflow-visible">
                      <div className="absolute -left-3 -top-3 w-8 h-8 rounded-full bg-slate-900 text-white font-bold flex items-center justify-center text-sm shadow-sm ring-4 ring-white z-10">
                         {idx + 1}
                      </div>
                      <CardContent className="p-6">
                        <div className="flex justify-between items-start gap-4 mb-4">
                           <div className="flex-1 space-y-4">
                             <div className="flex gap-4">
                               <div className="space-y-1.5 flex-1">
                                 <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Question Type</label>
                                 <select
                                   value={q.type}
                                   onChange={(e) => updateQuestion(idx, 'type', e.target.value)}
                                   className="w-full h-9 px-3 text-sm bg-slate-50 border border-slate-200 rounded-md focus:outline-none focus:ring-2 focus:ring-sd-primary text-slate-700"
                                 >
                                   <option value="Multiple Choice">Multiple Choice</option>
                                   <option value="Essay">Essay</option>
                                   <option value="True/False">True/False</option>
                                 </select>
                               </div>
                               <div className="space-y-1.5 w-32">
                                 <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Points</label>
                                 <Input
                                   type="number"
                                   value={q.points}
                                   onChange={(e) => updateQuestion(idx, 'points', parseInt(e.target.value))}
                                   className="h-9 bg-slate-50"
                                 />
                               </div>
                             </div>
                           </div>
                           <Button onClick={() => removeQuestion(idx)} variant="ghost" size="icon" className="text-red-500 hover:text-red-700 hover:bg-red-50 mt-6 shrink-0">
                             <Trash2 className="w-4 h-4" />
                           </Button>
                        </div>

                        <div className="space-y-2 mt-4">
                           <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Question Content</label>
                           <RichEditor
                             value={q.content}
                             onChange={(val) => updateQuestion(idx, 'content', val)}
                           />
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </AppLayout>
    </RoleGuard>
  );
}
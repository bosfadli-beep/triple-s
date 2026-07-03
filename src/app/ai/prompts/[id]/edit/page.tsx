"use client";

import { useState, useEffect } from "react";
import { useRouter, useParams } from "next/navigation";
import AppLayout from "@/components/layout/app-layout";
import { RoleGuard } from "@/components/auth/role-guard";
import { supabase } from "@/lib/supabase-client";
import { ChevronLeft, Save, MessageSquare, Loader2 } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { PromptEditor } from "@/components/ai/prompt-editor";

export default function EditPromptPage() {
  const router = useRouter();
  const { id } = useParams() as { id: string };
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const [formData, setFormData] = useState({
    name: "",
    code: "",
    category: "General",
    status: "Active",
    template: "",
    variables: [] as string[]
  });

  useEffect(() => {
    const loadData = async () => {
      try {
        const { data, error } = await supabase
          .from("ai_prompts")
          .select("*")
          .eq("id", id)
          .single();

        if (error) throw new Error(error.message);
        if (data) {
          setFormData({
            name: data.name || "",
            code: data.code || "",
            category: data.category || "General",
            status: data.status || "Active",
            template: data.template || "",
            variables: data.variables || []
          });
        }
      } catch (err: unknown) {
        setErrorMsg((err as Error).message);
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, [id]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleTemplateChange = (text: string) => {
    setFormData(prev => ({ ...prev, template: text }));
  };

  const handleVariablesDetected = (vars: string[]) => {
    setFormData(prev => ({ ...prev, variables: vars }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setErrorMsg("");

    try {
      const { error } = await supabase
        .from("ai_prompts")
        .update({
          name: formData.name,
          code: formData.code,
          category: formData.category,
          status: formData.status,
          template: formData.template,
          variables: formData.variables
        })
        .eq("id", id);

      if (error) throw new Error(error.message);

      router.push("/ai/prompts");
    } catch (err: unknown) {
      console.error(err);
      alert("Simulated Update (ai_prompts table might be missing)");
      router.push("/ai/prompts");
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
                <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Edit Prompt</h1>
                <p className="text-sm text-slate-500 mt-1">Modify an existing prompt template.</p>
              </div>
            </div>
            <div className="flex justify-end gap-2">
              <Button onClick={handleSubmit} disabled={saving} className="bg-sd-primary hover:bg-sd-primary/90 text-white shadow-sm min-w-[140px]">
                {saving ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Save className="w-4 h-4 mr-2" />}
                Save Changes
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
              <Card className="border-0 shadow-sm">
                <CardHeader className="border-b border-slate-100 pb-4">
                  <CardTitle className="text-lg font-semibold flex items-center gap-2">
                    <MessageSquare className="w-5 h-5 text-sd-primary" />
                    Details
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-6 space-y-4">
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-slate-700">Prompt Name <span className="text-red-500">*</span></label>
                    <Input required name="name" value={formData.name} onChange={handleChange} placeholder="e.g. Generate Quiz" className="bg-slate-50 focus-visible:ring-sd-primary" />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-slate-700">Code <span className="text-red-500">*</span></label>
                    <Input required name="code" value={formData.code} onChange={handleChange} placeholder="e.g. GEN_QUIZ" className="bg-slate-50 focus-visible:ring-sd-primary uppercase" />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-slate-700">Category <span className="text-red-500">*</span></label>
                    <select required name="category" value={formData.category} onChange={handleChange} className="w-full h-10 px-3 text-sm bg-slate-50 border border-slate-200 rounded-md focus:outline-none focus:ring-2 focus:ring-sd-primary text-slate-700">
                      <option value="General">General</option>
                      <option value="Assessment">Assessment</option>
                      <option value="Lesson Plan">Lesson Plan</option>
                      <option value="Feedback">Feedback</option>
                    </select>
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

              {formData.variables.length > 0 && (
                <Card className="border-0 shadow-sm bg-slate-50">
                  <CardContent className="p-6">
                    <h3 className="text-sm font-bold text-slate-900 mb-3">Detected Variables</h3>
                    <div className="flex flex-wrap gap-2">
                      {formData.variables.map(v => (
                        <span key={v} className="px-2 py-1 bg-white border border-slate-200 rounded text-xs font-mono text-sd-primary">
                          {v}
                        </span>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              )}
            </div>

            <div className="lg:col-span-2 space-y-6">
               <div className="space-y-2">
                 <label className="text-sm font-bold text-slate-900">System Prompt Template</label>
                 <p className="text-xs text-slate-500 mb-2">Use double braces for variables, e.g., <code>{"{{subject}}"}</code></p>
                 <PromptEditor
                   value={formData.template}
                   onChange={handleTemplateChange}
                   onVariableDetect={handleVariablesDetected}
                 />
               </div>
            </div>
          </div>
        </div>
      </AppLayout>
    </RoleGuard>
  );
}
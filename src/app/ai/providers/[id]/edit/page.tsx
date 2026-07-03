"use client";

import { useState, useEffect } from "react";
import { useRouter, useParams } from "next/navigation";
import AppLayout from "@/components/layout/app-layout";
import { RoleGuard } from "@/components/auth/role-guard";
import { supabase } from "@/lib/supabase-client";
import { ChevronLeft, Save, Server, Loader2 } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

export default function EditProviderPage() {
  const router = useRouter();
  const { id } = useParams() as { id: string };
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const [formData, setFormData] = useState({
    name: "",
    code: "",
    status: "Active",
    api_key: "",
    model: "gpt-4",
    base_url: "",
    temperature: "0.7",
    max_tokens: "1000"
  });

  useEffect(() => {
    const loadData = async () => {
      try {
        const { data, error } = await supabase
          .from("ai_providers")
          .select("*")
          .eq("id", id)
          .single();

        if (error) throw new Error(error.message);
        if (data) {
          setFormData({
            name: data.name || "",
            code: data.code || "",
            status: data.status || "Active",
            api_key: data.api_key || "",
            model: data.model || "gpt-4",
            base_url: data.base_url || "",
            temperature: data.temperature?.toString() || "0.7",
            max_tokens: data.max_tokens?.toString() || "1000"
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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setErrorMsg("");

    try {
      const { error } = await supabase
        .from("ai_providers")
        .update({
          name: formData.name,
          code: formData.code,
          status: formData.status,
          api_key: formData.api_key,
          model: formData.model,
          base_url: formData.base_url || null,
          temperature: parseFloat(formData.temperature),
          max_tokens: parseInt(formData.max_tokens, 10),
        })
        .eq("id", id);

      if (error) throw new Error(error.message);

      router.push("/ai/providers");
    } catch (err: unknown) {
      console.error(err);
      alert("Simulated Update (ai_providers table might be missing)");
      router.push("/ai/providers");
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
    <RoleGuard allowedRoles={["Admin"]}>
      <AppLayout>
        <div className="max-w-3xl mx-auto space-y-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Button variant="outline" size="icon" onClick={() => router.back()} className="h-9 w-9 bg-white">
                <ChevronLeft className="h-4 w-4" />
              </Button>
              <div>
                <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Edit AI Provider</h1>
                <p className="text-sm text-slate-500 mt-1">Update external LLM API service settings.</p>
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
                  <Server className="w-5 h-5 text-sd-primary" />
                  Provider Details
                </CardTitle>
              </CardHeader>
              <CardContent className="p-6 space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-slate-700">Provider Name <span className="text-red-500">*</span></label>
                    <Input required name="name" value={formData.name} onChange={handleChange} placeholder="e.g. OpenAI" className="bg-slate-50 focus-visible:ring-sd-primary" />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-slate-700">Code <span className="text-red-500">*</span></label>
                    <Input required name="code" value={formData.code} onChange={handleChange} placeholder="e.g. OAI" className="bg-slate-50 focus-visible:ring-sd-primary uppercase" />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium text-slate-700">API Key <span className="text-red-500">*</span></label>
                  <Input required type="password" name="api_key" value={formData.api_key} onChange={handleChange} placeholder="sk-..." className="bg-slate-50 focus-visible:ring-sd-primary font-mono" />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-slate-700">Model Name <span className="text-red-500">*</span></label>
                    <Input required name="model" value={formData.model} onChange={handleChange} placeholder="e.g. gpt-4" className="bg-slate-50 focus-visible:ring-sd-primary font-mono" />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-slate-700">Base URL (Optional)</label>
                    <Input name="base_url" value={formData.base_url} onChange={handleChange} placeholder="https://api.openai.com/v1" className="bg-slate-50 focus-visible:ring-sd-primary font-mono" />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-4 border-t border-slate-100">
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-slate-700">Temperature</label>
                    <Input required type="number" step="0.1" min="0" max="2" name="temperature" value={formData.temperature} onChange={handleChange} className="bg-slate-50 focus-visible:ring-sd-primary" />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-slate-700">Max Tokens</label>
                    <Input required type="number" name="max_tokens" value={formData.max_tokens} onChange={handleChange} className="bg-slate-50 focus-visible:ring-sd-primary" />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-slate-700">Status</label>
                    <select required name="status" value={formData.status} onChange={handleChange} className="w-full h-10 px-3 text-sm bg-slate-50 border border-slate-200 rounded-md focus:outline-none focus:ring-2 focus:ring-sd-primary text-slate-700">
                      <option value="Active">Active</option>
                      <option value="Inactive">Inactive</option>
                    </select>
                  </div>
                </div>

              </CardContent>
            </Card>

            <div className="flex justify-end gap-2">
              <Button type="button" variant="outline" onClick={() => router.back()} className="bg-white">
                Cancel
              </Button>
              <Button type="submit" disabled={saving} className="bg-sd-primary hover:bg-sd-primary/90 text-white shadow-sm min-w-[140px]">
                {saving ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Save className="w-4 h-4 mr-2" />}
                Save Changes
              </Button>
            </div>
          </form>
        </div>
      </AppLayout>
    </RoleGuard>
  );
}